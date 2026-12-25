# 《小羽的圣诞夜奇遇邮差 · Love Actually 音乐贺卡》 Architecture & Interface Spec

## Goal
Design and ship a tasteful, whimsical British/Nordic picture-book style interactive Christmas card mini-game for Xiaoyu (小羽, ~8-9 years old) on iPad Safari, with an authentic multi-track *Love Actually* (*真爱至上*) music box BGM engine, 3 tactile playful mini-games, and a *Love Actually* doorstep cue-card Christmas greeting finale. Zero external CDN dependencies; works offline/instantly in mainland China and even when iPad Silent Mode is active.

## Aesthetic Direction ("卡通风格有趣但是不俗气")
- **Palette** (CSS custom properties defined in `css/style.css`):
  - `--night-deep: #101b2e;`
  - `--night-mid: #1a2c47;`
  - `--night-sky: #253d61;`
  - `--paper: #fbf4e4;`
  - `--paper-warm: #f3e6cb;`
  - `--paper-line: #decba6;`
  - `--ink: #272220;`
  - `--ink-soft: #6d6157;`
  - `--berry: #c84b47;`
  - `--berry-dark: #9c3330;`
  - `--pine: #2e6a54;`
  - `--pine-dark: #1f4c3b;`
  - `--brass: #e4b153;`
  - `--brass-dark: #b98529;`
  - `--rose: #e58f8a;`
  - `--frost: #dcebf7;`
- **Visual rules**:
  - Picture-book gouache & paper-cut depth: warm ivory paper cards with soft stitched/deckle borders, antique brass accents, midnight indigo starry sky, warm amber house windows.
  - **NEVER** use garish `#ff0000` + `#00ff00`, neon gradients, Comic Sans, or giant emoji spam as primary illustrations. Use crisp custom SVGs from `XC.art`.
  - **iPad Touch First**: `100dvh`, `env(safe-area-inset-*)`, `touch-action: none` on drag canvases/stages, `pointerdown`/`pointermove`/`pointerup` (works identically on iPad touch and desktop mouse), minimum `48x48px` hit targets, and `36px` upward visual offset on dragged tools so a child's finger never hides what she is placing or piping.

## Global Namespace Contract: `window.XC`

`js/core.js` initializes `window.XC = window.XC || {}` (and every module safely merges into `window.XC = window.XC || {}` so load order is resilient, though `index.html` loads `art.js` -> `audio.js` -> `core.js` -> `scene-cocoa.js` -> `scene-concert.js` -> `scene-globe.js` -> `scene-finale.js` -> `XC.boot()`).

### 1. State Shape (`XC.state`)
Persisted under `localStorage` key `'xiaoyu-christmas-2026-v1'`:
```js
{
  recipient: '小羽',            // URL ?to= overrides
  sender: '爱你的爸爸',          // URL ?from= overrides
  customNote: '',               // URL ?msg= overrides or set via customizer modal
  currentScene: 'prologue',     // 'prologue' | 'hub' | 'cocoa' | 'concert' | 'globe' | 'finale'
  envelopeOpened: false,
  stamps: {
    cocoa: false,
    concert: false,
    globe: false
  },
  muted: false,
  currentTrack: 'christmas_all_around', // 'christmas_all_around' | 'all_i_want' | 'glasgow_love'
  wishesLaunched: 0,
  globeDesign: {
    ornaments: [
      // { id: 'o1', type: 'skiPenguin', x: 160, y: 150, rot: -6 }  (coordinates in 320x360 viewBox space)
    ],
    garlandPoints: [
      // [ {x: 110, y: 135}, {x: 145, y: 145}, {x: 185, y: 140}, {x: 215, y: 130} ]
    ],
    topper: 'star',             // 'star' | 'owl' | 'vinyl' | 'crown'
    baseColor: 'brass',         // 'brass' | 'berry' | 'pine'
    wishTag: '愿小羽新的一年勇敢、快乐、闪闪发光'
  }
}
```

### 2. Core API (`js/core.js`)
- `XC.el(tag, props, ...children)` — Hyperscript DOM helper (`class`, `html`, `style` object or string, `dataset`, `onClick`/`onclick` or any `on< event >` normalized in lowercase, boolean/null children ignored).
- `XC.svg(svgString)` — Parses an SVG markup string and returns the root `<svg>` DOM element (or wrapper `div` if needed, prefer returning `<svg>` directly via `DOMParser` or `<template>`).
- `XC.saveState()` — Saves `XC.state` to `localStorage`.
- `XC.resetProgress()` — Clears stamps/envelopeOpened (keeps `recipient`/`sender`/`customNote`) and navigates to `'prologue'`.
- `XC.go(sceneName)` —
  1. Calls current scene's cleanup function if `XC._cleanup` was returned by the previous scene renderer.
  2. Sets `XC.state.currentScene = sceneName`, updates top navigation bar & jukebox UI.
  3. Clears `#scene-root` and calls `const cleanup = XC.scenes[sceneName](sceneRootEl);` storing `XC._cleanup = typeof cleanup === 'function' ? cleanup : null`.
