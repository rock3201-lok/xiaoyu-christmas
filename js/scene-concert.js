(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  var XC = (root.XC = root.XC || {});
  XC.scenes = XC.scenes || {};

  var STYLE_ID = 'xc-concert-styles';
  var TOTAL_WINDOWS = 12;
  var POINTS_PER_WINDOW = 2;
  var MAX_POINTS = TOTAL_WINDOWS * POINTS_PER_WINDOW;

  // Harmonized G-major pentatonic contour (0=G, 1=A, 2=B, 4=D, 5=E, 7=G')
  var PENTATONIC_PHRASE = [0, 2, 4, 5, 7, 5, 4, 2, 1, 2, 4, 7, 5, 4, 2, 0];

  var CSS_TEXT = [
    '.xc-concert-root {',
    '  position: relative;',
    '  width: 100%;',
    '  max-width: 1120px;',
    '  height: 100%;',
    '  min-height: 440px;',
    '  max-height: 100%;',
    '  margin: 0 auto;',
    '  padding: 2px 2px 4px;',
    '  box-sizing: border-box;',
    '  display: flex;',
    '  flex-direction: column;',
    '  gap: 8px;',
    '  overflow: hidden;',
    '  user-select: none;',
    '  -webkit-user-select: none;',
    '  color: var(--ink, #272220);',
    '}',
    '.xc-concert-hud {',
    '  flex: 0 0 auto;',
    '  display: flex;',
    '  align-items: stretch;',
    '  justify-content: space-between;',
    '  gap: 10px;',
    '}',
    '.xc-concert-sam-card, .xc-concert-meter-card {',
    '  background: linear-gradient(180deg, var(--paper, #fbf4e4) 0%, var(--paper-warm, #f3e6cb) 100%);',
    '  border: 2px solid var(--paper-line, #decba6);',
    '  border-radius: 16px;',
    '  box-shadow: 0 6px 18px rgba(10, 18, 34, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.65);',
    '  padding: 7px 12px;',
    '  box-sizing: border-box;',
    '}',
    '.xc-concert-sam-card {',
    '  flex: 1 1 56%;',
    '  min-width: 0;',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 10px;',
    '}',
    '.xc-concert-sam-avatar {',
    '  position: relative;',
    '  flex: 0 0 58px;',
    '  width: 58px;',
    '  height: 58px;',
    '  border-radius: 14px;',
    '  background: radial-gradient(circle at 50% 35%, #2b4770 0%, var(--night-mid, #1a2c47) 100%);',
    '  border: 2px solid var(--brass, #e4b153);',
    '  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.35);',
    '  overflow: hidden;',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  transition: transform 0.18s ease;',
    '}',
    '.xc-concert-sam-avatar.is-drumming {',
    '  animation: xc-concert-sam-bounce 0.32s ease-in-out infinite alternate;',
    '}',
    '.xc-concert-sam-avatar.is-happy {',
    '  border-color: var(--berry, #c84b47);',
    '  box-shadow: 0 0 14px rgba(228, 177, 83, 0.65);',
    '  animation: xc-concert-sam-bounce 0.42s ease-in-out infinite alternate;',
    '}',
    '.xc-concert-sam-avatar svg {',
    '  width: 92%;',
    '  height: 92%;',
    '  display: block;',
    '}',
    '.xc-concert-sam-copy {',
    '  flex: 1 1 auto;',
    '  min-width: 0;',
    '  display: flex;',
    '  flex-direction: column;',
    '  gap: 2px;',
    '}',
    '.xc-concert-title-row {',
    '  display: flex;',
    '  align-items: center;',
    '  flex-wrap: wrap;',
    '  gap: 6px;',
    '}',
    '.xc-concert-badge {',
    '  font-size: 11px;',
    '  font-weight: 700;',
    '  letter-spacing: 0.03em;',
    '  color: var(--paper, #fbf4e4);',
    '  background: var(--berry, #c84b47);',
    '  padding: 2px 8px;',
    '  border-radius: 999px;',
    '}',
    '.xc-concert-song-tag {',
    '  font-size: 11px;',
    '  font-weight: 600;',
    '  color: var(--brass-dark, #b98529);',
    '}',
    '.xc-concert-speech {',
    '  font-size: 13.5px;',
    '  font-weight: 700;',
    '  line-height: 1.32;',
    '  color: var(--ink, #272220);',
    '  white-space: nowrap;',
    '  overflow: hidden;',
    '  text-overflow: ellipsis;',
    '}',
    '.xc-concert-meter-card {',
    '  flex: 0 0 320px;',
    '  max-width: 44%;',
    '  display: flex;',
    '  flex-direction: column;',
    '  justify-content: center;',
    '  gap: 5px;',
    '}',
    '.xc-concert-meter-top {',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: space-between;',
    '  gap: 6px;',
    '}',
    '.xc-concert-meter-label {',
    '  font-size: 11.5px;',
    '  font-weight: 700;',
    '  color: var(--ink-soft, #6d6157);',
    '}',
    '.xc-concert-meter-count {',
    '  font-size: 12.5px;',
    '  font-weight: 800;',
    '  color: var(--pine-dark, #1f4c3b);',
    '  background: rgba(228, 177, 83, 0.28);',
    '  border: 1px solid rgba(185, 133, 41, 0.45);',
    '  border-radius: 999px;',
    '  padding: 1px 9px;',
    '  white-space: nowrap;',
    '}',
    '.xc-concert-win-strip {',
    '  display: grid;',
    '  grid-template-columns: repeat(12, 1fr);',
    '  gap: 4px;',
    '  align-items: center;',
    '}',
    '.xc-concert-win-cell {',
    '  height: 16px;',
    '  border-radius: 5px 5px 2px 2px;',
    '  background: var(--night-mid, #1a2c47);',
    '  border: 1.5px solid #355079;',
    '  position: relative;',
    '  transition: background 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;',
    '}',
    '.xc-concert-win-cell::after {',
    '  content: "";',
    '  position: absolute;',
    '  inset: 3px;',
    '  border-radius: 2px;',
    '  background: transparent;',
    '}',
    '.xc-concert-win-cell.is-half {',
    '  border-color: var(--brass, #e4b153);',
    '  background: linear-gradient(180deg, #253d61 45%, #d39c3e 100%);',
    '}',
    '.xc-concert-win-cell.is-lit {',
    '  background: linear-gradient(180deg, #fff1b8 0%, var(--brass, #e4b153) 100%);',
    '  border-color: var(--brass-dark, #b98529);',
    '  box-shadow: 0 0 8px rgba(228, 177, 83, 0.8);',
    '  transform: translateY(-1px);',
    '}',
    '.xc-concert-meter-sub {',
    '  font-size: 11px;',
    '  font-weight: 600;',
    '  color: var(--ink-soft, #6d6157);',
    '  text-align: right;',
    '}',
    '.xc-concert-stage {',
    '  position: relative;',
    '  flex: 1 1 auto;',
    '  min-height: 280px;',
    '  border-radius: 20px;',
    '  border: 2.5px solid rgba(228, 177, 83, 0.65);',
    '  background: linear-gradient(180deg, var(--night-deep, #101b2e) 0%, var(--night-mid, #1a2c47) 54%, var(--night-sky, #253d61) 100%);',
    '  box-shadow: 0 12px 30px rgba(7, 13, 25, 0.45), inset 0 0 40px rgba(16, 27, 46, 0.65);',
    '  overflow: hidden;',
    '  touch-action: none;',
    '  user-select: none;',
    '  -webkit-user-select: none;',
    '  cursor: pointer;',
    '}',
    '.xc-concert-horizon-glow {',
    '  position: absolute;',
    '  left: 5%;',
    '  right: 5%;',
    '  bottom: 18px;',
    '  height: 52%;',
    '  pointer-events: none;',
    '  z-index: 1;',
    '  background: radial-gradient(ellipse at 50% 95%, rgba(244, 194, 96, 0.42) 0%, rgba(228, 177, 83, 0.14) 48%, rgba(228, 177, 83, 0) 78%);',
    '  opacity: 0.12;',
    '  transition: opacity 0.45s ease;',
    '}',
    '.xc-concert-skyline {',
    '  position: absolute;',
    '  left: 0;',
    '  right: 0;',
    '  bottom: 24px;',
    '  z-index: 2;',
    '  pointer-events: none;',
    '  line-height: 0;',
    '  opacity: 0.96;',
    '}',
    '.xc-concert-skyline svg {',
    '  width: 100%;',
    '  height: auto;',
    '  display: block;',
    '  filter: drop-shadow(0 -4px 14px rgba(10, 17, 32, 0.5));',
    '}',
    '.xc-concert-canvas {',
    '  position: absolute;',
    '  inset: 0;',
    '  width: 100%;',
    '  height: 100%;',
    '  z-index: 3;',
    '  display: block;',
    '  touch-action: none;',
    '}',
    '.xc-concert-pip-rig {',
    '  position: absolute;',
    '  left: 0;',
    '  top: 0;',
    '  width: 104px;',
    '  height: 98px;',
    '  z-index: 4;',
    '  pointer-events: none;',
    '  will-change: transform;',
    '  transform-origin: 52px 74px;',
    '}',
    '.xc-concert-pip-char {',
    '  position: absolute;',
    '  left: 19px;',
    '  top: 2px;',
    '  width: 66px;',
    '  height: 66px;',
    '  z-index: 1;',
    '}',
    '.xc-concert-pip-char svg {',
    '  width: 100%;',
    '  height: 100%;',
    '  display: block;',
    '  filter: drop-shadow(0 3px 5px rgba(10, 18, 34, 0.38));',
    '}',
    '.xc-concert-pip-basket {',
    '  position: absolute;',
    '  left: 0;',
    '  bottom: 0;',
    '  width: 104px;',
    '  height: 54px;',
    '  z-index: 2;',
    '}',
    '.xc-concert-pip-basket svg {',
    '  width: 100%;',
    '  height: 100%;',
    '  display: block;',
    '}',
    '.xc-concert-snow-tip {',
    '  position: absolute;',
    '  left: 50%;',
    '  top: -22px;',
    '  transform: translateX(-50%);',
    '  background: var(--paper, #fbf4e4);',
    '  color: var(--berry-dark, #9c3330);',
    '  border: 1.5px solid var(--berry, #c84b47);',
    '  border-radius: 999px;',
    '  padding: 2px 8px;',
    '  font-size: 11px;',
    '  font-weight: 800;',
    '  white-space: nowrap;',
    '  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.25);',
    '  opacity: 0;',
    '  transition: opacity 0.16s ease;',
    '  z-index: 3;',
    '}',
    '.xc-concert-snow-tip.is-visible {',
    '  opacity: 1;',
    '}',
    '.xc-concert-kickoff {',
    '  position: absolute;',
    '  top: 12px;',
    '  left: 50%;',
    '  transform: translateX(-50%);',
    '  z-index: 5;',
    '  min-height: 44px;',
    '  padding: 8px 18px;',
    '  border-radius: 999px;',
    '  border: 2px solid var(--paper, #fbf4e4);',
    '  background: linear-gradient(180deg, var(--berry, #c84b47) 0%, var(--berry-dark, #9c3330) 100%);',
    '  color: var(--paper, #fbf4e4);',
    '  font-size: 14px;',
    '  font-weight: 800;',
    '  letter-spacing: 0.03em;',
    '  box-shadow: 0 6px 18px rgba(10, 18, 34, 0.42), 0 0 0 3px rgba(228, 177, 83, 0.35);',
    '  cursor: pointer;',
    '  transition: opacity 0.28s ease, transform 0.2s ease;',
    '}',
    '.xc-concert-kickoff:active {',
    '  transform: translateX(-50%) scale(0.95);',
    '}',
    '.xc-concert-kickoff.is-hidden {',
    '  opacity: 0;',
    '  pointer-events: none;',
    '  transform: translateX(-50%) translateY(-8px) scale(0.92);',
    '}',
    '.xc-concert-controls {',
    '  flex: 0 0 auto;',
    '  display: flex;',
    '  align-items: center;',
    '  gap: 10px;',
    '}',
    '.xc-concert-jam-btn {',
    '  flex: 0 0 auto;',
    '  min-width: 132px;',
    '  min-height: 50px;',
    '  padding: 8px 14px;',
    '  border-radius: 15px;',
    '  font-size: 13.5px;',
    '  font-weight: 800;',
    '  font-family: inherit;',
    '  cursor: pointer;',
    '  touch-action: manipulation;',
    '  display: inline-flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  gap: 6px;',
    '  transition: transform 0.12s ease, box-shadow 0.15s ease;',
    '}',
    '.xc-concert-jam-btn:active, .xc-concert-jam-btn.is-pressed {',
    '  transform: translateY(2px) scale(0.97);',
    '}',
    '.xc-concert-jam-btn.is-drum {',
    '  background: linear-gradient(180deg, var(--berry, #c84b47) 0%, var(--berry-dark, #9c3330) 100%);',
    '  color: var(--paper, #fbf4e4);',
    '  border: 2px solid var(--brass, #e4b153);',
    '  box-shadow: 0 4px 0 #6f211f, 0 6px 14px rgba(10, 18, 34, 0.3);',
    '}',
    '.xc-concert-jam-btn.is-bell {',
    '  background: linear-gradient(180deg, var(--pine, #2e6a54) 0%, var(--pine-dark, #1f4c3b) 100%);',
    '  color: var(--paper, #fbf4e4);',
    '  border: 2px solid var(--brass, #e4b153);',
    '  box-shadow: 0 4px 0 #143528, 0 6px 14px rgba(10, 18, 34, 0.3);',
    '}',
    '.xc-concert-track {',
    '  position: relative;',
    '  flex: 1 1 auto;',
    '  min-height: 50px;',
    '  border-radius: 999px;',
    '  background: linear-gradient(180deg, #172740 0%, #101b2e 100%);',
    '  border: 2px solid rgba(228, 177, 83, 0.65);',
    '  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.5), 0 4px 12px rgba(10, 18, 34, 0.25);',
    '  display: flex;',
    '  align-items: center;',
    '  justify-content: center;',
    '  padding: 0 18px;',
    '  overflow: hidden;',
    '  touch-action: none;',
    '  cursor: ew-resize;',
    '}',
    '.xc-concert-track-rail {',
    '  position: absolute;',
    '  left: 24px;',
    '  right: 24px;',
    '  top: 50%;',
    '  height: 3px;',
    '  margin-top: -1.5px;',
    '  border-radius: 3px;',
    '  background: repeating-linear-gradient(90deg, rgba(228, 177, 83, 0.42) 0 10px, transparent 10px 16px);',
    '  pointer-events: none;',
    '}',
    '.xc-concert-track-thumb {',
    '  position: absolute;',
    '  top: 50%;',
    '  left: 50%;',
    '  width: 38px;',
    '  height: 38px;',
    '  margin-top: -19px;',
    '  margin-left: -19px;',
    '  border-radius: 50%;',
    '  background: radial-gradient(circle at 35% 35%, #fff2c2 0%, var(--brass, #e4b153) 65%, var(--brass-dark, #b98529) 100%);',
    '  border: 2px solid var(--paper, #fbf4e4);',
    '  box-shadow: 0 2px 10px rgba(228, 177, 83, 0.7);',
    '  pointer-events: none;',
    '  opacity: 0.35;',
    '}',
    '.xc-concert-track-text {',
    '  position: relative;',
    '  z-index: 1;',
    '  font-size: 13px;',
    '  font-weight: 700;',
    '  color: var(--paper, #fbf4e4);',
    '  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.7);',
    '  text-align: center;',
    '  pointer-events: none;',
    '  white-space: nowrap;',
    '  overflow: hidden;',
    '  text-overflow: ellipsis;',
    '}',
    '@keyframes xc-concert-sam-bounce {',
    '  from { transform: translateY(0) rotate(-2deg); }',
    '  to { transform: translateY(-3px) rotate(2.5deg); }',
    '}',
    '@media (max-width: 820px) {',
    '  .xc-concert-hud {',
    '    gap: 8px;',
    '  }',
    '  .xc-concert-meter-card {',
    '    flex: 0 0 265px;',
    '  }',
    '  .xc-concert-speech {',
    '    white-space: normal;',
    '    display: -webkit-box;',
    '    -webkit-line-clamp: 2;',
    '    -webkit-box-orient: vertical;',
    '    font-size: 12.5px;',
    '  }',
    '  .xc-concert-jam-btn {',
    '    min-width: 114px;',
    '    padding: 8px 10px;',
    '    font-size: 12.5px;',
    '  }',
    '  .xc-concert-track-text {',
    '    font-size: 12px;',
    '  }',
    '}',
    '@media (max-width: 620px) {',
    '  .xc-concert-hud {',
    '    flex-direction: column;',
    '  }',
    '  .xc-concert-meter-card {',
    '    flex: 0 0 auto;',
    '    max-width: 100%;',
    '  }',
    '  .xc-concert-controls {',
    '    flex-wrap: wrap;',
    '  }',
    '  .xc-concert-track {',
    '    order: -1;',
    '    flex: 1 1 100%;',
    '  }',
    '  .xc-concert-jam-btn {',
    '    flex: 1 1 45%;',
    '  }',
    '}'
  ].join('\n');

  function ensureStyles(container) {
    if (typeof document === 'undefined') return;
    if (document.getElementById && document.getElementById(STYLE_ID)) return;
    var styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = CSS_TEXT;
    var target = document.head || document.documentElement || container;
    if (target && target.appendChild) {
      target.appendChild(styleEl);
    }
  }

  function makeEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function getXC() {
    return root.XC || XC;
  }

  function toggleClass(el, cls, force) {
    if (!el) return;
    if (el.classList && typeof el.classList.add === 'function' && typeof el.classList.remove === 'function') {
      if (force) el.classList.add(cls);
      else el.classList.remove(cls);
      return;
    }
    var cur = (' ' + (el.className || '') + ' ').replace(/\s+/g, ' ');
    var has = cur.indexOf(' ' + cls + ' ') !== -1;
    if (force && !has) {
      el.className = (cur + cls).trim();
    } else if (!force && has) {
      el.className = cur.replace(' ' + cls + ' ', ' ').trim();
    }
  }

  function ctxEllipse(c, x, y, rx, ry, rot) {
    if (typeof c.ellipse === 'function') {
      c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    } else if (typeof c.arc === 'function') {
      c.arc(x, y, (rx + ry) * 0.5, 0, Math.PI * 2);
    }
  }

  function ctxQuadTo(c, cx, cy, x, y) {
    if (typeof c.quadraticCurveTo === 'function') c.quadraticCurveTo(cx, cy, x, y);
    else if (typeof c.lineTo === 'function') c.lineTo(x, y);
  }

  function basketSvgMarkup() {
    return [
      '<svg viewBox="0 0 104 54" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">',
      '  <path d="M10 46 C4 46, 3 40, 8 38 L18 42 L86 42 L96 38 C101 40, 100 46, 94 46 Z" fill="none" stroke="#e4b153" stroke-width="3" stroke-linecap="round"/>',
      '  <line x1="28" y1="38" x2="24" y2="46" stroke="#b98529" stroke-width="2.5" stroke-linecap="round"/>',
      '  <line x1="76" y1="38" x2="80" y2="46" stroke="#b98529" stroke-width="2.5" stroke-linecap="round"/>',
      '  <path d="M16 14 L88 14 L80 38 C79 41, 75 42, 71 42 L33 42 C29 42, 25 41, 24 38 Z" fill="#c98e46" stroke="#7a4f1d" stroke-width="2"/>',
      '  <path d="M20 22 L84 22 M22 30 L82 30 M32 14 L35 41 M46 14 L47 42 M58 14 L57 42 M72 14 L69 41" stroke="#9b6628" stroke-width="1.5" opacity="0.72"/>',
      '  <rect x="13" y="10" width="78" height="7" rx="3.5" fill="#c84b47" stroke="#fbf4e4" stroke-width="1.4"/>',
      '  <circle cx="22" cy="13.5" r="2" fill="#e4b153"/>',
      '  <circle cx="52" cy="13.5" r="2.4" fill="#ffe79e"/>',
      '  <circle cx="82" cy="13.5" r="2" fill="#e4b153"/>',
      '  <circle cx="91" cy="17" r="4.5" fill="#ffe89e" stroke="#b98529" stroke-width="1.2"/>',
      '</svg>'
    ].join('');
  }

  function fallbackCharacterSvg(name, pose) {
    if (name === 'sam') {
      return [
        '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">',
        '  <circle cx="40" cy="38" r="22" fill="#d9964e" stroke="#272220" stroke-width="2"/>',
        '  <ellipse cx="40" cy="43" rx="14" ry="11" fill="#fbf4e4"/>',
        '  <circle cx="33" cy="35" r="2.4" fill="#272220"/>',
        '  <circle cx="47" cy="35" r="2.4" fill="#272220"/>',
        '  <ellipse cx="40" cy="40" rx="3" ry="2.2" fill="#272220"/>',
        '  <rect x="24" y="53" width="32" height="8" rx="4" fill="#c84b47"/>',
        pose === 'drumming'
          ? '  <line x1="12" y1="46" x2="32" y2="58" stroke="#e4b153" stroke-width="3" stroke-linecap="round"/><line x1="68" y1="44" x2="48" y2="58" stroke="#e4b153" stroke-width="3" stroke-linecap="round"/>'
          : '',
        '</svg>'
      ].join('');
    }
    return [
      '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">',
      '  <ellipse cx="40" cy="45" rx="20" ry="23" fill="#1a2c47" stroke="#272220" stroke-width="2"/>',
      '  <ellipse cx="40" cy="49" rx="13" ry="16" fill="#fbf4e4"/>',
      '  <circle cx="34" cy="35" r="2.3" fill="#272220"/>',
      '  <circle cx="46" cy="35" r="2.3" fill="#272220"/>',
      '  <polygon points="40,38 35,43 45,43" fill="#e4b153"/>',
      '  <rect x="26" y="45" width="28" height="6" rx="3" fill="#c84b47"/>',
      pose === 'snowhat'
        ? '  <circle cx="40" cy="20" r="13" fill="#eef6fc" stroke="#dcebf7" stroke-width="2"/><circle cx="30" cy="23" r="8" fill="#eef6fc"/><circle cx="50" cy="23" r="8" fill="#eef6fc"/>'
        : '',
      '</svg>'
    ].join('');
  }

  function fallbackSkylineSvg(litCount) {
    var parts = ['<svg viewBox="0 0 900 220" xmlns="http://www.w3.org/2000/svg">'];
    for (var h = 0; h < 6; h++) {
      var hx = 30 + h * 142;
      var hw = 128;
      var hy = 68 + (h % 2) * 16;
      parts.push('<rect x="' + hx + '" y="' + hy + '" width="' + hw + '" height="' + (210 - hy) + '" rx="4" fill="#17263d" stroke="#2b4368" stroke-width="2"/>');
      for (var w = 0; w < 2; w++) {
        var idx = h * 2 + w;
        var lit = idx < litCount;
        var wx = hx + 24 + w * 54;
        var wy = hy + 34;
        parts.push('<rect x="' + wx + '" y="' + wy + '" width="26" height="36" rx="12" fill="' + (lit ? '#f6cb6d' : '#223757') + '"/>');
      }
    }
    parts.push('</svg>');
    return parts.join('');
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function getCharacterSvg(name, pose) {
    var api = getXC();
    if (api.art && typeof api.art.character === 'function') {
      try {
        var out = api.art.character(name, pose);
        if (typeof out === 'string' && out.length > 0) return out;
      } catch (_e) {}
    }
    return fallbackCharacterSvg(name, pose);
  }

  function getSkylineSvg(litCount) {
    var api = getXC();
    if (api.art && typeof api.art.londonSkyline === 'function') {
      try {
        var out = api.art.londonSkyline(litCount);
        if (typeof out === 'string' && out.length > 0) return out;
      } catch (_e) {}
    }
    return fallbackSkylineSvg(litCount);
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    if (typeof ctx.arcTo === 'function') {
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
    } else {
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
    }
    ctx.closePath();
  }

  function safeRadialFill(ctx, x, y, r0, r1, stops, fallback) {
    if (typeof ctx.createRadialGradient === 'function') {
      var g = ctx.createRadialGradient(x, y, r0, x, y, r1);
      if (g && typeof g.addColorStop === 'function') {
        for (var i = 0; i < stops.length; i++) {
          g.addColorStop(stops[i][0], stops[i][1]);
        }
        return g;
      }
    }
    return fallback;
  }

  function safeLinearFill(ctx, x0, y0, x1, y1, stops, fallback) {
    if (typeof ctx.createLinearGradient === 'function') {
      var g = ctx.createLinearGradient(x0, y0, x1, y1);
      if (g && typeof g.addColorStop === 'function') {
        for (var i = 0; i < stops.length; i++) {
          g.addColorStop(stops[i][0], stops[i][1]);
        }
        return g;
      }
    }
    return fallback;
  }

  function drawStarShape(ctx, cx, cy, spikes, outerR, innerR, rot) {
    ctx.beginPath();
    for (var i = 0; i < spikes * 2; i++) {
      var rad = i % 2 === 0 ? outerR : innerR;
      var ang = rot + (i * Math.PI) / spikes;
      var px = cx + Math.cos(ang) * rad;
      var py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  XC.scenes.concert = function (container) {
    if (!container) return function () {};
    ensureStyles(container);
    container.innerHTML = '';

    var disposed = false;
    var rafId = 0;
    var timers = [];
    var listeners = [];
    var resizeObserver = null;

    function scheduleTimeout(fn, ms) {
      var id = setTimeout(function () {
        var idx = timers.indexOf(id);
        if (idx !== -1) timers.splice(idx, 1);
        if (!disposed) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function bind(target, eventName, handler, options) {
      if (!target || typeof target.addEventListener !== 'function') return;
      target.addEventListener(eventName, handler, options);
      listeners.push({ target: target, eventName: eventName, handler: handler, options: options });
    }

    // Audio orchestration
    var bgmStartedPlaying = false;
    var audioGestureHandled = false;

    function requestAllIWantBgm() {
      var api = getXC();
      if (!api.audio || typeof api.audio.playTrack !== 'function') return;
      try {
        var res = api.audio.playTrack('all_i_want', 600);
        if (res && typeof res.catch === 'function') res.catch(function () {});
        if (typeof api.audio.isPlaying === 'function' && api.audio.isPlaying()) {
          bgmStartedPlaying = true;
        }
      } catch (_e) {}
    }

    function ensureAudioOnGesture(forceSwitch) {
      var api = getXC();
      if (!api.audio) return;
      if (!audioGestureHandled) {
        audioGestureHandled = true;
        if (typeof api.audio.unlock === 'function') {
          try {
            var p = api.audio.unlock();
            if (p && typeof p.then === 'function') {
              p.then(function () {
                if (!disposed && (!bgmStartedPlaying || forceSwitch)) {
                  requestAllIWantBgm();
                  bgmStartedPlaying = true;
                }
              }).catch(function () {});
            }
          } catch (_e) {}
        }
      }
      var curTrack = api.state && api.state.currentTrack;
      if (!bgmStartedPlaying || forceSwitch || (curTrack && curTrack !== 'all_i_want')) {
        requestAllIWantBgm();
        bgmStartedPlaying = true;
      }
    }

    function playSfx(name, param) {
      var api = getXC();
      if (api.audio && typeof api.audio.sfx === 'function') {
        try {
          api.audio.sfx(name, param);
        } catch (_e) {}
      }
    }

    // Build DOM structure
    var rootEl = makeEl('div', 'xc-concert-root');

    // Header HUD strip
    var hudEl = makeEl('div', 'xc-concert-hud');

    var samCardEl = makeEl('div', 'xc-concert-sam-card');
    var samAvatarEl = makeEl('div', 'xc-concert-sam-avatar');
    var samCopyEl = makeEl('div', 'xc-concert-sam-copy');
    var titleRowEl = makeEl('div', 'xc-concert-title-row');
    var badgeEl = makeEl('span', 'xc-concert-badge', '山姆的星空屋顶音乐会');
    var songTagEl = makeEl('span', 'xc-concert-song-tag', '♪ All I Want for Christmas Is You');
    titleRowEl.appendChild(badgeEl);
    titleRowEl.appendChild(songTagEl);
    var speechEl = makeEl('div', 'xc-concert-speech', '接住星光音符，把整条伦敦小街的窗户都点亮吧！');
    samCopyEl.appendChild(titleRowEl);
    samCopyEl.appendChild(speechEl);
    samCardEl.appendChild(samAvatarEl);
    samCardEl.appendChild(samCopyEl);

    var meterCardEl = makeEl('div', 'xc-concert-meter-card');
    var meterTopEl = makeEl('div', 'xc-concert-meter-top');
    var meterLabelEl = makeEl('span', 'xc-concert-meter-label', '点亮伦敦街景进度');
    var meterCountEl = makeEl('span', 'xc-concert-meter-count', '已点亮 0 / 12 扇暖光窗');
    meterTopEl.appendChild(meterLabelEl);
    meterTopEl.appendChild(meterCountEl);

    var winStripEl = makeEl('div', 'xc-concert-win-strip');
    var winCells = [];
    for (var wi = 0; wi < TOTAL_WINDOWS; wi++) {
      var cell = makeEl('span', 'xc-concert-win-cell');
      winCells.push(cell);
      winStripEl.appendChild(cell);
    }
    var meterSubEl = makeEl('div', 'xc-concert-meter-sub', '每接 2 颗音符点亮 1 扇窗 · 章鱼徽章点亮 2 扇！');
    meterCardEl.appendChild(meterTopEl);
    meterCardEl.appendChild(winStripEl);
    meterCardEl.appendChild(meterSubEl);

    hudEl.appendChild(samCardEl);
    hudEl.appendChild(meterCardEl);

    // Interactive Rooftop Sky Stage
    var stageEl = makeEl('div', 'xc-concert-stage');
    var horizonGlowEl = makeEl('div', 'xc-concert-horizon-glow');
    var skylineEl = makeEl('div', 'xc-concert-skyline');
    var canvasEl = makeEl('canvas', 'xc-concert-canvas');

    var pipRigEl = makeEl('div', 'xc-concert-pip-rig');
    var snowTipEl = makeEl('div', 'xc-concert-snow-tip', '抖一抖雪帽！');
    var pipCharEl = makeEl('div', 'xc-concert-pip-char');
    var pipBasketEl = makeEl('div', 'xc-concert-pip-basket');
    pipBasketEl.innerHTML = basketSvgMarkup();
    pipRigEl.appendChild(snowTipEl);
    pipRigEl.appendChild(pipCharEl);
    pipRigEl.appendChild(pipBasketEl);

    var kickoffBtn = makeEl('button', 'xc-concert-kickoff', '🥁 开场打鼓！');
    kickoffBtn.type = 'button';

    stageEl.appendChild(horizonGlowEl);
    stageEl.appendChild(skylineEl);
    stageEl.appendChild(canvasEl);
    stageEl.appendChild(pipRigEl);
    stageEl.appendChild(kickoffBtn);

    // Bottom Touch Track & Tactile Jam Buttons
    var controlsEl = makeEl('div', 'xc-concert-controls');
    var drumBtn = makeEl('button', 'xc-concert-jam-btn is-drum', '🥁 帮山姆敲鼓');
    drumBtn.type = 'button';

    var trackEl = makeEl('div', 'xc-concert-track');
    var trackRailEl = makeEl('div', 'xc-concert-track-rail');
    var trackThumbEl = makeEl('div', 'xc-concert-track-thumb');
    var trackTextEl = makeEl('div', 'xc-concert-track-text', '👈 左右滑动小企鹅接音符（也可以直接点天上的音符！） 👉');
    trackEl.appendChild(trackRailEl);
    trackEl.appendChild(trackThumbEl);
    trackEl.appendChild(trackTextEl);

    var bellBtn = makeEl('button', 'xc-concert-jam-btn is-bell', '🔔 摇圣诞铃');
    bellBtn.type = 'button';

    controlsEl.appendChild(drumBtn);
    controlsEl.appendChild(trackEl);
    controlsEl.appendChild(bellBtn);

    rootEl.appendChild(hudEl);
    rootEl.appendChild(stageEl);
    rootEl.appendChild(controlsEl);
    container.appendChild(rootEl);

    // Game state
    var stageW = 920;
    var stageH = 480;
    var dpr = 1;
    var ctx = canvasEl.getContext ? canvasEl.getContext('2d') : null;

    var notePoints = 0;
    var litWindows = 0;
    var climaxTriggered = false;
    var kickoffHidden = false;

    var samPose = '';
    var samDrumTimer = 0;
    var pipPose = '';

    var melodyCursor = 0;
    var musicalCatchStreak = 0;
    var elapsedSec = 0;
    var spawnTimer = 0.35;
    var lastSpawnX = 460;
    var octopusSpawnedCount = 0;
    var totalSpawns = 0;

    var pip = {
      x: 460,
      y: 424,
      targetX: 460,
      vx: 0,
      tilt: 0,
      bounceTimer: 0,
      swoopTimer: 0,
      snowTimer: 0,
      snowShakeDist: 0,
      lastPointerX: null
    };

    var items = [];
    var particles = [];
    var shockwaves = [];
    var swoopBeams = [];
    var floatingTexts = [];
    var bgStars = [];
    var snowMotes = [];

    function setSamPose(nextPose) {
      if (samPose === nextPose) return;
      samPose = nextPose;
      samAvatarEl.innerHTML = getCharacterSvg('sam', nextPose);
      toggleClass(samAvatarEl, 'is-drumming', nextPose === 'drumming');
      toggleClass(samAvatarEl, 'is-happy', nextPose === 'happy');
    }

    function setPipPose(nextPose) {
      if (pipPose === nextPose) return;
      pipPose = nextPose;
      pipCharEl.innerHTML = getCharacterSvg('pip', nextPose);
      toggleClass(snowTipEl, 'is-visible', nextPose === 'snowhat');
    }

    function setSpeech(msg) {
      speechEl.textContent = msg;
    }

    function renderSkyline(count) {
      skylineEl.innerHTML = getSkylineSvg(count);
      var ratio = count / TOTAL_WINDOWS;
      horizonGlowEl.style.opacity = (0.12 + ratio * 0.85).toFixed(2);
    }

    function updateProgressUI() {
      meterCountEl.textContent = '已点亮 ' + litWindows + ' / ' + TOTAL_WINDOWS + ' 扇暖光窗';
      var hasHalf = notePoints % POINTS_PER_WINDOW === 1 && litWindows < TOTAL_WINDOWS;
      for (var i = 0; i < TOTAL_WINDOWS; i++) {
        toggleClass(winCells[i], 'is-lit', i < litWindows);
        toggleClass(winCells[i], 'is-half', hasHalf && i === litWindows);
      }
      if (litWindows >= TOTAL_WINDOWS) {
        meterSubEl.textContent = '✨ 伦敦星光小街 12 扇暖光窗全部点亮啦！';
      } else if (hasHalf) {
        meterSubEl.textContent = '♪ 再接 1 颗星光音符就能点亮第 ' + (litWindows + 1) + ' 扇窗！';
      } else {
        meterSubEl.textContent = '每接 2 颗音符点亮 1 扇窗 · 章鱼徽章一次点亮 2 扇！';
      }
    }

    function hideKickoffPill() {
      if (kickoffHidden) return;
      kickoffHidden = true;
      toggleClass(kickoffBtn, 'is-hidden', true);
    }

    function seedBackdrop() {
      bgStars = [];
      for (var i = 0; i < 34; i++) {
        bgStars.push({
          nx: ((i * 73 + 19) % 97) / 97,
          ny: ((i * 41 + 11) % 68) / 100 + 0.04,
          size: 1.4 + (i % 3) * 0.9,
          phase: i * 0.77,
          gold: i % 3 === 0
        });
      }
      snowMotes = [];
      for (var s = 0; s < 24; s++) {
        snowMotes.push({
          x: ((s * 59) % 100) / 100,
          y: ((s * 37) % 100) / 100,
          r: 1.2 + (s % 3) * 0.75,
          vy: 14 + (s % 4) * 5,
          phase: s * 0.9
        });
      }
    }

    function measureAndResize() {
      var rect = stageEl.getBoundingClientRect ? stageEl.getBoundingClientRect() : null;
      var nextW = rect && rect.width > 40 ? Math.round(rect.width) : 920;
      var nextH = rect && rect.height > 40 ? Math.round(rect.height) : 480;
      var prevW = stageW || nextW;

      stageW = nextW;
      stageH = nextH;
      dpr = Math.min(2, Math.max(1, (root && root.devicePixelRatio) || 1));

      canvasEl.width = Math.round(stageW * dpr);
      canvasEl.height = Math.round(stageH * dpr);

      var ratioX = prevW > 0 ? stageW / prevW : 1;
      var minX = 54;
      var maxX = Math.max(100, stageW - 54);
      pip.x = clamp(pip.x * ratioX, minX, maxX);
      pip.targetX = clamp(pip.targetX * ratioX, minX, maxX);
      pip.y = stageH - 52;
      syncPipDom(0);
    }

    function syncPipDom(nowSec) {
      var bounceY = pip.bounceTimer > 0 ? -Math.sin((pip.bounceTimer / 0.24) * Math.PI) * 9 : 0;
      var snowWobble = pip.snowTimer > 0 ? Math.sin(nowSec * 18) * 5.5 : 0;
      var tx = pip.x - 52;
      var ty = pip.y - 54 + bounceY;
      var rot = pip.tilt + snowWobble;
      pipRigEl.style.transform =
        'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';

      var minX = 54;
      var maxX = Math.max(minX + 1, stageW - 54);
      var norm = clamp((pip.x - minX) / (maxX - minX), 0, 1);
      trackThumbEl.style.left = (7 + norm * 86).toFixed(2) + '%';
    }

    function addFloatingText(x, y, text, color) {
      floatingTexts.push({
        x: clamp(x, 110, Math.max(120, stageW - 110)),
        y: clamp(y, 46, Math.max(60, stageH - 72)),
        text: text,
        color: color || '#ffe89c',
        age: 0,
        life: 1.55
      });
    }

    function spawnBurstParticles(x, y, palette, count, speedScale) {
      var n = count || 16;
      var sp = speedScale || 1;
      for (var i = 0; i < n; i++) {
        var ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.35;
        var vel = (55 + Math.random() * 115) * sp;
        particles.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * vel,
          vy: Math.sin(ang) * vel - 28 * sp,
          gravity: 135,
          size: 3 + Math.random() * 3.8,
          color: palette[i % palette.length],
          star: i % 2 === 0,
          age: 0,
          life: 0.62 + Math.random() * 0.42
        });
      }
    }

    function launchFirework(x, y) {
      var palette = ['#fff2bf', '#e4b153', '#e58f8a', '#c84b47', '#fbf4e4', '#ffd36b'];
      spawnBurstParticles(x, y, palette, 32, 1.55);
      shockwaves.push({
        x: x,
        y: y,
        r: 8,
        maxR: 135,
        color: '#ffe596',
        age: 0,
        life: 0.78
      });
    }

    function chooseNextItemKind() {
      totalSpawns++;
      // Guarantee at least one iconic Love Actually Blue Octopus cameo mid-concert
      if (!climaxTriggered && octopusSpawnedCount === 0 && (totalSpawns === 9 || elapsedSec > 13)) {
        octopusSpawnedCount++;
        return 'octopus';
      }
      var r = Math.random();
      if (!climaxTriggered && r < 0.13 && totalSpawns > 2) {
        return 'snowpuff';
      }
      if (!climaxTriggered && r < 0.22 && totalSpawns > 3) {
        octopusSpawnedCount++;
        return 'octopus';
      }
      if (r < 0.50) return 'note';
      if (r < 0.74) return 'star';
      if (r < 0.87) return 'bellItem';
      return 'drumstick';
    }

    function spawnFallingItem(presetKind, presetYRatio) {
      if (climaxTriggered) return;
      var kind = presetKind || chooseNextItemKind();
      var margin = 62;
      var span = Math.max(80, stageW - margin * 2);
      var bx = margin + Math.random() * span;
      if (Math.abs(bx - lastSpawnX) < span * 0.22) {
        bx = margin + ((bx - margin + span * 0.47) % span);
      }
      lastSpawnX = bx;

      var catchDist = Math.max(240, stageH - 40);
      var travelSec =
        kind === 'octopus'
          ? 3.7 + Math.random() * 0.5
          : kind === 'snowpuff'
            ? 4.2 + Math.random() * 0.6
            : 3.45 + Math.random() * 0.85;

      var radius = kind === 'octopus' ? 27 : kind === 'snowpuff' ? 26 : 23;
      var startY = typeof presetYRatio === 'number' ? stageH * presetYRatio : -28;

      items.push({
        id: totalSpawns + '_' + Math.floor(Math.random() * 9999),
        kind: kind,
        baseX: bx,
        x: bx,
        y: startY,
        vy: catchDist / travelSec,
        radius: radius,
        swayAmp: kind === 'snowpuff' ? 26 : 16 + Math.random() * 12,
        swayFreq: 1.5 + Math.random() * 0.9,
        swayPhase: Math.random() * Math.PI * 2,
        age: Math.random() * 1.2,
        scaleIdx: PENTATONIC_PHRASE[melodyCursor++ % PENTATONIC_PHRASE.length]
      });
    }

    function shakeOffSnow() {
      if (pip.snowTimer <= 0) return;
      pip.snowTimer = 0;
      pip.snowShakeDist = 0;
      if (!climaxTriggered) {
        setPipPose('idle');
        setSpeech('抖掉奶油雪帽啦！小企鹅邮差继续接星光音符～');
      }
      spawnBurstParticles(pip.x, pip.y - 36, ['#fbf4e4', '#dcebf7', '#ffffff', '#bfd8ee'], 18, 0.95);
      addFloatingText(pip.x, pip.y - 68, '❄️ 抖抖雪继续出发！', '#dcebf7');
    }

    function triggerClimax() {
      if (climaxTriggered) return;
      climaxTriggered = true;
      notePoints = MAX_POINTS;
      litWindows = TOTAL_WINDOWS;
      pip.snowTimer = 0;

      // Convert any remaining snowpuffs on screen into harmless golden sparkles
      for (var i = items.length - 1; i >= 0; i--) {
        if (items[i].kind === 'snowpuff') {
          spawnBurstParticles(items[i].x, items[i].y, ['#ffe596', '#fbf4e4', '#e4b153'], 10, 0.8);
          items.splice(i, 1);
        }
      }

      hideKickoffPill();
      renderSkyline(TOTAL_WINDOWS);
      updateProgressUI();
      setSamPose('happy');
      setPipPose('happy');
      setSpeech('太棒啦！整条伦敦小街都亮起温暖的圣诞灯光啦！');

      playSfx('cheer');
      addFloatingText(stageW * 0.5, stageH * 0.34, '✨ 伦敦小街 12 扇暖光窗全部点亮！ ✨', '#fff0b3');

      // Launch 5 warm golden rooftop firework bursts across the sky
      launchFirework(stageW * 0.22, stageH * 0.30);
      launchFirework(stageW * 0.78, stageH * 0.28);

      scheduleTimeout(function () {
        playSfx('sparkle');
        launchFirework(stageW * 0.36, stageH * 0.22);
        launchFirework(stageW * 0.64, stageH * 0.23);
      }, 280);

      scheduleTimeout(function () {
        launchFirework(stageW * 0.50, stageH * 0.18);
      }, 560);

      scheduleTimeout(function () {
        var api = getXC();
        if (!disposed && api && typeof api.awardStamp === 'function') {
          api.awardStamp('concert');
        }
      }, 1400);
    }

    function advancePoints(deltaPoints, fxX, fxY) {
      if (climaxTriggered) return;
      var prevWindows = litWindows;
      notePoints = Math.min(MAX_POINTS, notePoints + deltaPoints);
      litWindows = Math.min(TOTAL_WINDOWS, Math.floor(notePoints / POINTS_PER_WINDOW));

      if (litWindows !== prevWindows) {
        renderSkyline(litWindows);
        if (litWindows < TOTAL_WINDOWS && deltaPoints < 4) {
          addFloatingText(fxX, fxY - 22, '✨ 点亮第 ' + litWindows + ' 扇暖光窗！', '#ffe699');
        }
      }
      updateProgressUI();

      if (litWindows >= TOTAL_WINDOWS) {
        triggerClimax();
      }
    }

    function collectItem(item, viaMode) {
      if (climaxTriggered && item.kind === 'snowpuff') return;

      if (viaMode === 'tap') {
        var minX = 54;
        var maxX = Math.max(100, stageW - 54);
        pip.targetX = clamp(item.x, minX, maxX);
        pip.swoopTimer = 0.3;
        swoopBeams.push({
          x0: item.x,
          y0: item.y,
          x1: pip.x,
          y1: pip.y - 18,
          age: 0,
          life: 0.28
        });
      }

      if (item.kind === 'snowpuff') {
        // NEVER subtracts lit windows!
        musicalCatchStreak = 0;
        playSfx('snowPoof');
        pip.snowTimer = 1.5;
        pip.snowShakeDist = 0;
        if (!climaxTriggered) {
          setPipPose('snowhat');
        }
        setSpeech('噗！变成奶油雪顶企鹅啦～抖抖雪继续！');
        spawnBurstParticles(item.x, item.y, ['#ffffff', '#dcebf7', '#fbf4e4'], 18, 0.9);
        addFloatingText(item.x, item.y - 12, '噗！变成奶油雪顶企鹅啦～抖抖雪继续！', '#eef6fc');
        return;
      }

      hideKickoffPill();
      pip.bounceTimer = 0.24;
      musicalCatchStreak++;

      if (item.kind === 'octopus') {
        playSfx('horn');
        samDrumTimer = 1.6;
        if (!climaxTriggered) setSamPose('drumming');
        setSpeech('章鱼小演员惊喜助阵！一下子点亮两扇暖光窗！');
        spawnBurstParticles(item.x, item.y, ['#7ec4e8', '#ffe596', '#e4b153', '#fbf4e4'], 26, 1.25);
        shockwaves.push({
          x: item.x,
          y: item.y,
          r: 10,
          maxR: 96,
          color: '#7ec4e8',
          age: 0,
          life: 0.55
        });
        addFloatingText(item.x, item.y - 14, '章鱼小演员加分！点亮两扇窗！', '#9ee0ff');
        advancePoints(4, item.x, item.y);
        return;
      }

      if (item.kind === 'bellItem' || item.kind === 'drumstick') {
        playSfx('drum');
        samDrumTimer = 1.6;
        if (!climaxTriggered) setSamPose('drumming');
        setSpeech('咚咚锵！山姆鼓点加花 · 连击 x2 星光绽放！');
        spawnBurstParticles(item.x, item.y, ['#e4b153', '#c84b47', '#ffe89c', '#fbf4e4'], 22, 1.15);
        shockwaves.push({
          x: item.x,
          y: item.y,
          r: 8,
          maxR: 78,
          color: '#e4b153',
          age: 0,
          life: 0.45
        });
        addFloatingText(item.x, item.y - 10, '🥁 鼓点连击 x2！', '#ffd97d');
        advancePoints(1, item.x, item.y);
        return;
      }

      // Golden eighth notes & treble stars
      var deg = PENTATONIC_PHRASE[melodyCursor++ % PENTATONIC_PHRASE.length];
      playSfx('bell', deg);
      spawnBurstParticles(item.x, item.y, ['#ffe89e', '#e4b153', '#fbf4e4', '#e58f8a'], 15, 0.95);
      if (!climaxTriggered && litWindows < TOTAL_WINDOWS && musicalCatchStreak % 3 === 0) {
        setSpeech('好听的星光旋律！继续点亮下一扇伦敦小窗吧～');
      }
      advancePoints(1, item.x, item.y);
    }

    function triggerJamAction(mode) {
      ensureAudioOnGesture(false);
      hideKickoffPill();

      if (mode === 'drum') {
        playSfx('drum');
        samDrumTimer = 1.5;
        if (!climaxTriggered) setSamPose('drumming');
        setSpeech('咚咚咚！山姆收到你的鼓点应援啦！');
        shockwaves.push({
          x: pip.x,
          y: pip.y - 24,
          r: 14,
          maxR: Math.max(220, stageW * 0.36),
          color: '#e4b153',
          age: 0,
          life: 0.65
        });
        spawnBurstParticles(pip.x, pip.y - 28, ['#e4b153', '#c84b47', '#ffe79e'], 16, 1.1);
        if (pip.snowTimer > 0) {
          shakeOffSnow();
        }
      } else {
        var scaleIdx = PENTATONIC_PHRASE[melodyCursor++ % PENTATONIC_PHRASE.length];
        playSfx('bell', scaleIdx);
        samDrumTimer = Math.max(samDrumTimer, 0.9);
        if (!climaxTriggered) setSamPose('drumming');
        setSpeech('叮叮当！清脆的圣诞铃声飘满伦敦夜空啦！');
        shockwaves.push({
          x: stageW * 0.5,
          y: stageH * 0.42,
          r: 16,
          maxR: Math.max(240, stageW * 0.42),
          color: '#dcebf7',
          age: 0,
          life: 0.7
        });
        spawnBurstParticles(stageW * 0.5, stageH * 0.38, ['#fbf4e4', '#ffe79e', '#dcebf7'], 16, 1.05);
      }
    }

    // Pointer interaction handlers (Stage + Track Bar + Buttons)
    var stageDragging = false;
    var activeStagePointerId = null;

    function getStageLocalPoint(e) {
      var rect = stageEl.getBoundingClientRect ? stageEl.getBoundingClientRect() : { left: 0, top: 0, width: stageW, height: stageH };
      var clientX = typeof e.clientX === 'number' ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : rect.left + stageW * 0.5);
      var clientY = typeof e.clientY === 'number' ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : rect.top + stageH * 0.5);
      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    }

    function updatePipTargetFromX(lx) {
      var minX = 54;
      var maxX = Math.max(100, stageW - 54);
      var clamped = clamp(lx, minX, maxX);
      if (pip.snowTimer > 0 && pip.lastPointerX !== null) {
        pip.snowShakeDist += Math.abs(clamped - pip.lastPointerX);
        if (pip.snowShakeDist >= 115) {
          shakeOffSnow();
        }
      }
      pip.lastPointerX = clamped;
      pip.targetX = clamped;
    }

    bind(kickoffBtn, 'click', function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      ensureAudioOnGesture(true);
      hideKickoffPill();
      triggerJamAction('drum');
    });

    bind(drumBtn, 'pointerdown', function (e) {
      if (e && e.preventDefault) e.preventDefault();
      triggerJamAction('drum');
    });

    bind(bellBtn, 'pointerdown', function (e) {
      if (e && e.preventDefault) e.preventDefault();
      triggerJamAction('bell');
    });

    bind(stageEl, 'pointerdown', function (e) {
      if (e && e.target === kickoffBtn) return;
      ensureAudioOnGesture(false);

      var pt = getStageLocalPoint(e);

      // 1. Check if tapping Pip to shake off snowhat immediately
      if (pip.snowTimer > 0 && Math.abs(pt.x - pip.x) <= 68 && Math.abs(pt.y - (pip.y - 14)) <= 72) {
        shakeOffSnow();
        return;
      }

      // 2. Check if tapping directly on any falling musical star/bell/octopus
      var tappedIdx = -1;
      var bestDist = Infinity;
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i];
        if (it.kind === 'snowpuff') continue;
        var hitR = Math.max(46, it.radius * 1.8);
        var dx = pt.x - it.x;
        var dy = pt.y - it.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= hitR && dist < bestDist) {
          bestDist = dist;
          tappedIdx = i;
        }
      }

      if (tappedIdx !== -1) {
        var picked = items.splice(tappedIdx, 1)[0];
        collectItem(picked, 'tap');
      } else {
        updatePipTargetFromX(pt.x);
      }

      stageDragging = true;
      activeStagePointerId = e.pointerId;
      pip.lastPointerX = pt.x;
      if (stageEl.setPointerCapture && e.pointerId !== undefined) {
        try {
          stageEl.setPointerCapture(e.pointerId);
        } catch (_e) {}
      }
    });

    bind(stageEl, 'pointermove', function (e) {
      if (!stageDragging) return;
      if (activeStagePointerId !== null && e.pointerId !== undefined && e.pointerId !== activeStagePointerId) return;
      var pt = getStageLocalPoint(e);
      updatePipTargetFromX(pt.x);
    });

    function endStageDrag(e) {
      if (activeStagePointerId !== null && e && e.pointerId !== undefined && e.pointerId !== activeStagePointerId) return;
      stageDragging = false;
      activeStagePointerId = null;
      pip.lastPointerX = null;
    }

    bind(stageEl, 'pointerup', endStageDrag);
    bind(stageEl, 'pointercancel', endStageDrag);

    // Bottom Touch Track Bar pointer handlers
    var trackDragging = false;
    var activeTrackPointerId = null;

    function applyTrackPointer(e) {
      var rect = trackEl.getBoundingClientRect ? trackEl.getBoundingClientRect() : { left: 0, width: stageW };
      var w = rect.width > 20 ? rect.width : stageW;
      var clientX = typeof e.clientX === 'number' ? e.clientX : rect.left + w * 0.5;
      var norm = clamp((clientX - rect.left) / w, 0, 1);
      var minX = 54;
      var maxX = Math.max(100, stageW - 54);
      updatePipTargetFromX(minX + norm * (maxX - minX));
    }

    bind(trackEl, 'pointerdown', function (e) {
      if (e && e.preventDefault) e.preventDefault();
      ensureAudioOnGesture(false);
      hideKickoffPill();
      trackDragging = true;
      activeTrackPointerId = e.pointerId;
      applyTrackPointer(e);
      if (trackEl.setPointerCapture && e.pointerId !== undefined) {
        try {
          trackEl.setPointerCapture(e.pointerId);
        } catch (_e) {}
      }
    });

    bind(trackEl, 'pointermove', function (e) {
      if (!trackDragging) return;
      if (activeTrackPointerId !== null && e.pointerId !== undefined && e.pointerId !== activeTrackPointerId) return;
      applyTrackPointer(e);
    });

    function endTrackDrag(e) {
      if (activeTrackPointerId !== null && e && e.pointerId !== undefined && e.pointerId !== activeTrackPointerId) return;
      trackDragging = false;
      activeTrackPointerId = null;
      pip.lastPointerX = null;
    }

    bind(trackEl, 'pointerup', endTrackDrag);
    bind(trackEl, 'pointercancel', endTrackDrag);

    // Optional keyboard arrow support
    var keysHeld = { left: false, right: false };
    bind(root, 'keydown', function (e) {
      if (!e) return;
      if (e.key === 'ArrowLeft') keysHeld.left = true;
      else if (e.key === 'ArrowRight') keysHeld.right = true;
    });
    bind(root, 'keyup', function (e) {
      if (!e) return;
      if (e.key === 'ArrowLeft') keysHeld.left = false;
      else if (e.key === 'ArrowRight') keysHeld.right = false;
    });

    // Resize handling
    bind(root, 'resize', measureAndResize);
    if (typeof ResizeObserver === 'function') {
      try {
        resizeObserver = new ResizeObserver(function () {
          if (!disposed) measureAndResize();
        });
        resizeObserver.observe(stageEl);
      } catch (_e) {
        resizeObserver = null;
      }
    }

    // Canvas Vector Drawing Helpers
    function drawFallingItem(c, it) {
      c.save();
      c.translate(it.x, it.y);

      if (it.kind === 'note') {
        var halo = safeRadialFill(c, 0, 0, 4, 28, [[0, 'rgba(255, 230, 150, 0.38)'], [1, 'rgba(228, 177, 83, 0)']], 'rgba(228,177,83,0.18)');
        c.fillStyle = halo;
        c.beginPath();
        c.arc(0, 0, 28, 0, Math.PI * 2);
        c.fill();

        c.rotate(Math.sin(it.age * 3.2) * 0.14);
        c.strokeStyle = '#fbf4e4';
        c.lineWidth = 4.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-4, 8);
        c.lineTo(-4, -14);
        c.lineTo(11, -18);
        c.lineTo(11, 4);
        c.stroke();

        c.strokeStyle = '#e4b153';
        c.lineWidth = 2.8;
        c.beginPath();
        c.moveTo(-4, 8);
        c.lineTo(-4, -14);
        c.lineTo(11, -18);
        c.lineTo(11, 4);
        c.stroke();

        c.fillStyle = '#ffe28a';
        c.strokeStyle = '#b98529';
        c.lineWidth = 1.6;
        c.beginPath();
        ctxEllipse(c, -8, 9, 6.5, 4.8, -0.35);
        c.fill();
        c.stroke();

        c.beginPath();
        ctxEllipse(c, 7, 5, 6.5, 4.8, -0.35);
        c.fill();
        c.stroke();
      } else if (it.kind === 'star') {
        var sHalo = safeRadialFill(c, 0, 0, 4, 30, [[0, 'rgba(255, 242, 185, 0.45)'], [1, 'rgba(228, 177, 83, 0)']], 'rgba(228,177,83,0.2)');
        c.fillStyle = sHalo;
        c.beginPath();
        c.arc(0, 0, 30, 0, Math.PI * 2);
        c.fill();

        c.rotate(Math.sin(it.age * 2.5) * 0.2);
        drawStarShape(c, 0, 0, 5, 19, 9.2, -Math.PI * 0.5);
        c.fillStyle = '#ffe596';
        c.fill();
        c.lineWidth = 2;
        c.strokeStyle = '#b98529';
        c.stroke();

        drawStarShape(c, 0, 0, 5, 11, 5.2, -Math.PI * 0.5);
        c.fillStyle = '#fbf4e4';
        c.fill();
      } else if (it.kind === 'bellItem') {
        c.rotate(Math.sin(it.age * 5.2) * 0.22);
        // Berry ribbon bow
        c.fillStyle = '#c84b47';
        c.beginPath();
        ctxEllipse(c, -7, -14, 6, 3.6, -0.4);
        ctxEllipse(c, 7, -14, 6, 3.6, 0.4);
        c.fill();

        // Brass sleigh bell sphere
        c.fillStyle = safeRadialFill(c, -4, -3, 2, 18, [[0, '#fff2bd'], [0.6, '#e4b153'], [1, '#b98529']], '#e4b153');
        c.strokeStyle = '#7a5314';
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(0, 2, 15, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // Bell slot
        c.strokeStyle = '#4a310a';
        c.lineWidth = 2.2;
        c.beginPath();
        c.moveTo(-8, 6);
        c.lineTo(8, 6);
        c.stroke();
        c.fillStyle = '#4a310a';
        c.beginPath();
        c.arc(0, 6, 2.8, 0, Math.PI * 2);
        c.fill();
      } else if (it.kind === 'drumstick') {
        c.rotate(Math.sin(it.age * 4) * 0.16);
        for (var s = -1; s <= 1; s += 2) {
          c.save();
          c.rotate(s * 0.58);
          c.strokeStyle = '#deb578';
          c.lineWidth = 4.2;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(0, 14);
          c.lineTo(0, -12);
          c.stroke();

          c.strokeStyle = '#c84b47';
          c.lineWidth = 4.6;
          c.beginPath();
          c.moveTo(0, 14);
          c.lineTo(0, 6);
          c.stroke();

          c.fillStyle = '#fbf4e4';
          c.strokeStyle = '#b98529';
          c.lineWidth = 1.3;
          c.beginPath();
          c.arc(0, -14, 3.8, 0, Math.PI * 2);
          c.fill();
          c.stroke();
          c.restore();
        }
      } else if (it.kind === 'octopus') {
        // Rare Love Actually Blue Octopus Concert Rosette Badge
        var oHalo = safeRadialFill(c, 0, 0, 6, 36, [[0, 'rgba(126, 196, 232, 0.52)'], [1, 'rgba(126, 196, 232, 0)']], 'rgba(126,196,232,0.22)');
        c.fillStyle = oHalo;
        c.beginPath();
        c.arc(0, 0, 36, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#fbf4e4';
        c.strokeStyle = '#e4b153';
        c.lineWidth = 2.6;
        c.beginPath();
        c.arc(0, 0, 22, 0, Math.PI * 2);
        c.fill();
        c.stroke();

        // 8 cute tentacles fanning around bottom
        c.strokeStyle = '#4e96bf';
        c.lineWidth = 3.2;
        c.lineCap = 'round';
        for (var t = 0; t < 8; t++) {
          var tx = -12 + t * 3.4;
          c.beginPath();
          c.moveTo(tx * 0.7, 3);
          ctxQuadTo(c, tx, 11, tx * 1.1, 14);
          c.stroke();
        }

        // Octopus head
        c.fillStyle = '#7ec4e8';
        c.beginPath();
        c.arc(0, -3, 10.5, 0, Math.PI * 2);
        c.fill();

        // Shy smiling face
        c.fillStyle = '#272220';
        c.beginPath();
        c.arc(-3.6, -4, 1.5, 0, Math.PI * 2);
        c.arc(3.6, -4, 1.5, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#e58f8a';
        c.beginPath();
        c.arc(-6.2, -1.5, 1.8, 0, Math.PI * 2);
        c.arc(6.2, -1.5, 1.8, 0, Math.PI * 2);
        c.fill();

        c.strokeStyle = '#272220';
        c.lineWidth = 1.4;
        c.beginPath();
        c.arc(0, -2, 3.2, 0.2, Math.PI - 0.2);
        c.stroke();
      } else if (it.kind === 'snowpuff') {
        // Mischievous Fluffy Snow-Puff Cloud with goofy face
        c.rotate(Math.sin(it.age * 2.8) * 0.1);
        c.fillStyle = '#dcebf7';
        var puffs = [
          [-12, 3, 10],
          [12, 3, 10],
          [-7, -7, 10.5],
          [7, -7, 10.5],
          [0, 5, 11],
          [0, -3, 12]
        ];
        for (var p = 0; p < puffs.length; p++) {
          c.beginPath();
          c.arc(puffs[p][0], puffs[p][1] + 2, puffs[p][2], 0, Math.PI * 2);
          c.fill();
        }
        c.fillStyle = '#f5faff';
        for (var q = 0; q < puffs.length; q++) {
          c.beginPath();
          c.arc(puffs[q][0], puffs[q][1], puffs[q][2] - 1, 0, Math.PI * 2);
          c.fill();
        }

        // Goofy playful face
        c.fillStyle = '#272220';
        c.beginPath();
        c.arc(-5, -2, 1.9, 0, Math.PI * 2);
        c.arc(5, -3, 2.2, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#e58f8a';
        c.beginPath();
        c.arc(0, 0.5, 2, 0, Math.PI * 2);
        c.fill();

        c.strokeStyle = '#272220';
        c.lineWidth = 1.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-5, 4.5);
        ctxQuadTo(c, 0, 8.5, 6, 3.8);
        c.stroke();
      }

      c.restore();
    }

    function renderCanvas(nowSec) {
      if (!ctx) return;
      if (typeof ctx.save === 'function') ctx.save();
      if (typeof ctx.setTransform === 'function') ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (typeof ctx.clearRect === 'function') ctx.clearRect(0, 0, stageW, stageH);

      // 1. Twinkling sky constellations
      for (var i = 0; i < bgStars.length; i++) {
        var st = bgStars[i];
        var sx = st.nx * stageW;
        var sy = st.ny * stageH;
        var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(nowSec * 2.1 + st.phase));
        ctx.globalAlpha = tw;
        ctx.fillStyle = st.gold ? '#ffe596' : '#fbf4e4';
        drawStarShape(ctx, sx, sy, 4, st.size * 1.9, st.size * 0.65, 0);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 2. Sweeping gossamer musical staff ribbons across night sky
      ctx.strokeStyle = 'rgba(251, 244, 228, 0.07)';
      ctx.lineWidth = 1;
      for (var line = 0; line < 4; line++) {
        var baseY = stageH * 0.17 + line * 9;
        ctx.beginPath();
        ctx.moveTo(0, baseY + 14);
        if (typeof ctx.bezierCurveTo === 'function') {
          ctx.bezierCurveTo(stageW * 0.32, baseY - 18, stageW * 0.68, baseY + 26, stageW, baseY - 6);
        } else {
          ctx.lineTo(stageW, baseY - 6);
        }
        ctx.stroke();
      }

      // 3. Gentle ambient snow motes
      ctx.fillStyle = 'rgba(235, 245, 255, 0.55)';
      for (var m = 0; m < snowMotes.length; m++) {
        var sm = snowMotes[m];
        var mx = ((sm.x * stageW + Math.sin(nowSec * 0.8 + sm.phase) * 18) % stageW + stageW) % stageW;
        var my = (sm.y * stageH + nowSec * sm.vy) % stageH;
        ctx.beginPath();
        ctx.arc(mx, my, sm.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Foreground snowy rooftop ridge & fairy-light garland
      var roofTopY = stageH - 34;
      // Brick chimney stacks on far eaves
      ctx.fillStyle = '#6f2f33';
      drawRoundRect(ctx, 14, roofTopY - 26, 28, 34, 4);
      ctx.fill();
      drawRoundRect(ctx, stageW - 42, roofTopY - 22, 28, 30, 4);
      ctx.fill();
      ctx.fillStyle = '#eef6fc';
      drawRoundRect(ctx, 11, roofTopY - 29, 34, 7, 3.5);
      ctx.fill();
      drawRoundRect(ctx, stageW - 45, roofTopY - 25, 34, 7, 3.5);
      ctx.fill();

      // Slate eaves base
      ctx.fillStyle = '#142238';
      ctx.fillRect(0, roofTopY, stageW, stageH - roofTopY);

      // Creamy snowbank ridge where Pip glides
      ctx.fillStyle = safeLinearFill(ctx, 0, roofTopY - 8, 0, stageH, [[0, '#f4f9fe'], [0.55, '#dcebf7'], [1, '#b7d0e6']], '#dcebf7');
      ctx.beginPath();
      ctx.moveTo(0, stageH);
      ctx.lineTo(0, roofTopY + 2);
      var segs = 8;
      var segW = stageW / segs;
      for (var r = 0; r < segs; r++) {
        var cx = (r + 0.5) * segW;
        var nx = (r + 1) * segW;
        var dip = r % 2 === 0 ? -5 : 3;
        ctxQuadTo(ctx, cx, roofTopY + dip, nx, roofTopY + 1);
      }
      ctx.lineTo(stageW, stageH);
      ctx.closePath();
      ctx.fill();

      // Rooftop brass fairy lights along snow ridge
      var bulbCount = 11;
      for (var b = 0; b < bulbCount; b++) {
        var bx = ((b + 0.5) / bulbCount) * stageW;
        var by = roofTopY + 14 + Math.sin(b * 1.1) * 3;
        var bulbLit = b <= Math.round((litWindows / TOTAL_WINDOWS) * bulbCount);
        ctx.fillStyle = bulbLit ? '#ffe494' : 'rgba(180, 204, 228, 0.38)';
        ctx.beginPath();
        ctx.arc(bx, by, bulbLit ? 3.2 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Shockwave rings
      for (var sw = 0; sw < shockwaves.length; sw++) {
        var wave = shockwaves[sw];
        var wp = clamp(wave.age / wave.life, 0, 1);
        ctx.save();
        ctx.globalAlpha = (1 - wp) * 0.72;
        ctx.strokeStyle = wave.color;
        ctx.lineWidth = 3 * (1 - wp * 0.6);
        ctx.beginPath();
        ctx.arc(wave.x, wave.y, wave.r + (wave.maxR - wave.r) * wp, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 6. Tap-collect starlight swoop beams
      for (var sb = 0; sb < swoopBeams.length; sb++) {
        var beam = swoopBeams[sb];
        var bp = clamp(beam.age / beam.life, 0, 1);
        ctx.save();
        ctx.globalAlpha = (1 - bp) * 0.85;
        ctx.strokeStyle = '#ffe596';
        ctx.lineWidth = 3.5 * (1 - bp);
        if (typeof ctx.setLineDash === 'function') ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(beam.x0, beam.y0);
        ctxQuadTo(ctx, (beam.x0 + beam.x1) * 0.5, Math.min(beam.y0, beam.y1) - 24, pip.x, pip.y - 16);
        ctx.stroke();
        if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);
        ctx.restore();
      }

      // 7. Falling musical items
      for (var fi = 0; fi < items.length; fi++) {
        drawFallingItem(ctx, items[fi]);
      }

      // 8. Sparkle & firework particles
      for (var pi = 0; pi < particles.length; pi++) {
        var pt = particles[pi];
        var pp = clamp(pt.age / pt.life, 0, 1);
        ctx.save();
        ctx.globalAlpha = 1 - pp;
        ctx.fillStyle = pt.color;
        var sz = pt.size * (1 - pp * 0.45);
        if (pt.star) {
          drawStarShape(ctx, pt.x, pt.y, 4, sz * 1.5, sz * 0.55, pt.age * 4);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, sz, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 9. Floating celebration captions
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 14px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      for (var ft = 0; ft < floatingTexts.length; ft++) {
        var fl = floatingTexts[ft];
        var fp = clamp(fl.age / fl.life, 0, 1);
        var fy = fl.y - fp * 34;
        ctx.save();
        ctx.globalAlpha = fp < 0.8 ? 1 : (1 - fp) / 0.2;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(16, 27, 46, 0.88)';
        if (typeof ctx.strokeText === 'function') ctx.strokeText(fl.text, fl.x, fy);
        ctx.fillStyle = fl.color;
        if (typeof ctx.fillText === 'function') ctx.fillText(fl.text, fl.x, fy);
        ctx.restore();
      }

      ctx.restore();
    }

    function stepSimulation(dt, nowSec) {
      elapsedSec += dt;

      if (keysHeld.left) updatePipTargetFromX(pip.targetX - 420 * dt);
      if (keysHeld.right) updatePipTargetFromX(pip.targetX + 420 * dt);

      if (pip.swoopTimer > 0) pip.swoopTimer = Math.max(0, pip.swoopTimer - dt);
      if (pip.bounceTimer > 0) pip.bounceTimer = Math.max(0, pip.bounceTimer - dt);

      if (pip.snowTimer > 0) {
        pip.snowTimer -= dt;
        if (pip.snowTimer <= 0) {
          pip.snowTimer = 0;
          if (!climaxTriggered) setPipPose('idle');
        }
      }

      if (samDrumTimer > 0 && !climaxTriggered) {
        samDrumTimer -= dt;
        if (samDrumTimer <= 0) {
          samDrumTimer = 0;
          setSamPose('idle');
        }
      }

      // Smooth lerp toward pointer targetX
      var lerpSpeed = pip.swoopTimer > 0 ? 18 : 12.5;
      var alpha = 1 - Math.exp(-lerpSpeed * dt);
      var prevX = pip.x;
      pip.x += (pip.targetX - pip.x) * alpha;
      pip.vx = dt > 0 ? (pip.x - prevX) / dt : 0;
      pip.tilt = clamp(pip.vx * 0.02, -12, 12);

      // Spawn falling musical items (~1.22s average interval -> ~30-40s joyful child pacing)
      if (!climaxTriggered) {
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          if (items.length < 7) {
            spawnFallingItem();
          }
          spawnTimer = 1.06 + Math.random() * 0.34;
        }
      }

      // Update falling items & basket collision
      for (var i = items.length - 1; i >= 0; i--) {
        var it = items[i];
        it.age += dt;
        it.y += it.vy * dt;
        it.x = clamp(it.baseX + Math.sin(it.age * it.swayFreq + it.swayPhase) * it.swayAmp, 42, Math.max(60, stageW - 42));

        var catchHalfW = it.kind === 'snowpuff' ? 35 : 54 + it.radius * 0.55;
        var inBasketY = it.y >= pip.y - 44 && it.y <= pip.y + 26;
        if (inBasketY && Math.abs(it.x - pip.x) <= catchHalfW) {
          items.splice(i, 1);
          collectItem(it, 'basket');
          continue;
        }

        if (it.y > stageH + 42) {
          items.splice(i, 1);
        }
      }

      // Update particles
      for (var p = particles.length - 1; p >= 0; p--) {
        var pt = particles[p];
        pt.age += dt;
        if (pt.age >= pt.life) {
          particles.splice(p, 1);
          continue;
        }
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
      }

      for (var s = shockwaves.length - 1; s >= 0; s--) {
        shockwaves[s].age += dt;
        if (shockwaves[s].age >= shockwaves[s].life) shockwaves.splice(s, 1);
      }

      for (var b = swoopBeams.length - 1; b >= 0; b--) {
        swoopBeams[b].age += dt;
        if (swoopBeams[b].age >= swoopBeams[b].life) swoopBeams.splice(b, 1);
      }

      for (var f = floatingTexts.length - 1; f >= 0; f--) {
        floatingTexts[f].age += dt;
        if (floatingTexts[f].age >= floatingTexts[f].life) floatingTexts.splice(f, 1);
      }

      syncPipDom(nowSec);
    }

    // Initialize visual state & audio
    setSamPose('idle');
    setPipPose('idle');
    renderSkyline(0);
    updateProgressUI();
    seedBackdrop();
    measureAndResize();

    // Pre-seed two welcoming musical notes in the upper sky so action starts right away
    spawnFallingItem('note', 0.16);
    spawnFallingItem('star', 0.02);

    // Switch BGM to 'all_i_want' on mount
    requestAllIWantBgm();

    var lastFrameTs = 0;
    var requestFrame =
      typeof root.requestAnimationFrame === 'function'
        ? root.requestAnimationFrame.bind(root)
        : function (cb) {
            return setTimeout(function () {
              cb(Date.now());
            }, 16);
          };
    var cancelFrame =
      typeof root.cancelAnimationFrame === 'function'
        ? root.cancelAnimationFrame.bind(root)
        : function (id) {
            clearTimeout(id);
          };

    function onFrame(ts) {
      if (disposed) return;
      var nowMs = typeof ts === 'number' ? ts : Date.now();
      var rawDt = lastFrameTs > 0 ? (nowMs - lastFrameTs) / 1000 : 0.016;
      lastFrameTs = nowMs;
      var dt = clamp(rawDt, 0.001, 0.08);
      var nowSec = nowMs / 1000;

      stepSimulation(dt, nowSec);
      renderCanvas(nowSec);

      if (!disposed) {
        rafId = requestFrame(onFrame);
      }
    }

    rafId = requestFrame(onFrame);

    // Non-intrusive diagnostic snapshot for automated verification
    container._xcConcertDebug = {
      getState: function () {
        return {
          litWindows: litWindows,
          notePoints: notePoints,
          samPose: samPose,
          pipPose: pipPose,
          pipX: pip.x,
          pipY: pip.y,
          snowTimer: pip.snowTimer,
          climaxTriggered: climaxTriggered,
          disposed: disposed,
          items: items.slice(),
          activeTimers: timers.length
        };
      },
      spawnTestItem: function (kind, x, y) {
        items.push({
          id: 'test_' + items.length,
          kind: kind,
          baseX: x,
          x: x,
          y: y,
          vy: 110,
          radius: 25,
          swayAmp: 0,
          swayFreq: 1,
          swayPhase: 0,
          age: 0,
          scaleIdx: 0
        });
      }
    };

    return function cleanup() {
      if (disposed) return;
      disposed = true;

      if (rafId) {
        cancelFrame(rafId);
        rafId = 0;
      }

      while (timers.length > 0) {
        clearTimeout(timers.pop());
      }

      if (resizeObserver) {
        try {
          resizeObserver.disconnect();
        } catch (_e) {}
        resizeObserver = null;
      }

      for (var i = 0; i < listeners.length; i++) {
        var rec = listeners[i];
        if (rec.target && typeof rec.target.removeEventListener === 'function') {
          rec.target.removeEventListener(rec.eventName, rec.handler, rec.options);
        }
      }
      listeners.length = 0;
    };
  };
})();
