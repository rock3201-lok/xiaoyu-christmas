/* ==========================================================================
   《小羽的圣诞夜奇遇邮差 · Love Actually 音乐贺卡》
   Core Runtime, Persistent Shell, Jukebox, Prologue & Hub Scenes
   ========================================================================== */
(function () {
  'use strict';

  const XC = (window.XC = window.XC || {});
  XC.scenes = XC.scenes || {};

  const STORAGE_KEY = 'xiaoyu-christmas-2026-v1';
  XC.STORAGE_KEY = STORAGE_KEY;

  const VALID_SCENES = ['prologue', 'hub', 'cocoa', 'concert', 'globe', 'finale'];
  const STAMP_KEYS = ['cocoa', 'concert', 'globe'];

  const DEFAULT_TRACKS = [
    {
      id: 'christmas_all_around',
      title: 'Christmas Is All Around',
      cnTitle: '圣诞无处不在',
      sceneNote: '《真爱至上》开场主题曲'
    },
    {
      id: 'all_i_want',
      title: 'All I Want for Christmas Is You',
      cnTitle: '圣诞星光晚会',
      sceneNote: '《真爱至上》学校音乐会终曲'
    },
    {
      id: 'glasgow_love',
      title: 'Glasgow Love Theme',
      cnTitle: '格拉斯哥爱之曲',
      sceneNote: '《真爱至上》雪夜纸牌告白配乐'
    }
  ];

  const STAMP_META = {
    cocoa: {
      key: 'cocoa',
      icon: '☕',
      shortLabel: '可可',
      fullLabel: '热可可邮票',
      awardTitle: '获得「暖冬热可可邮票」！',
      awardCopy: '小熊甜点师巴纳比擦了擦胡子上的奶泡：“太香啦！这是全伦敦最暖心的一杯圣诞热可可，这枚金色甜香邮票归你啦！”'
    },
    concert: {
      key: 'concert',
      icon: '🥁',
      shortLabel: '音乐会',
      fullLabel: '音乐会邮票',
      awardTitle: '获得「星空屋顶音乐会邮票」！',
      awardCopy: '柴犬鼓手山姆开心地转了个鼓棒花：“节拍满分！整条星光街的暖黄窗灯都跟着你的音符亮起来啦！”'
    },
    globe: {
      key: 'globe',
      icon: '🔮',
      shortLabel: '水晶球',
      fullLabel: '水晶球邮票',
      awardTitle: '获得「魔法松木水晶球邮票」！',
      awardCopy: '企鹅邮差皮普拍拍翅膀上的雪花：“太美啦！这颗亲手装扮的松木水晶球，也会出现在爸爸送你的终章圣诞卡里哦！”'
    }
  };

  function defaultWishFor(recipient) {
    return '愿' + (recipient || '小羽') + '新的一年勇敢、快乐、闪闪发光';
  }

  function createDefaultState() {
    return {
      recipient: '小羽',
      sender: '爱你的爸爸',
      customNote: '',
      currentScene: 'prologue',
      envelopeOpened: false,
      stamps: {
        cocoa: false,
        concert: false,
        globe: false
      },
      muted: false,
      currentTrack: 'christmas_all_around',
      wishesLaunched: 0,
      globeDesign: {
        ornaments: [],
        garlandPoints: [],
        topper: 'star',
        baseColor: 'brass',
        wishTag: defaultWishFor('小羽')
      }
    };
  }

  function normalizeState(raw) {
    const base = createDefaultState();
    if (!raw || typeof raw !== 'object') return base;

    if (typeof raw.recipient === 'string' && raw.recipient.trim()) {
      base.recipient = raw.recipient.trim();
    }
    if (typeof raw.sender === 'string' && raw.sender.trim()) {
      base.sender = raw.sender.trim();
    }
    if (typeof raw.customNote === 'string') {
      base.customNote = raw.customNote;
    }
    if (typeof raw.currentScene === 'string' && VALID_SCENES.indexOf(raw.currentScene) !== -1) {
      base.currentScene = raw.currentScene;
    }
    base.envelopeOpened = Boolean(raw.envelopeOpened);

    if (raw.stamps && typeof raw.stamps === 'object') {
      base.stamps.cocoa = Boolean(raw.stamps.cocoa);
      base.stamps.concert = Boolean(raw.stamps.concert);
      base.stamps.globe = Boolean(raw.stamps.globe);
    }

    base.muted = Boolean(raw.muted);
    if (typeof raw.currentTrack === 'string' && raw.currentTrack.trim()) {
      base.currentTrack = raw.currentTrack.trim();
    }
    if (typeof raw.wishesLaunched === 'number' && isFinite(raw.wishesLaunched)) {
      base.wishesLaunched = Math.max(0, Math.floor(raw.wishesLaunched));
    }

    if (raw.globeDesign && typeof raw.globeDesign === 'object') {
      const gd = raw.globeDesign;
      base.globeDesign = {
        ornaments: Array.isArray(gd.ornaments) ? gd.ornaments.slice() : [],
        garlandPoints: Array.isArray(gd.garlandPoints) ? gd.garlandPoints.slice() : [],
        topper: typeof gd.topper === 'string' && gd.topper ? gd.topper : 'star',
        baseColor: typeof gd.baseColor === 'string' && gd.baseColor ? gd.baseColor : 'brass',
        wishTag:
          typeof gd.wishTag === 'string' && gd.wishTag.trim()
            ? gd.wishTag
            : defaultWishFor(base.recipient)
      };
    } else {
      base.globeDesign.wishTag = defaultWishFor(base.recipient);
    }

    return base;
  }

  // Ensure XC.state exists immediately even before XC.boot()
  XC.state = normalizeState(XC.state);

  /* ------------------------------------------------------------------------
     Safe Guards for XC.art and XC.audio
     ------------------------------------------------------------------------ */

  function fallbackSvg(label) {
    const safeLabel = String(label || '★').replace(/[<>&"]/g, '');
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">' +
      '<circle cx="50" cy="50" r="44" fill="#fbf4e4" stroke="#e4b153" stroke-width="4"/>' +
      '<text x="50" y="56" text-anchor="middle" font-size="16" fill="#272220">' +
      safeLabel +
      '</text></svg>'
    );
  }

  function callArt(method) {
    const args = Array.prototype.slice.call(arguments, 1);
    if (XC.art && typeof XC.art[method] === 'function') {
      try {
        const res = XC.art[method].apply(XC.art, args);
        if (typeof res === 'string' && res.trim()) return res;
      } catch (_err) {
        // Fall back cleanly if isolated test mock throws
      }
    }
    return fallbackSvg(args[0] || method);
  }

  function callAudio(method) {
    const args = Array.prototype.slice.call(arguments, 1);
    if (XC.audio && typeof XC.audio[method] === 'function') {
      try {
        return XC.audio[method].apply(XC.audio, args);
      } catch (_err) {
        return undefined;
      }
    }
    return undefined;
  }

  function getTrackList() {
    if (XC.audio && Array.isArray(XC.audio.tracks) && XC.audio.tracks.length > 0) {
      return XC.audio.tracks;
    }
    return DEFAULT_TRACKS;
  }

  function getActiveTrackMeta() {
    const list = getTrackList();
    const id = XC.state && XC.state.currentTrack;
    for (let i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return list[0] || DEFAULT_TRACKS[0];
  }

  function isAudioMuted() {
    if (XC.audio && typeof XC.audio.isMuted === 'function') {
      try {
        return Boolean(XC.audio.isMuted());
      } catch (_err) {
        return Boolean(XC.state.muted);
      }
    }
    return Boolean(XC.state && XC.state.muted);
  }

  function isAudioSpinning() {
    if (isAudioMuted()) return false;
    if (XC.audio && typeof XC.audio.isPlaying === 'function') {
      try {
        return Boolean(XC.audio.isPlaying());
      } catch (_err) {
        return Boolean(XC._audioUnlocked);
      }
    }
    return Boolean(XC._audioUnlocked);
  }

  function unlockAudioAndSync() {
    XC._audioUnlocked = true;
    const maybePromise = callAudio('unlock');
    if (maybePromise && typeof maybePromise.then === 'function') {
      maybePromise.then(
        function () {
          updateTopbarUI();
        },
        function () {
          updateTopbarUI();
        }
      );
    }
    updateTopbarUI();
    return maybePromise;
  }

  /* ------------------------------------------------------------------------
     DOM Helpers: XC.el & XC.svg
     ------------------------------------------------------------------------ */

  function isDomNode(val) {
    return Boolean(val && typeof val === 'object' && typeof val.nodeType === 'number');
  }

  function isPlainProps(val) {
    if (val === null || val === undefined || typeof val !== 'object') return false;
    if (Array.isArray(val) || isDomNode(val)) return false;
    return true;
  }

  function camelToKebab(str) {
    return String(str).replace(/[A-Z]/g, function (m) {
      return '-' + m.toLowerCase();
    });
  }

  function appendChildren(parent, list) {
    for (let i = 0; i < list.length; i++) {
      const child = list[i];
      if (child === null || child === undefined || typeof child === 'boolean') {
        continue;
      }
      if (Array.isArray(child)) {
        appendChildren(parent, child);
      } else if (isDomNode(child)) {
        parent.appendChild(child);
      } else {
        parent.appendChild(document.createTextNode(String(child)));
      }
    }
  }

  XC.el = function el(tag, props) {
    const node = document.createElement(tag || 'div');
    const extraChildren = Array.prototype.slice.call(arguments, 2);
    let allChildren = extraChildren;

    if (props !== null && props !== undefined && typeof props !== 'boolean') {
      if (isPlainProps(props)) {
        const keys = Object.keys(props);
        for (let i = 0; i < keys.length; i++) {
          const key = keys[i];
          const val = props[key];
          if (val === null || val === undefined || val === false) continue;

          if (key === 'class' || key === 'className') {
            const cls = Array.isArray(val) ? val.filter(Boolean).join(' ') : String(val);
            if (cls) {
              if (typeof node.setAttribute === 'function') {
                node.setAttribute('class', cls);
              }
              node.className = cls;
            }
          } else if (key === 'html' || key === 'innerHTML') {
            node.innerHTML = String(val);
          } else if (key === 'text' || key === 'textContent') {
            node.textContent = String(val);
          } else if (key === 'style') {
            if (typeof val === 'string') {
              if (node.style && 'cssText' in node.style) {
                node.style.cssText = val;
              } else if (typeof node.setAttribute === 'function') {
                node.setAttribute('style', val);
              }
            } else if (typeof val === 'object') {
              const styleKeys = Object.keys(val);
              for (let s = 0; s < styleKeys.length; s++) {
                const sk = styleKeys[s];
                const sv = val[sk];
                if (sv === null || sv === undefined) continue;
                if (sk.indexOf('--') === 0 && node.style && typeof node.style.setProperty === 'function') {
                  node.style.setProperty(sk, String(sv));
                } else if (node.style) {
                  node.style[sk] = sv;
                }
              }
            }
          } else if (key === 'dataset' && typeof val === 'object') {
            const dKeys = Object.keys(val);
            for (let d = 0; d < dKeys.length; d++) {
              const dk = dKeys[d];
              const dv = val[dk];
              if (dv === null || dv === undefined) continue;
              if (node.dataset) {
                node.dataset[dk] = String(dv);
              } else if (typeof node.setAttribute === 'function') {
                node.setAttribute('data-' + camelToKebab(dk), String(dv));
              }
            }
          } else if (key === 'attrs' && typeof val === 'object') {
            const aKeys = Object.keys(val);
            for (let a = 0; a < aKeys.length; a++) {
              const ak = aKeys[a];
              const av = val[ak];
              if (av !== null && av !== undefined && av !== false && typeof node.setAttribute === 'function') {
                node.setAttribute(ak, av === true ? '' : String(av));
              }
            }
          } else if (key === 'ref' && typeof val === 'function') {
            val(node);
          } else if (key.length > 2 && key.indexOf('on') === 0 && typeof val === 'function') {
            const eventName = key.slice(2).toLowerCase();
            if (typeof node.addEventListener === 'function') {
              node.addEventListener(eventName, val);
            }
          } else if (key === 'value') {
            node.value = val;
            if (typeof node.setAttribute === 'function') {
              node.setAttribute('value', String(val));
            }
          } else if (
            key === 'disabled' ||
            key === 'checked' ||
            key === 'selected' ||
            key === 'readOnly' ||
            key === 'hidden'
          ) {
            node[key] = Boolean(val);
            if (val && typeof node.setAttribute === 'function') {
              node.setAttribute(key.toLowerCase(), '');
            }
          } else if (typeof node.setAttribute === 'function') {
            node.setAttribute(key, val === true ? '' : String(val));
          } else {
            node[key] = val;
          }
        }
      } else {
        allChildren = [props].concat(extraChildren);
      }
    }

    if (allChildren.length > 0) {
      appendChildren(node, allChildren);
    }
    return node;
  };

  XC.svg = function svg(svgString) {
    const markup = String(svgString || '').trim();
    const wrap = document.createElement('div');
    wrap.innerHTML = markup;
    if (wrap.firstElementChild) {
      return wrap.firstElementChild;
    }
    if (typeof DOMParser !== 'undefined') {
      try {
        const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
        if (doc && doc.documentElement && doc.documentElement.nodeName.toLowerCase() === 'svg') {
          return doc.documentElement;
        }
      } catch (_err) {
        // Fall through to element fallback
      }
    }
    const fallbackEl =
      typeof document.createElementNS === 'function'
        ? document.createElementNS('http://www.w3.org/2000/svg', 'svg')
        : document.createElement('svg');
    fallbackEl.innerHTML = markup;
    return fallbackEl;
  };

  /* ------------------------------------------------------------------------
     State Persistence & Stamp Helpers
     ------------------------------------------------------------------------ */

  XC.unlockedStampCount = function unlockedStampCount() {
    const stamps = (XC.state && XC.state.stamps) || {};
    let count = 0;
    for (let i = 0; i < STAMP_KEYS.length; i++) {
      if (stamps[STAMP_KEYS[i]]) count++;
    }
    return count;
  };

  XC.allStampsUnlocked = function allStampsUnlocked() {
    return XC.unlockedStampCount() === STAMP_KEYS.length;
  };

  XC.saveState = function saveState() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage && typeof localStorage.setItem === 'function') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(XC.state));
      }
    } catch (_err) {
      // Ignore storage quota / private mode errors on iOS Safari
    }
  };

  function loadSavedState() {
    try {
      if (typeof localStorage !== 'undefined' && localStorage && typeof localStorage.getItem === 'function') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          return normalizeState(JSON.parse(raw));
        }
      }
    } catch (_err) {
      // Ignore malformed JSON or blocked storage
    }
    return createDefaultState();
  }

  XC.resetProgress = function resetProgress() {
    const recipient = (XC.state && XC.state.recipient) || '小羽';
    const sender = (XC.state && XC.state.sender) || '爱你的爸爸';
    const customNote = (XC.state && XC.state.customNote) || '';
    const muted = Boolean(XC.state && XC.state.muted);
    const currentTrack = (XC.state && XC.state.currentTrack) || 'christmas_all_around';

    XC.state = createDefaultState();
    XC.state.recipient = recipient;
    XC.state.sender = sender;
    XC.state.customNote = customNote;
    XC.state.muted = muted;
    XC.state.currentTrack = currentTrack;
    XC.state.globeDesign.wishTag = defaultWishFor(recipient);

    XC.saveState();
    XC.go('prologue');
    XC.toast('✨ 已回到雪夜起点，重新开启圣诞奇遇');
  };

  /* ------------------------------------------------------------------------
     Shell References, Ambient Snowfall & Persistent Top Bar
     ------------------------------------------------------------------------ */

  let shellRefs = null;
  let snowStopFn = null;
  let trackChangeHandler = null;
  let globalUnlockHandler = null;
  let activeToastEl = null;
  let activeToastTimer = null;

  function getHostRoot() {
    return document.getElementById('app') || document.body || document.documentElement;
  }

  function startAmbientSnow(canvas) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    let ctx = null;
    try {
      ctx = canvas.getContext('2d');
    } catch (_err) {
      ctx = null;
    }
    if (!ctx) return null;

    const FLAKE_COUNT = 45;
    const flakes = [];
    let width = 1024;
    let height = 768;
    let dpr = 1;
    let rafId = null;
    let stopped = false;

    function syncSize() {
      width = Math.max(320, window.innerWidth || 1024);
      height = Math.max(320, window.innerHeight || 768);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    syncSize();

    for (let i = 0; i < FLAKE_COUNT; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.2 + Math.random() * 2.5,
        vy: 0.24 + Math.random() * 0.52,
        vx: -0.18 + Math.random() * 0.36,
        phase: Math.random() * Math.PI * 2,
        sway: 0.18 + Math.random() * 0.34,
        alpha: 0.2 + Math.random() * 0.5,
        warm: i % 4 === 0
      });
    }

    function onResize() {
      syncSize();
    }

    if (typeof window.addEventListener === 'function') {
      window.addEventListener('resize', onResize);
    }

    const scheduleFrame =
      typeof window.requestAnimationFrame === 'function'
        ? window.requestAnimationFrame.bind(window)
        : null;
    const cancelFrame =
      typeof window.cancelAnimationFrame === 'function'
        ? window.cancelAnimationFrame.bind(window)
        : null;

    function tick() {
      if (stopped) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.012;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * f.sway;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.warm
          ? 'rgba(251, 244, 228, ' + f.alpha.toFixed(2) + ')'
          : 'rgba(220, 235, 247, ' + f.alpha.toFixed(2) + ')';
        ctx.fill();
      }

      if (scheduleFrame) {
        rafId = scheduleFrame(tick);
      }
    }

    if (scheduleFrame) {
      rafId = scheduleFrame(tick);
    }

    return function stopSnow() {
      stopped = true;
      if (rafId !== null && cancelFrame) {
        cancelFrame(rafId);
      }
      if (typeof window.removeEventListener === 'function') {
        window.removeEventListener('resize', onResize);
      }
    };
  }

  function updateTopbarUI() {
    if (!shellRefs) return;

    const scene = XC.state.currentScene;
    const showBack =
      scene === 'cocoa' || scene === 'concert' || scene === 'globe' || scene === 'finale';

    shellRefs.backBtn.hidden = !showBack;
    shellRefs.titleBadge.textContent = '✨ 给' + (XC.state.recipient || '小羽') + '的圣诞奇遇';

    // Update 3 mini stamp pills
    for (let i = 0; i < STAMP_KEYS.length; i++) {
      const key = STAMP_KEYS[i];
      const meta = STAMP_META[key];
      const unlocked = Boolean(XC.state.stamps && XC.state.stamps[key]);
      const active = scene === key;
      const btn = shellRefs.stampBtns[key];
      if (!btn) continue;

      let cls = 'xc-topbar-pill';
      if (unlocked) cls += ' is-unlocked';
      if (active) cls += ' is-active';
      btn.className = cls;
      btn.setAttribute(
        'aria-label',
        meta.fullLabel + (unlocked ? '（已收集）' : '（未收集）')
      );

      btn.innerHTML = '';
      btn.appendChild(XC.el('span', null, meta.icon + ' ' + meta.shortLabel));
      if (unlocked) {
        btn.appendChild(XC.el('span', { class: 'xc-topbar-pill-check' }, '✓'));
      }
    }

    // Update Finale Christmas Card pill
    const allReady = XC.allStampsUnlocked();
    let finaleCls = 'xc-topbar-pill xc-topbar-pill-finale';
    if (allReady) finaleCls += ' is-ready';
    if (scene === 'finale') finaleCls += ' is-active';
    shellRefs.finaleBtn.className = finaleCls;
    shellRefs.finaleBtn.textContent = allReady ? '💌 圣诞贺卡 ✨' : '💌 圣诞贺卡';

    // Update Love Actually Vinyl Jukebox
    const track = getActiveTrackMeta();
    const tooltip = track.cnTitle + ' · ' + track.title + '（' + track.sceneNote + '）';
    shellRefs.jukebox.setAttribute('title', tooltip);
    shellRefs.jukeboxDiscBtn.setAttribute('title', tooltip);
    shellRefs.jukeboxKicker.textContent = track.sceneNote || '《真爱至上》原声八音盒';
    shellRefs.jukeboxTitle.textContent = track.cnTitle;

    if (shellRefs.renderedTrackId !== track.id) {
      shellRefs.jukeboxDisc.innerHTML = '';
      shellRefs.jukeboxDisc.appendChild(XC.svg(callArt('vinylDisc', track.id)));
      shellRefs.renderedTrackId = track.id;
    }

    const spinning = isAudioSpinning();
    shellRefs.jukeboxDisc.className = spinning
      ? 'xc-jukebox-disc is-spinning'
      : 'xc-jukebox-disc';

    const muted = isAudioMuted();
    shellRefs.muteBtn.textContent = muted ? '🔇' : '🔊';
    shellRefs.muteBtn.className = muted ? 'xc-jukebox-btn is-muted' : 'xc-jukebox-btn';
    shellRefs.muteBtn.setAttribute('aria-label', muted ? '取消静音' : '静音');
    shellRefs.muteBtn.setAttribute('title', muted ? '点击开启八音盒配乐' : '点击静音');
  }

  XC.refreshShell = updateTopbarUI;

  function buildShell(appEl) {
    appEl.innerHTML = '';

    const snowCanvas = XC.el('canvas', {
      id: 'xc-snow-bg',
      class: 'xc-shell-snow',
      'aria-hidden': 'true'
    });

    const backBtn = XC.el(
      'button',
      {
        type: 'button',
        class: 'xc-topbar-back',
        hidden: true,
        onClick: function () {
          callAudio('sfx', 'tap');
          XC.go('hub');
        }
      },
      '← 星光小街'
    );

    const titleBadge = XC.el(
      'div',
      { class: 'xc-topbar-title' },
      '✨ 给' + (XC.state.recipient || '小羽') + '的圣诞奇遇'
    );

    const stampBtns = {};
    const centerChildren = [];

    for (let i = 0; i < STAMP_KEYS.length; i++) {
      (function (key) {
        const meta = STAMP_META[key];
        const pill = XC.el(
          'button',
          {
            type: 'button',
            class: 'xc-topbar-pill',
            dataset: { stamp: key },
            onClick: function () {
              unlockAudioAndSync();
              callAudio('sfx', 'tap');
              if (!XC.state.envelopeOpened) {
                XC.state.envelopeOpened = true;
                XC.saveState();
              }
              XC.go(key);
            }
          },
          meta.icon + ' ' + meta.shortLabel
        );
        stampBtns[key] = pill;
        centerChildren.push(pill);
      })(STAMP_KEYS[i]);
    }

    const finaleBtn = XC.el(
      'button',
      {
        type: 'button',
        class: 'xc-topbar-pill xc-topbar-pill-finale',
        onClick: function () {
          unlockAudioAndSync();
          callAudio('sfx', 'tap');
          if (!XC.state.envelopeOpened) {
            XC.state.envelopeOpened = true;
            XC.saveState();
          }
          XC.go('finale');
        }
      },
      '💌 圣诞贺卡'
    );
    centerChildren.push(finaleBtn);

    const jukeboxDisc = XC.el('span', { class: 'xc-jukebox-disc' });
    const jukeboxKicker = XC.el('span', { class: 'xc-jukebox-kicker' }, '《真爱至上》八音盒');
    const jukeboxTitle = XC.el('span', { class: 'xc-jukebox-title' }, '圣诞无处不在');

    const jukeboxDiscBtn = XC.el(
      'button',
      {
        type: 'button',
        class: 'xc-jukebox-disc-btn',
        onClick: function () {
          unlockAudioAndSync();
          callAudio('sfx', 'tap');
          const track = getActiveTrackMeta();
          XC.toast('🎵 正在播放：《' + track.cnTitle + '》· ' + track.sceneNote);
        }
      },
      jukeboxDisc,
      XC.el('span', { class: 'xc-jukebox-meta' }, jukeboxKicker, jukeboxTitle)
    );

    const nextBtn = XC.el(
      'button',
      {
        type: 'button',
        class: 'xc-jukebox-btn',
        title: '切换下一首《真爱至上》配乐',
        'aria-label': '下一首曲目',
        onClick: function () {
          unlockAudioAndSync();
          callAudio('sfx', 'tap');
          if (XC.audio && typeof XC.audio.nextTrack === 'function') {
            callAudio('nextTrack');
          } else {
            const list = getTrackList();
            let idx = 0;
            for (let i = 0; i < list.length; i++) {
              if (list[i].id === XC.state.currentTrack) {
                idx = i;
                break;
              }
            }
            const next = list[(idx + 1) % list.length];
            XC.state.currentTrack = next.id;
            XC.saveState();
          }
          updateTopbarUI();
          const activeTrack = getActiveTrackMeta();
          XC.toast('🎵 切换曲目：《' + activeTrack.cnTitle + '》');
        }
      },
      '⏭'
    );

    const muteBtn = XC.el(
      'button',
      {
        type: 'button',
        class: 'xc-jukebox-btn',
        'aria-label': '静音开关',
        onClick: function () {
          let nowMuted;
          if (XC.audio && typeof XC.audio.toggleMute === 'function') {
            nowMuted = Boolean(callAudio('toggleMute'));
            XC.state.muted = nowMuted;
          } else {
            XC.state.muted = !XC.state.muted;
            nowMuted = XC.state.muted;
            XC.saveState();
          }
          if (!nowMuted) {
            unlockAudioAndSync();
            callAudio('sfx', 'tap');
          }
          updateTopbarUI();
        }
      },
      '🔊'
    );

    const jukebox = XC.el(
      'div',
      { class: 'xc-jukebox', role: 'group', 'aria-label': '真爱至上黑胶八音盒' },
      jukeboxDiscBtn,
      XC.el('div', { class: 'xc-jukebox-controls' }, nextBtn, muteBtn)
    );

    const topbar = XC.el(
      'header',
      { class: 'xc-topbar' },
      XC.el('div', { class: 'xc-topbar-left' }, backBtn, titleBadge),
      XC.el('nav', { class: 'xc-topbar-center', 'aria-label': '奇遇邮票导航' }, centerChildren),
      XC.el('div', { class: 'xc-topbar-right' }, jukebox)
    );

    const sceneRoot = XC.el('main', {
      id: 'scene-root',
      class: 'xc-shell-main'
    });

    appEl.appendChild(snowCanvas);
    appEl.appendChild(topbar);
    appEl.appendChild(sceneRoot);

    shellRefs = {
      appEl: appEl,
      snowCanvas: snowCanvas,
      topbar: topbar,
      backBtn: backBtn,
      titleBadge: titleBadge,
      stampBtns: stampBtns,
      finaleBtn: finaleBtn,
      jukebox: jukebox,
      jukeboxDiscBtn: jukeboxDiscBtn,
      jukeboxDisc: jukeboxDisc,
      jukeboxKicker: jukeboxKicker,
      jukeboxTitle: jukeboxTitle,
      nextBtn: nextBtn,
      muteBtn: muteBtn,
      sceneRoot: sceneRoot,
      renderedTrackId: null
    };

    if (snowStopFn) snowStopFn();
    snowStopFn = startAmbientSnow(snowCanvas);

    updateTopbarUI();
  }

  /* ------------------------------------------------------------------------
     Feedback Overlays: XC.toast, XC.confetti, XC.awardStamp
     ------------------------------------------------------------------------ */

  function removeModalByClass(cls) {
    if (typeof document.querySelectorAll !== 'function') return;
    const existing = document.querySelectorAll('.' + cls);
    for (let i = 0; i < existing.length; i++) {
      if (existing[i] && existing[i].parentNode) {
        existing[i].parentNode.removeChild(existing[i]);
      }
    }
  }

  XC.toast = function toast(text, durationMs) {
    const dur = typeof durationMs === 'number' && durationMs > 0 ? durationMs : 1800;
    if (activeToastTimer) {
      clearTimeout(activeToastTimer);
      activeToastTimer = null;
    }
    if (activeToastEl && activeToastEl.parentNode) {
      activeToastEl.parentNode.removeChild(activeToastEl);
      activeToastEl = null;
    }

    const el = XC.el(
      'div',
      {
        class: 'xc-toast',
        role: 'status',
        'aria-live': 'polite'
      },
      String(text || '')
    );

    const host = getHostRoot();
    if (host && typeof host.appendChild === 'function') {
      host.appendChild(el);
    }
    activeToastEl = el;

    activeToastTimer = setTimeout(function () {
      if (!el.parentNode) return;
      el.className = 'xc-toast is-leaving';
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
        if (activeToastEl === el) activeToastEl = null;
      }, 250);
    }, dur);

    return el;
  };

  XC.confetti = function confetti(opts) {
    const options = opts && typeof opts === 'object' ? opts : {};
    const count = typeof options.count === 'number' && options.count > 0 ? options.count : 48;
    const palette = ['#e4b153', '#c84b47', '#2e6a54', '#fbf4e4', '#e58f8a', '#dcebf7'];

    const layer = XC.el('div', {
      class: 'xc-confetti',
      'aria-hidden': 'true'
    });

    for (let i = 0; i < count; i++) {
      const color = palette[i % palette.length];
      const isStar = i % 3 === 0;
      const size = isStar ? 11 + (i % 6) * 1.5 : 7 + (i % 5) * 1.4;
      const sizeH = isStar ? size : size * (i % 2 === 0 ? 1.5 : 0.9);
      const startX = (6 + Math.random() * 88).toFixed(1) + '%';
      const drift = (-110 + Math.random() * 220).toFixed(0) + 'px';
      const fall = (62 + Math.random() * 34).toFixed(0) + 'vh';
      const dur = (1.35 + Math.random() * 1.05).toFixed(2) + 's';
      const delay = (Math.random() * 0.28).toFixed(2) + 's';
      const rot = Math.round(-540 + Math.random() * 1080) + 'deg';

      const piece = XC.el('span', {
        class: isStar ? 'xc-confetti-piece is-star' : 'xc-confetti-piece',
        style: {
          '--color': color,
          '--size': size + 'px',
          '--size-h': sizeH + 'px',
          '--start-x': startX,
          '--drift': drift,
          '--fall': fall,
          '--dur': dur,
          '--delay': delay,
          '--rot': rot,
          '--radius': i % 4 === 0 ? '50%' : '2px'
        }
      });
      layer.appendChild(piece);
    }

    const host = getHostRoot();
    if (host && typeof host.appendChild === 'function') {
      host.appendChild(layer);
    }

    setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 2750);

    return layer;
  };

  XC.awardStamp = function awardStamp(stampKey, opts) {
    const options = opts && typeof opts === 'object' ? opts : {};
    const key = STAMP_META[stampKey] ? stampKey : 'cocoa';
    const meta = STAMP_META[key];

    if (!XC.state.stamps || typeof XC.state.stamps !== 'object') {
      XC.state.stamps = { cocoa: false, concert: false, globe: false };
    }
    XC.state.stamps[key] = true;
    XC.state.envelopeOpened = true;
    XC.saveState();
    updateTopbarUI();

    callAudio('sfx', 'stamp');
    XC.confetti({ count: 54 });

    removeModalByClass('xc-stamp-modal-backdrop');

    const totalUnlocked = XC.unlockedStampCount();
    const allCollected = totalUnlocked === STAMP_KEYS.length;

    let backdrop = null;
    function closeModal() {
      if (backdrop && backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
      }
      backdrop = null;
    }

    const actions = [];
    if (allCollected) {
      actions.push(
        XC.el(
          'button',
          {
            type: 'button',
            class: 'xc-btn xc-btn-brass xc-btn-lg',
            onClick: function () {
              callAudio('sfx', 'cheer');
              closeModal();
              XC.go('finale');
            }
          },
          '✨ 三枚邮票集齐啦！去拆爸爸的圣诞卡 →'
        )
      );
      actions.push(
        XC.el(
          'button',
          {
            type: 'button',
            class: 'xc-btn xc-btn-ghost',
            onClick: function () {
              callAudio('sfx', 'tap');
              closeModal();
              XC.go('hub');
            }
          },
          '回星光小街'
        )
      );
    } else {
      actions.push(
        XC.el(
          'button',
          {
            type: 'button',
            class: 'xc-btn xc-btn-pine xc-btn-lg',
            onClick: function () {
              callAudio('sfx', 'tap');
              closeModal();
              XC.go('hub');
            }
          },
          '盖好邮票，回星光小街 →'
        )
      );
      if (options.allowStay !== false) {
        actions.push(
          XC.el(
            'button',
            {
              type: 'button',
              class: 'xc-btn xc-btn-ghost xc-btn-sm',
              onClick: function () {
                callAudio('sfx', 'tap');
                closeModal();
              }
            },
            '留在这家小店再玩一会儿'
          )
        );
      }
    }

    const modalCard = XC.el(
      'div',
      {
        class: 'xc-modal xc-stamp-modal',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': options.title || meta.awardTitle
      },
      XC.el(
        'div',
        { class: 'xc-stamp-burst-stage' },
        XC.el('div', { class: 'xc-stamp-burst-ring' }),
        XC.el('div', { class: 'xc-stamp-modal-art' }, XC.svg(callArt('stamp', key, true)))
      ),
      XC.el('h2', { class: 'xc-stamp-modal-title' }, options.title || meta.awardTitle),
      XC.el('p', { class: 'xc-stamp-modal-msg' }, options.message || meta.awardCopy),
      XC.el(
        'div',
        { class: 'xc-stamp-modal-progress' },
        XC.el(
          'span',
          { class: allCollected ? 'xc-badge xc-badge-pine' : 'xc-badge' },
          allCollected
            ? '🌟 3 / 3 枚金色音乐邮票已全部集齐！'
            : '✨ 已集齐 ' + totalUnlocked + ' / 3 枚金色音乐邮票'
        )
      ),
      XC.el('div', { class: 'xc-stamp-modal-actions' }, actions)
    );

    backdrop = XC.el(
      'div',
      {
        class: 'xc-modal-backdrop xc-stamp-modal-backdrop'
      },
      modalCard
    );

    const host = getHostRoot();
    if (host && typeof host.appendChild === 'function') {
      host.appendChild(backdrop);
    }

    return backdrop;
  };

  /* ------------------------------------------------------------------------
     Scene Router: XC.go(sceneName)
     ------------------------------------------------------------------------ */

  XC.go = function go(sceneName) {
    const target = VALID_SCENES.indexOf(sceneName) !== -1 ? sceneName : 'hub';

    if (typeof XC._cleanup === 'function') {
      try {
        XC._cleanup();
      } catch (_err) {
        // Ignore cleanup errors from exiting scene
      }
    }
    XC._cleanup = null;
    removeModalByClass('xc-stamp-modal-backdrop');

    XC.state.currentScene = target;
    XC.saveState();
    updateTopbarUI();

    const sceneRoot =
      (shellRefs && shellRefs.sceneRoot) || document.getElementById('scene-root');
    if (!sceneRoot) return;

    sceneRoot.innerHTML = '';
    if ('scrollTop' in sceneRoot) {
      sceneRoot.scrollTop = 0;
    }

    const renderer = XC.scenes && XC.scenes[target];
    if (typeof renderer === 'function') {
      const cleanup = renderer(sceneRoot);
      XC._cleanup = typeof cleanup === 'function' ? cleanup : null;
    } else {
      sceneRoot.appendChild(
        XC.el(
          'div',
          { class: 'xc-prologue' },
          XC.el(
            'div',
            { class: 'xc-card', style: { maxWidth: '460px', textAlign: 'center' } },
            XC.el('h2', { style: { marginTop: '0' } }, '小店正在点亮暖灯…'),
            XC.el('p', null, '雪鸮奥利正在推开这扇门，先回星光小街看看吧！'),
            XC.el(
              'button',
              {
                type: 'button',
                class: 'xc-btn xc-btn-pine',
                onClick: function () {
                  XC.go('hub');
                }
              },
              '← 返回星光小街'
            )
          )
        )
      );
    }
  };

  /* ------------------------------------------------------------------------
     Scene 1: XC.scenes.prologue(container)
     ------------------------------------------------------------------------ */

  XC.scenes.prologue = function renderPrologue(container) {
    const recipient = XC.state.recipient || '小羽';
    const sender = XC.state.sender || '爱你的爸爸';

    let sealOpened = false;
    let holdTimer = null;
    let popTimer = null;
    let rubDistance = 0;
    let lastPt = null;
    let pointerDown = false;

    const owlSlot = XC.el(
      'div',
      { class: 'xc-prologue-owl' },
      XC.svg(callArt('character', 'ollie', 'flying'))
    );
    const captionPill = XC.el(
      'div',
      { class: 'xc-prologue-caption' },
      '🦉 雪鸮邮差奥利 · 穿越伦敦雪夜送来一封音乐信'
    );

    const sealBtn = XC.el(
      'button',
      {
        type: 'button',
        class: 'xc-prologue-seal-btn',
        'aria-label': '拆开火漆印章信封'
      },
      XC.svg(callArt('waxSeal'))
    );

    const hintEl = XC.el(
      'p',
      { class: 'xc-prologue-hint' },
      '👆 轻触或摩挲火漆印章，拆开圣诞夜来信'
    );

    const envelopeEl = XC.el(
      'div',
      { class: 'xc-prologue-envelope' },
      XC.el('div', { class: 'xc-prologue-flap', 'aria-hidden': 'true' }),
      XC.el('div', { class: 'xc-prologue-postmark' }, 'STARLIGHT OWL POST · 25 DEC 2026'),
      XC.el('h1', { class: 'xc-prologue-to' }, recipient + ' 亲启'),
      XC.el('p', { class: 'xc-prologue-from' }, 'From: ' + sender + ' · 2026 圣诞夜'),
      XC.el('div', { class: 'xc-prologue-seal-zone' }, sealBtn, hintEl)
    );

    const stage = XC.el(
      'div',
      { class: 'xc-prologue-stage' },
      XC.el('div', { class: 'xc-prologue-owl-wrap' }, owlSlot, captionPill),
      envelopeEl
    );

    const wrapper = XC.el('section', { class: 'xc-prologue' }, stage);
    container.appendChild(wrapper);

    function buildInvitationLetter() {
      return XC.el(
        'article',
        { class: 'xc-prologue-letter' },
        XC.el(
          'div',
          { class: 'xc-prologue-letter-head' },
          XC.el(
            'div',
            { class: 'xc-prologue-letter-owl' },
            XC.svg(callArt('character', 'ollie', 'happy'))
          ),
          XC.el(
            'div',
            { class: 'xc-prologue-letter-titles' },
            XC.el('div', { class: 'xc-prologue-letter-kicker' }, '雪夜奇遇邀请函 · LOVE ACTUALLY'),
            XC.el('h2', { class: 'xc-prologue-letter-greeting' }, '圣诞快乐，' + recipient + '！')
          )
        ),
        XC.el(
          'div',
          { class: 'xc-prologue-letter-body' },
          XC.el(
            'p',
            null,
            '咕咕——我是雪鸮邮差奥利！今晚我驮着「' +
              sender +
              '」为你定制的《真爱至上》黑胶音乐圣诞卡飞越雪夜伦敦。'
          ),
          XC.el(
            'p',
            null,
            '可刚飞过星光邮差街，一阵调皮的雪风把信封上的 ',
            XC.el('span', { class: 'xc-prologue-letter-highlight' }, '3 枚金色音乐邮票'),
            ' 吹进了街边的三家暖心小店里——热可可姜饼铺、星空屋顶音乐会，还有松木魔法水晶球工坊！'
          ),
          XC.el(
            'p',
            null,
            '快跟我一起去三家小店收集邮票、点亮整条街的暖黄窗灯，拆开属于你的圣诞惊喜吧！'
          )
        ),
        XC.el(
          'div',
          { class: 'xc-prologue-actions' },
          XC.el(
            'button',
            {
              type: 'button',
              class: 'xc-btn xc-btn-berry xc-btn-lg',
              onClick: function () {
                unlockAudioAndSync();
                callAudio('sfx', 'tap');
                XC.state.envelopeOpened = true;
                XC.saveState();
                XC.go('hub');
              }
            },
            '✨ 去星光小街收集三枚邮票 →'
          ),
          XC.el(
            'button',
            {
              type: 'button',
              class: 'xc-btn xc-btn-ghost xc-btn-sm',
              onClick: function () {
                unlockAudioAndSync();
                callAudio('sfx', 'tap');
                XC.state.envelopeOpened = true;
                XC.saveState();
                XC.go('finale');
              }
            },
            '先偷看爸爸的圣诞贺卡 →'
          )
        )
      );
    }

    function popWaxSeal() {
      if (sealOpened) return;
      sealOpened = true;
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }

      unlockAudioAndSync();
      callAudio('playTrack', 'christmas_all_around');
      callAudio('sfx', 'sealPop');
      updateTopbarUI();

      sealBtn.className = 'xc-prologue-seal-btn is-popping';
      hintEl.textContent = '✨ 火漆印章啪嗒开启，八音盒唱针落下啦…';
      XC.confetti({ count: 28 });

      popTimer = setTimeout(function () {
        captionPill.textContent = '🎵 《真爱至上》黑胶八音盒已奏响 · 请查收雪鸮来信';
        if (envelopeEl.parentNode === stage) {
          stage.replaceChild(buildInvitationLetter(), envelopeEl);
        }
      }, 360);
    }

    sealBtn.addEventListener('click', function () {
      popWaxSeal();
    });

    sealBtn.addEventListener('pointerdown', function (e) {
      if (sealOpened) return;
      pointerDown = true;
      rubDistance = 0;
      lastPt = e ? { x: e.clientX || 0, y: e.clientY || 0 } : null;
      sealBtn.className = 'xc-prologue-seal-btn is-rubbing';
      holdTimer = setTimeout(function () {
        popWaxSeal();
      }, 240);
    });

    sealBtn.addEventListener('pointermove', function (e) {
      if (!pointerDown || sealOpened || !e || !lastPt) return;
      const dx = (e.clientX || 0) - lastPt.x;
      const dy = (e.clientY || 0) - lastPt.y;
      rubDistance += Math.sqrt(dx * dx + dy * dy);
      lastPt = { x: e.clientX || 0, y: e.clientY || 0 };
      if (rubDistance > 26) {
        popWaxSeal();
      }
    });

    function clearHold() {
      pointerDown = false;
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      if (!sealOpened) {
        sealBtn.className = 'xc-prologue-seal-btn';
      }
    }

    sealBtn.addEventListener('pointerup', function () {
      const wasDown = pointerDown;
      clearHold();
      if (wasDown && !sealOpened) {
        popWaxSeal();
      }
    });
    sealBtn.addEventListener('pointercancel', clearHold);

    return function cleanupPrologue() {
      if (holdTimer) clearTimeout(holdTimer);
      if (popTimer) clearTimeout(popTimer);
    };
  };

  /* ------------------------------------------------------------------------
     Scene 2: XC.scenes.hub(container) — 星光邮差街 (Starlight Postman Lane)
     ------------------------------------------------------------------------ */

  XC.scenes.hub = function renderHub(container) {
    const stamps = XC.state.stamps || {};
    const unlockedCount = XC.unlockedStampCount();
    const litWindows = unlockedCount * 4;
    const allReady = unlockedCount === 3;

    let heroSubtitle;
    if (unlockedCount === 0) {
      heroSubtitle = '雪夜静悄悄，快去三家暖心小店收集金色音乐邮票，点亮伦敦街头的 12 扇窗灯吧！';
    } else if (unlockedCount < 3) {
      heroSubtitle =
        '街边已有 ' +
        litWindows +
        ' 扇窗灯透出暖黄灯光！再收集 ' +
        (3 - unlockedCount) +
        ' 枚邮票就能集齐通行证～';
    } else {
      heroSubtitle =
        '✨ 12 扇暖黄窗灯全部点亮！三枚金色音乐邮票已集齐，快去拆开《真爱至上》翻牌圣诞卡吧！';
    }

    const heroCard = XC.el(
      'header',
      { class: 'xc-hub-hero' },
      XC.el(
        'div',
        { class: 'xc-hub-hero-header' },
        XC.el(
          'div',
          { class: 'xc-hub-title-group' },
          XC.el('h1', { class: 'xc-hub-title' }, '星光邮差街 · Starlight Postman Lane'),
          XC.el('p', { class: 'xc-hub-subtitle' }, heroSubtitle)
        ),
        XC.el(
          'div',
          { class: 'xc-hub-window-pill' },
          '🕯️ 已点亮窗灯 ' + litWindows + ' / 12'
        )
      ),
      XC.el(
        'div',
        { class: 'xc-hub-skyline' },
        XC.svg(callArt('londonSkyline', litWindows))
      )
    );

    const SHOPS = [
      {
        scene: 'cocoa',
        step: '第 1 站 · 暖冬甜点屋',
        name: '巴纳比的热可可与姜饼铺',
        character: 'barnaby',
        poseUnlocked: 'happy',
        poseLocked: 'idle',
        desc: '帮小熊甜点师调配热可可、挤奶油雪顶，装饰神气的小姜饼人！',
        btnClass: 'xc-btn-berry',
        ctaLocked: '☕ 进店调配热可可 →',
        ctaUnlocked: '☕ 再做一杯热可可 →',
        stampLabel: '热可可邮票'
      },
      {
        scene: 'concert',
        step: '第 2 站 · 钟楼星空顶',
        name: '山姆的星空屋顶音乐会',
        character: 'sam',
        poseUnlocked: 'happy',
        poseLocked: 'drumming',
        desc: '伴着柴犬鼓手山姆的节拍接住流星音符，点亮伦敦雪夜的暖黄窗灯！',
        btnClass: 'xc-btn-pine',
        ctaLocked: '🥁 登上星空屋顶 →',
        ctaUnlocked: '🥁 再演一场音乐会 →',
        stampLabel: '音乐会邮票'
      },
      {
        scene: 'globe',
        step: '第 3 站 · 松木手作坊',
        name: '北欧松木魔法水晶球工坊',
        character: 'pip',
        poseUnlocked: 'happy',
        poseLocked: 'idle',
        desc: '和企鹅邮差皮皮一起挂彩灯与奇趣挂饰，亲手摇响漫天飞雪水晶球！',
        btnClass: 'xc-btn-brass',
        ctaLocked: '🔮 装饰魔法水晶球 →',
        ctaUnlocked: '🔮 重新装扮水晶球 →',
        stampLabel: '水晶球邮票'
      }
    ];

    const shopCards = SHOPS.map(function (shop) {
      const unlocked = Boolean(stamps[shop.scene]);
      const pose = unlocked ? shop.poseUnlocked : shop.poseLocked;

      function enterShop(e) {
        if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
        unlockAudioAndSync();
        callAudio('sfx', 'tap');
        XC.go(shop.scene);
      }

      return XC.el(
        'article',
        {
          class: unlocked ? 'xc-hub-shop is-unlocked' : 'xc-hub-shop',
          role: 'button',
          tabIndex: '0',
          onClick: enterShop,
          onKeydown: function (e) {
            if (e && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              enterShop(e);
            }
          }
        },
        XC.el(
          'div',
          { class: 'xc-hub-shop-top' },
          XC.el('span', { class: 'xc-hub-shop-step' }, shop.step),
          XC.el(
            'span',
            { class: 'xc-hub-shop-status' },
            unlocked ? '✓ 已盖邮票' : '待集邮票'
          )
        ),
        XC.el(
          'div',
          { class: 'xc-hub-shop-window' },
          XC.el(
            'div',
            { class: 'xc-hub-shop-char' },
            XC.svg(callArt('character', shop.character, pose))
          )
        ),
        XC.el('h2', { class: 'xc-hub-shop-name' }, shop.name),
        XC.el('p', { class: 'xc-hub-shop-desc' }, shop.desc),
        XC.el(
          'button',
          {
            type: 'button',
            class: 'xc-btn ' + shop.btnClass + ' xc-hub-shop-btn',
            onClick: enterShop
          },
          unlocked ? shop.ctaUnlocked : shop.ctaLocked
        )
      );
    });

    const stampSlots = STAMP_KEYS.map(function (key) {
      const meta = STAMP_META[key];
      const unlocked = Boolean(stamps[key]);
      return XC.el(
        'button',
        {
          type: 'button',
          class: unlocked ? 'xc-hub-stamp-slot is-unlocked' : 'xc-hub-stamp-slot',
          title: unlocked
            ? meta.fullLabel + '（已收集，点击重玩）'
            : '点击前往收集' + meta.fullLabel,
          onClick: function () {
            unlockAudioAndSync();
            callAudio('sfx', 'tap');
            XC.go(key);
          }
        },
        XC.el('span', { class: 'xc-hub-stamp-art' }, XC.svg(callArt('stamp', key, unlocked))),
        XC.el(
          'span',
          { class: 'xc-hub-stamp-caption' },
          unlocked ? '✓ ' + meta.shortLabel : meta.shortLabel
        )
      );
    });

    const finaleCtaText = allReady
      ? '✨ 三枚邮票集齐！拆开《真爱至上》翻牌圣诞卡 →'
      : '💌 集齐 3 枚邮票开启终章（已集 ' + unlockedCount + '/3 · 也可直接拆卡）';

    const passportCard = XC.el(
      'section',
      { class: 'xc-card xc-hub-passport', 'aria-label': '集邮通行证与终章大门' },
      XC.el(
        'div',
        { class: 'xc-hub-stamps-group' },
        XC.el(
          'div',
          { class: 'xc-hub-passport-label' },
          XC.el('span', { class: 'xc-hub-passport-kicker' }, 'STARLIGHT PASSPORT'),
          XC.el('h2', { class: 'xc-hub-passport-heading' }, '奇遇集邮通行证（' + unlockedCount + '/3）')
        ),
        XC.el('div', { class: 'xc-hub-stamps-row' }, stampSlots)
      ),
      XC.el(
        'div',
        { class: 'xc-hub-finale-gate' },
        XC.el(
          'button',
          {
            type: 'button',
            class: allReady
              ? 'xc-btn xc-btn-brass xc-btn-lg xc-hub-finale-btn is-all-ready'
              : 'xc-btn xc-btn-berry xc-hub-finale-btn',
            onClick: function () {
              unlockAudioAndSync();
              callAudio('sfx', allReady ? 'cheer' : 'tap');
              XC.go('finale');
            }
          },
          finaleCtaText
        ),
        XC.el(
          'div',
          { class: 'xc-hub-footer-row' },
          XC.el(
            'span',
            null,
            allReady
              ? '🌟 皮皮和奥利正举着纸牌在雪夜门口等你呢！'
              : '💡 先装扮好水晶球，它会印在最终圣诞贺卡上'
          ),
          XC.el(
            'button',
            {
              type: 'button',
              class: 'xc-hub-reset-link',
              onClick: function () {
                callAudio('sfx', 'tap');
                XC.resetProgress();
              }
            },
            '↺ 重新开始奇遇'
          )
        )
      )
    );

    const hubEl = XC.el(
      'div',
      { class: 'xc-hub' },
      heroCard,
      XC.el('div', { class: 'xc-hub-shops' }, shopCards),
      passportCard
    );

    container.appendChild(hubEl);
  };

  /* ------------------------------------------------------------------------
     Bootstrapping: XC.boot()
     ------------------------------------------------------------------------ */

  XC.boot = function boot() {
    const saved = loadSavedState();
    const prevRecipient = saved.recipient;
    let requestedScene = null;
    let dirtyFromParams = false;

    try {
      const search = (window.location && window.location.search) || '';
      if (search && typeof URLSearchParams !== 'undefined') {
        const params = new URLSearchParams(search);
        const toParam = params.get('to');
        const fromParam = params.get('from');
        const msgParam = params.get('msg');
        const sceneParam = params.get('scene');

        if (toParam && toParam.trim()) {
          saved.recipient = toParam.trim();
          if (
            !saved.globeDesign.wishTag ||
            saved.globeDesign.wishTag === defaultWishFor(prevRecipient)
          ) {
            saved.globeDesign.wishTag = defaultWishFor(saved.recipient);
          }
          dirtyFromParams = true;
        }
        if (fromParam && fromParam.trim()) {
          saved.sender = fromParam.trim();
          dirtyFromParams = true;
        }
        if (msgParam !== null) {
          saved.customNote = msgParam;
          dirtyFromParams = true;
        }
        if (sceneParam && VALID_SCENES.indexOf(sceneParam) !== -1) {
          requestedScene = sceneParam;
        }
      }
    } catch (_err) {
      // Ignore URLSearchParams errors in non-standard environments
    }

    XC.state = saved;
    if (dirtyFromParams) {
      XC.saveState();
    }

    const appEl = document.getElementById('app');
    if (appEl) {
      buildShell(appEl);
    }

    // Listen for live track changes from XC.audio
    if (trackChangeHandler && typeof window.removeEventListener === 'function') {
      window.removeEventListener('xc:trackchange', trackChangeHandler);
    }
    trackChangeHandler = function (e) {
      if (e && e.detail && e.detail.trackId) {
        XC.state.currentTrack = e.detail.trackId;
      }
      updateTopbarUI();
    };
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('xc:trackchange', trackChangeHandler);
    }

    // One-time global pointerdown audio unlock for returning sessions
    if (globalUnlockHandler && typeof window.removeEventListener === 'function') {
      window.removeEventListener('pointerdown', globalUnlockHandler, true);
    }
    if (XC.state.envelopeOpened) {
      globalUnlockHandler = function () {
        if (typeof window.removeEventListener === 'function') {
          window.removeEventListener('pointerdown', globalUnlockHandler, true);
        }
        globalUnlockHandler = null;
        unlockAudioAndSync();
      };
      if (typeof window.addEventListener === 'function') {
        window.addEventListener('pointerdown', globalUnlockHandler, true);
      }
    }

    const initialScene =
      requestedScene || (XC.state.envelopeOpened ? 'hub' : 'prologue');
    XC.go(initialScene);
  };
})();