- `XC.awardStamp(stampKey, opts = {})` —
  1. Marks `XC.state.stamps[stampKey] = true; XC.saveState();`
  2. Plays `XC.audio.sfx('stamp')` + `XC.confetti()` and displays an animated storybook **Postage Stamp Awarded Modal** featuring `XC.art.stamp(stampKey, true)`, a witty celebration line, and a primary button:
     - If all 3 stamps are now unlocked: button says `✨ 三枚邮票集齐啦！去拆爸爸的圣诞卡 →` (navigates to `'finale'`) + secondary button `回星光小街`.
     - Otherwise: button says `盖好邮票，回星光小街 →` (navigates to `'hub'`).
- `XC.toast(text, durationMs = 1800)` — Floating storybook parchment pill toast.
- `XC.confetti(opts = { count: 48 })` — Celebratory star/gold/berry paper-confetti burst.
- `XC.boot()` — Parses URL params (`?to=`, `?from=`, `?msg=`, `?scene=`), builds persistent shell (`#snow-bg` ambient canvas, top header with Back-to-Hub button, 3 mini stamp badges, and the persistent **Love Actually Vinyl Jukebox Pill**, plus `#scene-root`), and enters `'prologue'` (or `'hub'` if `envelopeOpened` is true, or `?scene=` if specified for testing).

### 3. Audio & *Love Actually* Jukebox API (`js/audio.js`)
Exposes `XC.audio`:
- `XC.audio.tracks`: Array of 3 track metadata objects:
  1. `{ id: 'christmas_all_around', title: 'Christmas Is All Around', cnTitle: '圣诞无处不在', sceneNote: '《真爱至上》开场主题曲' }`
  2. `{ id: 'all_i_want', title: 'All I Want for Christmas Is You', cnTitle: '圣诞星光晚会', sceneNote: '《真爱至上》学校音乐会终曲' }`
  3. `{ id: 'glasgow_love', title: 'Glasgow Love Theme', cnTitle: '格拉斯哥爱之曲', sceneNote: '《真爱至上》雪夜纸牌告白配乐' }`
- `XC.audio.unlock()` — Safe idempotent unlock called on first pointer/click event anywhere. Sets `navigator.audioSession.type = 'playback'` (when available), resumes `AudioContext`, triggers `OfflineAudioContext` stereo WAV Blob generation for the active track (and background-renders the other two tracks asynchronously), and starts looping playback via `<audio playsinline loop>` so **BGM plays even when iPad hardware Silent Mode is turned on**. Returns a Promise resolving when playback is active.
- `XC.audio.playTrack(trackId, fadeMs = 700)` — Crossfades smoothly to `trackId`, updates `XC.state.currentTrack`, dispatches `window.dispatchEvent(new CustomEvent('xc:trackchange', { detail: { trackId } }))`.
- `XC.audio.nextTrack()` — Cycles to the next *Love Actually* track and calls `playTrack`.
- `XC.audio.toggleMute()` — Toggles `XC.state.muted`, pauses/resumes `<audio>`, saves state, returns new muted boolean.
- `XC.audio.isMuted()` — Returns `!!XC.state.muted`.
- `XC.audio.isPlaying()` — Returns boolean whether BGM audio element is actively playing (or ready/unlocked and unmuted).
- `XC.audio.sfx(name, param)` — Low-latency polyphonic Web Audio sound effects (respects `XC.state.muted`):
  - `'tap'`: soft wooden marimba click
  - `'sealPop'`: wax seal crack + warm magical harp glissando
  - `'pour'`: gentle bubbly warm cocoa pour / cream swirl whoosh
  - `'plop'`: cute marshmallow liquid bloop (`param` = 0..5 pitch offset)
  - `'sparkle'`: celesta twinkle chord
  - `'bell'`: tuned sleigh-bell + glockenspiel note (`param` = 0..7 scale degree in G major)
  - `'drum'`: Sam's warm concert snare/tom fill
  - `'snowPoof'`: soft comical fluffy snow puff
  - `'stamp'`: satisfying vintage brass postmark thud + chime
  - `'cardFlip'`: crisp heavy cardstock page turn
  - `'horn'`: cheeky miniature brass French horn jazz toot
  - `'cheer'`: triumphant warm bell & brass fanfare

### 4. Storybook Vector Art API (`js/art.js`)
Exposes `XC.art` (every method returns an **SVG string** with clean `viewBox`, rich layered storybook colors, soft highlights, and zero external image URLs):
- `XC.art.character(name, pose = 'idle', opts = {})`
  - `name`:
    - `'pip'`: Penguin Postman in navy cape, antique brass post-horn badge, & warm berry knit scarf. Poses: `'idle'`, `'happy'`, `'snowhat'` (comical giant fluffy snow-puff on head!), `'shhh'` (wing to beak for Cue Card #1!).
    - `'barnaby'`: Cozy Bear Chocolatier in striped apron & baker beret. Poses: `'idle'`, `'happy'`.
    - `'sam'`: Drummer Shiba Pup wearing earmuffs/scarf holding drumsticks. Poses: `'idle'`, `'drumming'`, `'happy'`.
    - `'ollie'`: Snowy Owl Messenger with aviator goggles & wax-sealed letter satchel. Poses: `'idle'`, `'flying'`, `'happy'`.
    - `'octopusKid'`: Shy smiling kid in a whimsical **sky-blue 8-tentacle octopus nativity costume** (iconic *Love Actually* school-play wink!). Poses: `'idle'`, `'happy'`.
    - `'reindeer'`: Gentle Nordic Reindeer in olive knit sweater with tiny brass bell on antlers. Poses: `'idle'`, `'happy'`.
- `XC.art.stamp(key, unlocked = true)`
  - `key`: `'cocoa'` | `'concert'` | `'globe'`
  - Perforated postage-stamp edge path, vintage postmark waves, custom center illustration, `"2026 XMAS POST"` micro-typography; muted dashed silhouette when `unlocked === false`.
- `XC.art.ornament(type)`
  - `type`: `'skiPenguin'` | `'vinyl'` | `'gingerAstro'` | `'frenchHorn'` | `'crane'` | `'lantern'` | `'berryWreath'` | `'moonStar'` | `'octopusMini'` | `'cocoaMug'`
  - ViewBox `0 0 64 64`, includes tiny brass hanging loop at `(32, 6)` so ornaments look genuinely hung on branches.
- `XC.art.topper(type)`
  - `type`: `'star'` | `'owl'` | `'vinyl'` | `'crown'` (`viewBox="0 0 80 80"`).
- `XC.art.londonSkyline(litCount = 6)`
  - `viewBox="0 0 900 220"` — Charming storybook snowy London Georgian/Victorian terraced houses, chimneys, streetlamps, and 12 numbered window groups that glow warm amber gold for `index < litCount` and dim twilight blue otherwise.
- `XC.art.waxSeal()` — `viewBox="0 0 120 120"` embossed berry-crimson & antique-gold wax seal with owl/music-note crest.
- `XC.art.vinylDisc(trackId)` — `viewBox="0 0 100 100"` detailed vinyl LP with grooves and custom center label color per track.
- `XC.art.renderGlobeSVG(globeDesign, opts = {})`
  - Pure deterministic SVG string (`viewBox="0 0 320 360"`) rendering the decorative wooden/brass/berry/pine pedestal with engraved wish plaque (`globeDesign.wishTag`), glass dome rim & reflection arc, layered Nordic fir tree, glowing fairy-light garlands (`globeDesign.garlandPoints`), placed ornaments (`globeDesign.ornaments`), and tree topper (`globeDesign.topper`). Used both in Act 3 and on the Finale Keepsake Card!

### 5. Scene Renderers (`XC.scenes.<name>(containerEl) -> optional cleanupFn`)
- `XC.scenes.prologue` (`js/core.js`): Wax-sealed envelope addressed to `XC.state.recipient`, hold/tap/rub seal to pop open -> unlocks `XC.audio`, drops needle on *Love Actually* vinyl (`christmas_all_around`), Ollie the Snowy Owl delivers story intro -> `XC.go('hub')`.
- `XC.scenes.hub` (`js/core.js`): **星光邮差街 (Starlight Postman Lane)** — Illustrated winter street showing the 3 cozy interactive stops (`1. 巴纳比热可可铺`, `2. 山姆屋顶音乐会`, `3. 魔法水晶球工坊`), the envelope's 3 postage-stamp slots at top/bottom, and the grand glowing doorway **「拆开爸爸的《真爱至上》圣诞卡」** (highlighted and pulsing once all 3 stamps are collected, PLUS a discreet `"直接看贺卡"` link if someone wants to peek early, while encouraging collecting all 3 stamps first!).
- `XC.scenes.cocoa` (`js/scene-cocoa.js`): Act 1 tactile hot-cocoa & gingerbread crafting for 3 funny guests -> calls `XC.awardStamp('cocoa')`.
- `XC.scenes.concert` (`js/scene-concert.js`): Act 2 musical rooftop star/bell catching with Sam on drums & London skyline lighting up (`0..12` windows), BGM switches to upbeat `'all_i_want'` -> calls `XC.awardStamp('concert')`. Returns cleanup function canceling `requestAnimationFrame` & listeners!
- `XC.scenes.globe` (`js/scene-globe.js`): Act 3 interactive Nordic tree & shakeable 2D physics snow-globe studio -> saves `XC.state.globeDesign` and calls `XC.awardStamp('globe')`. Returns cleanup function canceling `requestAnimationFrame`!
- `XC.scenes.finale` (`js/scene-finale.js`): Crossfades BGM to `'glasgow_love'`, presents the 7-card *Love Actually* doorstep cue-card flip sequence held by Pip & Ollie, then swells into `'all_i_want'` revealing the split Keepsake Christmas Card (live interactive Snow Globe + Dad's heartfelt letter to `XC.state.recipient` + Launchable Starlight Wish Lanterns + Dad's optional `✉️ 定制寄语链接` modal + Replay buttons). Returns cleanup function!
