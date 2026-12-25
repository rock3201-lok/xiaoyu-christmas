(function () {
  'use strict';

  var XC = (window.XC = window.XC || {});
  XC.scenes = XC.scenes || {};

  var STYLE_ID = 'xc-globe-styles';
  var DOME_CX = 160;
  var DOME_CY = 156;
  var DOME_R = 128;
  var SNOW_R = 124.5;
  var SNOW_COUNT = 130;
  var MAX_ORNAMENTS = 18;
  var MAX_GARLANDS = 8;
  var GARLAND_STEP = 18;

  var DEFAULT_ORNAMENT_META = [
    { type: 'skiPenguin', label: '滑雪小企鹅', sfx: 'plop', param: 1 },
    { type: 'vinyl', label: '真爱黑胶碟', sfx: 'sparkle' },
    { type: 'gingerAstro', label: '宇航姜饼人', sfx: 'plop', param: 3 },
    { type: 'frenchHorn', label: '金色小圆号', sfx: 'horn' },
    { type: 'crane', label: '星光千纸鹤', sfx: 'tap' },
    { type: 'lantern', label: '暖冬小提灯', sfx: 'bell', param: 2 },
    { type: 'berryWreath', label: '冬青红果环', sfx: 'tap' },
    { type: 'moonStar', label: '弯月摘星挂', sfx: 'bell', param: 5 },
    { type: 'octopusMini', label: '八爪鱼剧装', sfx: 'plop', param: 4 },
    { type: 'cocoaMug', label: '棉花糖可可', sfx: 'plop', param: 2 }
  ];

  var TOPPER_OPTIONS = [
    { type: 'star', label: '伯利恒金星' },
    { type: 'owl', label: '雪鸮小信使' },
    { type: 'vinyl', label: '真爱黑胶碟' },
    { type: 'crown', label: '北欧小皇冠' }
  ];

  var BASE_COLORS = [
    { id: 'brass', label: '复古黄铜金', swatch: '#d6a043', rim: '#9e6f1e' },
    { id: 'berry', label: '冬青浆果红', swatch: '#c84b47', rim: '#8f2d2a' },
    { id: 'pine', label: '北欧冷杉绿', swatch: '#2e6a54', rim: '#1d4737' }
  ];

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.xc-globe-scene {',
      '  width: 100%;',
      '  max-width: 1120px;',
      '  margin: 0 auto;',
      '  padding: 10px 16px calc(22px + env(safe-area-inset-bottom, 0px));',
      '  box-sizing: border-box;',
      '  color: var(--ink, #272220);',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '}',
      '.xc-globe-layout {',
      '  display: grid;',
      '  grid-template-columns: 1fr;',
      '  gap: 16px;',
      '  align-items: start;',
      '}',
      '@media (min-width: 820px) {',
      '  .xc-globe-layout {',
      '    grid-template-columns: minmax(310px, 410px) minmax(360px, 1fr);',
      '    gap: 22px;',
      '    align-items: center;',
      '  }',
      '}',
      '.xc-globe-stage-col {',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 10px;',
      '}',
      '.xc-globe-pedestal-mat {',
      '  position: relative;',
      '  width: 100%;',
      '  max-width: 372px;',
      '  background: radial-gradient(circle at 50% 42%, rgba(228, 177, 83, 0.20), rgba(16, 27, 46, 0.45) 74%);',
      '  border: 1.5px solid rgba(228, 177, 83, 0.34);',
      '  border-radius: 28px;',
      '  padding: 10px 12px 12px;',
      '  box-sizing: border-box;',
      '  box-shadow: 0 18px 40px rgba(8, 14, 26, 0.42), inset 0 1px 0 rgba(255, 248, 231, 0.18);',
      '}',
      '@media (max-width: 819px) {',
      '  .xc-globe-pedestal-mat { max-width: 312px; padding: 8px 10px 10px; }',
      '}',
      '.xc-globe-status-bar {',
      '  display: flex;',
      '  justify-content: space-between;',
      '  align-items: center;',
      '  gap: 8px;',
      '  margin-bottom: 4px;',
      '  padding: 0 4px;',
      '  font-size: 12.5px;',
      '  color: var(--frost, #dcebf7);',
      '}',
      '.xc-globe-mode-pill {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '  padding: 3px 10px;',
      '  border-radius: 999px;',
      '  background: rgba(251, 244, 228, 0.14);',
      '  border: 1px solid rgba(228, 177, 83, 0.38);',
      '  color: #fdf6e7;',
      '  font-weight: 600;',
      '}',
      '.xc-globe-viewport {',
      '  position: relative;',
      '  width: 100%;',
      '  aspect-ratio: 320 / 360;',
      '  margin: 0 auto;',
      '  touch-action: none;',
      '  cursor: pointer;',
      '  transform-origin: 50% 82%;',
      '}',
      '.xc-globe-viewport.xc-globe-shaking {',
      '  animation: xcGlobeShake 0.56s cubic-bezier(.36,.07,.19,.97);',
      '}',
      '@keyframes xcGlobeShake {',
      '  0% { transform: rotate(0deg) translateX(0); }',
      '  18% { transform: rotate(-4.5deg) translateX(-5px); }',
      '  38% { transform: rotate(4.2deg) translateX(5px); }',
      '  58% { transform: rotate(-2.8deg) translateX(-3px); }',
      '  78% { transform: rotate(1.8deg) translateX(2px); }',
      '  100% { transform: rotate(0deg) translateX(0); }',
      '}',
      '.xc-globe-svg-layer {',
      '  position: absolute;',
      '  inset: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '  pointer-events: none;',
      '}',
      '.xc-globe-svg-layer svg {',
      '  width: 100%;',
      '  height: 100%;',
      '  display: block;',
      '}',
      '.xc-globe-live-garland {',
      '  position: absolute;',
      '  inset: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '  pointer-events: none;',
      '}',
      '.xc-globe-snow-canvas {',
      '  position: absolute;',
      '  inset: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '  pointer-events: none;',
      '}',
      '.xc-globe-overlay-fx {',
      '  position: absolute;',
      '  inset: 0;',
      '  pointer-events: none;',
      '  overflow: hidden;',
      '}',
      '.xc-globe-wiggle-pop {',
      '  position: absolute;',
      '  width: 10.8%;',
      '  height: 9.6%;',
      '  transform: translate(-50%, -53%);',
      '  transform-origin: 50% 10%;',
      '  animation: xcOrnSwing 0.56s cubic-bezier(0.22, 1, 0.36, 1);',
      '  filter: drop-shadow(0 4px 8px rgba(16, 27, 46, 0.34));',
      '}',
      '.xc-globe-wiggle-pop svg {',
      '  width: 100%;',
      '  height: 100%;',
      '  display: block;',
      '}',
      '@keyframes xcOrnSwing {',
      '  0% { transform: translate(-50%, -53%) rotate(0deg) scale(1.05); }',
      '  22% { transform: translate(-50%, -53%) rotate(-18deg) scale(1.14); }',
      '  48% { transform: translate(-50%, -53%) rotate(15deg) scale(1.10); }',
      '  74% { transform: translate(-50%, -53%) rotate(-8deg) scale(1.04); }',
      '  100% { transform: translate(-50%, -53%) rotate(0deg) scale(1); }',
      '}',
      '.xc-globe-drop-ring {',
      '  position: absolute;',
      '  width: 34px;',
      '  height: 34px;',
      '  border-radius: 50%;',
      '  border: 2px dashed rgba(228, 177, 83, 0.92);',
      '  background: radial-gradient(circle, rgba(228, 177, 83, 0.28), transparent 72%);',
      '  transform: translate(-50%, -50%);',
      '  pointer-events: none;',
      '  opacity: 0;',
      '  transition: opacity 0.12s ease;',
      '}',
      '.xc-globe-drop-ring.is-visible { opacity: 1; }',
      '.xc-globe-drop-ring.is-remove {',
      '  border-color: #e58f8a;',
      '  background: radial-gradient(circle, rgba(200, 75, 71, 0.32), transparent 72%);',
      '}',
      '.xc-globe-quick-actions {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  justify-content: center;',
      '  gap: 8px;',
      '  width: 100%;',
      '  max-width: 380px;',
      '}',
      '.xc-globe-mini-btn {',
      '  min-height: 44px;',
      '  padding: 8px 13px;',
      '  border-radius: 14px;',
      '  border: 1.5px solid rgba(228, 177, 83, 0.48);',
      '  background: rgba(251, 244, 228, 0.94);',
      '  color: var(--ink, #272220);',
      '  font-size: 13.5px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '  box-shadow: 0 4px 10px rgba(10, 18, 32, 0.22);',
      '  transition: transform 0.12s ease, background 0.15s ease;',
      '  touch-action: manipulation;',
      '}',
      '.xc-globe-mini-btn:active { transform: scale(0.96); }',
      '.xc-globe-mini-btn.is-snow {',
      '  background: linear-gradient(180deg, #fffaf0, #ebdcc0);',
      '  border-color: var(--brass, #e4b153);',
      '}',
      '.xc-globe-panel {',
      '  background: var(--paper, #fbf4e4);',
      '  background-image: radial-gradient(rgba(222, 203, 166, 0.28) 1px, transparent 0);',
      '  background-size: 18px 18px;',
      '  border: 2px solid var(--paper-line, #decba6);',
      '  border-radius: 24px;',
      '  padding: 16px;',
      '  box-sizing: border-box;',
      '  box-shadow: 0 16px 36px rgba(9, 15, 28, 0.36), inset 0 0 0 3px rgba(255, 252, 244, 0.65);',
      '}',
      '.xc-globe-header {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  margin-bottom: 12px;',
      '  padding-bottom: 10px;',
      '  border-bottom: 1.5px dashed var(--paper-line, #decba6);',
      '}',
      '.xc-globe-title {',
      '  margin: 0;',
      '  font-size: 19px;',
      '  line-height: 1.25;',
      '  color: var(--ink, #272220);',
      '  font-weight: 800;',
      '}',
      '.xc-globe-subtitle {',
      '  margin: 3px 0 0;',
      '  font-size: 13px;',
      '  color: var(--ink-soft, #6d6157);',
      '}',
      '.xc-globe-host-avatar {',
      '  width: 52px;',
      '  height: 52px;',
      '  flex-shrink: 0;',
      '  border-radius: 50%;',
      '  background: var(--paper-warm, #f3e6cb);',
      '  border: 1.5px solid var(--brass, #e4b153);',
      '  padding: 3px;',
      '  box-sizing: border-box;',
      '}',
      '.xc-globe-host-avatar svg { width: 100%; height: 100%; display: block; }',
      '.xc-globe-tabs {',
      '  display: grid;',
      '  grid-template-columns: repeat(4, 1fr);',
      '  gap: 7px;',
      '  margin-bottom: 12px;',
      '}',
      '@media (max-width: 500px) {',
      '  .xc-globe-tabs { grid-template-columns: repeat(2, 1fr); }',
      '}',
      '.xc-globe-tab {',
      '  min-height: 48px;',
      '  padding: 7px 8px;',
      '  border-radius: 14px;',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  background: var(--paper-warm, #f3e6cb);',
      '  color: var(--ink-soft, #6d6157);',
      '  font-size: 13px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  text-align: center;',
      '  transition: all 0.15s ease;',
      '  touch-action: manipulation;',
      '}',
      '.xc-globe-tab.is-active {',
      '  background: var(--pine, #2e6a54);',
      '  border-color: var(--pine-dark, #1f4c3b);',
      '  color: #fffdf8;',
      '  box-shadow: 0 4px 10px rgba(46, 106, 84, 0.28);',
      '}',
      '.xc-globe-hint-banner {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  padding: 8px 12px;',
      '  margin-bottom: 11px;',
      '  border-radius: 12px;',
      '  background: rgba(228, 177, 83, 0.16);',
      '  border: 1px solid rgba(185, 133, 41, 0.30);',
      '  font-size: 13px;',
      '  color: var(--ink, #272220);',
      '}',
      '.xc-globe-count-pill {',
      '  flex-shrink: 0;',
      '  padding: 2px 9px;',
      '  border-radius: 999px;',
      '  background: var(--paper, #fbf4e4);',
      '  border: 1px solid var(--paper-line, #decba6);',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  color: var(--pine-dark, #1f4c3b);',
      '}',
      '.xc-globe-orn-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(5, minmax(0, 1fr));',
      '  gap: 8px;',
      '}',
      '@media (max-width: 520px) {',
      '  .xc-globe-orn-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }',
      '}',
      '.xc-globe-orn-btn {',
      '  min-height: 76px;',
      '  padding: 6px 4px;',
      '  border-radius: 14px;',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  background: #fffdf7;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 3px;',
      '  cursor: grab;',
      '  touch-action: none;',
      '  transition: transform 0.12s ease, border-color 0.14s ease, box-shadow 0.14s ease;',
      '}',
      '.xc-globe-orn-btn:active { transform: scale(0.95); }',
      '.xc-globe-orn-btn.is-selected {',
      '  border-color: var(--berry, #c84b47);',
      '  background: #fff6ec;',
      '  box-shadow: 0 0 0 2.5px rgba(200, 75, 71, 0.22);',
      '}',
      '.xc-globe-orn-icon {',
      '  width: 42px;',
      '  height: 42px;',
      '  pointer-events: none;',
      '}',
      '.xc-globe-orn-icon svg { width: 100%; height: 100%; display: block; }',
      '.xc-globe-orn-name {',
      '  font-size: 11px;',
      '  line-height: 1.15;',
      '  font-weight: 700;',
      '  color: var(--ink, #272220);',
      '  text-align: center;',
      '  pointer-events: none;',
      '}',
      '.xc-globe-tool-box {',
      '  padding: 4px 2px;',
      '}',
      '.xc-globe-garland-actions {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 10px;',
      '  margin-top: 10px;',
      '}',
      '.xc-globe-sec-btn {',
      '  min-height: 48px;',
      '  padding: 9px 16px;',
      '  border-radius: 14px;',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  background: #fffdf8;',
      '  color: var(--ink, #272220);',
      '  font-size: 14px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  touch-action: manipulation;',
      '}',
      '.xc-globe-sec-btn:disabled {',
      '  opacity: 0.46;',
      '  cursor: default;',
      '}',
      '.xc-globe-field-group { margin-bottom: 12px; }',
      '.xc-globe-field-label {',
      '  display: block;',
      '  font-size: 13px;',
      '  font-weight: 800;',
      '  color: var(--ink, #272220);',
      '  margin-bottom: 6px;',
      '}',
      '.xc-globe-topper-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(4, 1fr);',
      '  gap: 8px;',
      '}',
      '.xc-globe-topper-btn {',
      '  min-height: 68px;',
      '  padding: 6px 4px;',
      '  border-radius: 14px;',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  background: #fffdf8;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 3px;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '}',
      '.xc-globe-topper-btn.is-selected {',
      '  border-color: var(--brass-dark, #b98529);',
      '  background: #fff6df;',
      '  box-shadow: 0 0 0 2px rgba(228, 177, 83, 0.35);',
      '}',
      '.xc-globe-topper-icon { width: 36px; height: 36px; }',
      '.xc-globe-topper-icon svg { width: 100%; height: 100%; display: block; }',
      '.xc-globe-topper-name { font-size: 11.5px; font-weight: 700; color: var(--ink, #272220); }',
      '.xc-globe-color-row {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, 1fr);',
      '  gap: 8px;',
      '}',
      '.xc-globe-color-btn {',
      '  min-height: 48px;',
      '  padding: 7px 10px;',
      '  border-radius: 13px;',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  background: #fffdf8;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 7px;',
      '  font-size: 13px;',
      '  font-weight: 700;',
      '  color: var(--ink, #272220);',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '}',
      '.xc-globe-color-btn.is-selected {',
      '  border-color: var(--ink, #272220);',
      '  background: #fff5e1;',
      '  box-shadow: inset 0 0 0 1px var(--ink, #272220);',
      '}',
      '.xc-globe-color-dot {',
      '  width: 18px;',
      '  height: 18px;',
      '  border-radius: 50%;',
      '  border: 2px solid rgba(0, 0, 0, 0.18);',
      '  flex-shrink: 0;',
      '}',
      '.xc-globe-wish-chips {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '  margin-bottom: 8px;',
      '}',
      '.xc-globe-wish-chip {',
      '  min-height: 38px;',
      '  padding: 6px 11px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  background: #fffdf8;',
      '  font-size: 12.5px;',
      '  font-weight: 700;',
      '  color: var(--ink, #272220);',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '}',
      '.xc-globe-wish-chip.is-selected {',
      '  background: var(--pine, #2e6a54);',
      '  border-color: var(--pine-dark, #1f4c3b);',
      '  color: #fffdf8;',
      '}',
      '.xc-globe-wish-input-row {',
      '  display: flex;',
      '  gap: 8px;',
      '}',
      '.xc-globe-wish-input {',
      '  flex: 1;',
      '  min-height: 46px;',
      '  padding: 8px 12px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  background: #fffdf9;',
      '  color: var(--ink, #272220);',
      '  font-size: 16px;',
      '  box-sizing: border-box;',
      '}',
      '.xc-globe-cta-row {',
      '  margin-top: 14px;',
      '  padding-top: 12px;',
      '  border-top: 1.5px dashed var(--paper-line, #decba6);',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '}',
      '.xc-globe-cta-btn {',
      '  width: 100%;',
      '  min-height: 54px;',
      '  padding: 12px 18px;',
      '  border-radius: 16px;',
      '  border: 2px solid var(--berry-dark, #9c3330);',
      '  background: linear-gradient(180deg, #d65853, var(--berry, #c84b47));',
      '  color: #fffdf8;',
      '  font-size: 16.5px;',
      '  font-weight: 800;',
      '  letter-spacing: 0.3px;',
      '  cursor: pointer;',
      '  box-shadow: 0 8px 20px rgba(156, 51, 48, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.32);',
      '  transition: transform 0.12s ease, filter 0.15s ease;',
      '  touch-action: manipulation;',
      '}',
      '.xc-globe-cta-btn:active { transform: scale(0.98); }',
      '.xc-globe-cta-btn.xc-globe-nudge {',
      '  animation: xcGlobeShake 0.45s ease;',
      '}',
      '.xc-globe-drag-ghost {',
      '  position: fixed;',
      '  width: 64px;',
      '  height: 64px;',
      '  left: 0;',
      '  top: 0;',
      '  transform: translate(-50%, -50%);',
      '  pointer-events: none;',
      '  z-index: 9999;',
      '  filter: drop-shadow(0 10px 16px rgba(10, 18, 32, 0.42));',
      '}',
      '.xc-globe-drag-ghost svg { width: 100%; height: 100%; display: block; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function sfx(name, param) {
    if (XC.audio && typeof XC.audio.sfx === 'function') {
      XC.audio.sfx(name, param);
    }
  }

  function toast(msg, ms) {
    if (typeof XC.toast === 'function') {
      XC.toast(msg, ms);
    }
  }

  function saveState() {
    if (typeof XC.saveState === 'function') {
      XC.saveState();
    }
  }

  function fallbackOrnamentSVG(type) {
    var colors = {
      skiPenguin: '#253d61',
      vinyl: '#272220',
      gingerAstro: '#c58b4e',
      frenchHorn: '#e4b153',
      crane: '#fbf4e4',
      lantern: '#e4b153',
      berryWreath: '#2e6a54',
      moonStar: '#e4b153',
      octopusMini: '#6ab0d8',
      cocoaMug: '#c84b47'
    };
    var fill = colors[type] || '#c84b47';
    return '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="32" cy="8" r="4" fill="none" stroke="#e4b153" stroke-width="2.5"/>' +
      '<circle cx="32" cy="36" r="20" fill="' + fill + '" stroke="#fbf4e4" stroke-width="2.5"/>' +
      '<circle cx="25" cy="29" r="4" fill="rgba(255,255,255,0.45)"/>' +
      '</svg>';
  }

  function getOrnamentSVG(type) {
    if (XC.art && typeof XC.art.ornament === 'function') {
      return XC.art.ornament(type);
    }
    return fallbackOrnamentSVG(type);
  }

  function getTopperSVG(type) {
    if (XC.art && typeof XC.art.topper === 'function') {
      return XC.art.topper(type);
    }
    return '<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">' +
      '<polygon points="40,10 48,30 70,32 53,46 58,68 40,56 22,68 27,46 10,32 32,30" fill="#e4b153" stroke="#b98529" stroke-width="2.5"/>' +
      '</svg>';
  }

  function fallbackGlobeSVG(design) {
    var baseMap = { brass: '#d6a043', berry: '#c84b47', pine: '#2e6a54' };
    var baseFill = baseMap[design.baseColor] || '#d6a043';
    var strands = normalizeStrandsForView(design.garlandPoints);
    var garlandSvg = strands.map(function (pts) {
      return pts.map(function (p) {
        return '<circle cx="' + p.x + '" cy="' + p.y + '" r="3.6" fill="#ffe48f"/>';
      }).join('');
    }).join('');
    var ornSvg = (design.ornaments || []).map(function (o) {
      return '<g transform="translate(' + o.x + ',' + o.y + ') rotate(' + (o.rot || 0) + ') translate(-16,-16)">' +
        '<circle cx="16" cy="16" r="10" fill="#c84b47" stroke="#e4b153" stroke-width="2"/></g>';
    }).join('');
    return '<svg viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="160" cy="156" r="128" fill="#182b47" stroke="#dcebf7" stroke-width="3"/>' +
      '<polygon points="160,60 90,248 230,248" fill="#2e6a54"/>' +
      garlandSvg + ornSvg +
      '<rect x="54" y="276" width="212" height="58" rx="16" fill="' + baseFill + '"/>' +
      '<text x="160" y="311" text-anchor="middle" font-size="11" fill="#272220">' +
      escapeXml(design.wishTag || '') + '</text>' +
      '</svg>';
  }

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function resolveOrnamentCatalog() {
    var byType = {};
    DEFAULT_ORNAMENT_META.forEach(function (m) {
      byType[m.type] = m;
    });
    var raw = XC.art && XC.art.ORNAMENT_LIST;
    if (Array.isArray(raw) && raw.length > 0) {
      var list = [];
      raw.forEach(function (entry) {
        var type = typeof entry === 'string' ? entry : (entry && (entry.type || entry.id || entry.key));
        if (!type) return;
        var base = byType[type] || { type: type, label: (entry && (entry.label || entry.name)) || type, sfx: 'plop', param: 1 };
        list.push({
          type: type,
          label: (typeof entry === 'object' && (entry.label || entry.cnLabel || entry.name)) || base.label,
          sfx: base.sfx,
          param: base.param
        });
      });
      if (list.length > 0) return list;
    }
    return DEFAULT_ORNAMENT_META.slice();
  }

  function detectFlatGarlandExpectation() {
    if (!XC.art || typeof XC.art.renderGlobeSVG !== 'function') return false;
    try {
      var emptySvg = XC.art.renderGlobeSVG({
        ornaments: [],
        garlandPoints: [],
        topper: 'star',
        baseColor: 'brass',
        wishTag: ''
      });
      var nestedSvg = XC.art.renderGlobeSVG({
        ornaments: [],
        garlandPoints: [[{ x: 125, y: 155 }, { x: 155, y: 162 }, { x: 185, y: 155 }]],
        topper: 'star',
        baseColor: 'brass',
        wishTag: ''
      });
      if (nestedSvg && nestedSvg !== emptySvg && nestedSvg.indexOf('NaN') === -1) {
        return false;
      }
      var flatSvg = XC.art.renderGlobeSVG({
        ornaments: [],
        garlandPoints: [{ x: 125, y: 155 }, { x: 155, y: 162 }, { x: 185, y: 155 }],
        topper: 'star',
        baseColor: 'brass',
        wishTag: ''
      });
      if (flatSvg && flatSvg !== emptySvg && flatSvg.indexOf('NaN') === -1) {
        return true;
      }
    } catch (err) {
      return false;
    }
    return false;
  }

  function normalizeStrandsForView(garlandPoints) {
    if (!Array.isArray(garlandPoints) || garlandPoints.length === 0) return [];
    if (Array.isArray(garlandPoints[0])) {
      return garlandPoints.filter(function (s) { return Array.isArray(s) && s.length > 0; });
    }
    var byStrand = [];
    var current = [];
    var lastSid = null;
    garlandPoints.forEach(function (pt) {
      if (!pt || typeof pt.x !== 'number' || typeof pt.y !== 'number') return;
      var sid = pt.strand !== undefined ? pt.strand : 0;
      if (lastSid !== null && sid !== lastSid && current.length > 0) {
        byStrand.push(current);
        current = [];
      }
      current.push(pt);
      lastSid = sid;
    });
    if (current.length > 0) byStrand.push(current);
    return byStrand;
  }

  function playOrnamentSound(type, catalogMap) {
    if (type === 'frenchHorn') {
      sfx('horn');
      return;
    }
    if (type === 'vinyl') {
      sfx('sparkle');
      return;
    }
    if (type === 'lantern') {
      sfx('bell', 2);
      return;
    }
    if (type === 'moonStar') {
      sfx('bell', 5);
      return;
    }
    var meta = catalogMap[type];
    if (meta && meta.sfx) {
      sfx(meta.sfx, meta.param);
    } else {
      sfx('plop', 2);
    }
  }

  function ensureGlobeState() {
    XC.state = XC.state || {};
    var recipient = XC.state.recipient || '小羽';
    if (!XC.state.globeDesign || typeof XC.state.globeDesign !== 'object') {
      XC.state.globeDesign = {};
    }
    var gd = XC.state.globeDesign;
    if (!Array.isArray(gd.ornaments)) gd.ornaments = [];
    if (!Array.isArray(gd.garlandPoints)) gd.garlandPoints = [];
    if (!gd.topper) gd.topper = 'star';
    if (!gd.baseColor) gd.baseColor = 'brass';
    if (typeof gd.wishTag !== 'string' || !gd.wishTag.trim()) {
      gd.wishTag = '愿' + recipient + '勇敢快乐·闪闪发光';
    }
    return gd;
  }

  function createSnowflakes(count) {
    var flakes = [];
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2;
      var rad = Math.sqrt(Math.random()) * (SNOW_R - 4);
      flakes.push({
        x: DOME_CX + Math.cos(angle) * rad,
        y: DOME_CY + Math.sin(angle) * rad,
        vx: (Math.random() - 0.5) * 14,
        vy: 6 + Math.random() * 18,
        r: 1.25 + Math.random() * 2.35,
        alpha: 0.45 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        wobble: 1.2 + Math.random() * 2.2,
        crystal: i % 6 === 0
      });
    }
    return flakes;
  }

  XC.scenes.globe = function (containerEl) {
    injectStyles();
    if (!containerEl) return function () {};

    var gd = ensureGlobeState();
    var recipient = XC.state.recipient || '小羽';
    var catalog = resolveOrnamentCatalog();
    var catalogMap = {};
    catalog.forEach(function (item) { catalogMap[item.type] = item; });

    var flatGarlandMode = detectFlatGarlandExpectation();
    var strands = normalizeStrandsForView(gd.garlandPoints).map(function (s) {
      return s.map(function (p) { return { x: Math.round(p.x), y: Math.round(p.y) }; });
    });

    function syncStrandsToState() {
      if (flatGarlandMode) {
        var flat = [];
        strands.forEach(function (s, idx) {
          s.forEach(function (p) {
            flat.push({ x: p.x, y: p.y, strand: idx });
          });
        });
        gd.garlandPoints = flat;
      } else {
        gd.garlandPoints = strands.map(function (s) {
          return s.map(function (p) { return { x: p.x, y: p.y }; });
        });
      }
    }
    syncStrandsToState();

    var wishPresets = [
      '愿' + recipient + '勇敢快乐·闪闪发光',
      '圣诞夜奇遇·天天开心',
      '音乐与星光永远陪伴你',
      'To ' + recipient + ' · 永远好奇与热爱'
    ];

    var activeTab = 'ornaments';
    var selectedOrnType = catalog[0] ? catalog[0].type : 'skiPenguin';
    var hiddenOrnId = null;
    var bellNoteIdx = 0;
    var lastBellAt = 0;
    var destroyed = false;
    var timers = [];

    function later(fn, ms) {
      var id = setTimeout(function () {
        if (!destroyed) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    containerEl.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'xc-globe-scene';

    var layout = document.createElement('div');
    layout.className = 'xc-globe-layout';

    // Left column: Snow Globe Centerpiece
    var stageCol = document.createElement('div');
    stageCol.className = 'xc-globe-stage-col';

    var pedestalMat = document.createElement('div');
    pedestalMat.className = 'xc-globe-pedestal-mat';

    var statusBar = document.createElement('div');
    statusBar.className = 'xc-globe-status-bar';
    var modePill = document.createElement('span');
    modePill.className = 'xc-globe-mode-pill';
    var decorStat = document.createElement('span');
    statusBar.appendChild(modePill);
    statusBar.appendChild(decorStat);

    var viewport = document.createElement('div');
    viewport.className = 'xc-globe-viewport';
    viewport.setAttribute('role', 'application');
    viewport.setAttribute('aria-label', '北欧松木魔法水晶球互动舞台');

    var svgLayer = document.createElement('div');
    svgLayer.className = 'xc-globe-svg-layer';

    var liveGarlandSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    liveGarlandSvg.setAttribute('viewBox', '0 0 320 360');
    liveGarlandSvg.setAttribute('class', 'xc-globe-live-garland');

    var snowCanvas = document.createElement('canvas');
    snowCanvas.className = 'xc-globe-snow-canvas';
    snowCanvas.width = 320;
    snowCanvas.height = 360;

    var overlayFx = document.createElement('div');
    overlayFx.className = 'xc-globe-overlay-fx';

    var dropRing = document.createElement('div');
    dropRing.className = 'xc-globe-drop-ring';
    overlayFx.appendChild(dropRing);

    viewport.appendChild(svgLayer);
    viewport.appendChild(liveGarlandSvg);
    viewport.appendChild(snowCanvas);
    viewport.appendChild(overlayFx);

    pedestalMat.appendChild(statusBar);
    pedestalMat.appendChild(viewport);

    var quickActions = document.createElement('div');
    quickActions.className = 'xc-globe-quick-actions';

    var shakeBtn = document.createElement('button');
    shakeBtn.type = 'button';
    shakeBtn.className = 'xc-globe-mini-btn is-snow xc-globe-shake-btn';
    shakeBtn.textContent = '❄️ 摇一摇漫天飞雪';

    var inspireBtn = document.createElement('button');
    inspireBtn.type = 'button';
    inspireBtn.className = 'xc-globe-mini-btn xc-globe-inspire-btn';
    inspireBtn.textContent = '✨ 随机灵感装扮';

    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'xc-globe-mini-btn xc-globe-clear-btn';
    clearBtn.textContent = '🧹 清空重装';

    quickActions.appendChild(shakeBtn);
    quickActions.appendChild(inspireBtn);
    quickActions.appendChild(clearBtn);

    stageCol.appendChild(pedestalMat);
    stageCol.appendChild(quickActions);

    // Right column: Workshop Creative Panel
    var panel = document.createElement('div');
    panel.className = 'xc-globe-panel';

    var header = document.createElement('div');
    header.className = 'xc-globe-header';
    var titleWrap = document.createElement('div');
    var h2 = document.createElement('h2');
    h2.className = 'xc-globe-title';
    h2.textContent = '北欧松木魔法水晶球工坊';
    var sub = document.createElement('p');
    sub.className = 'xc-globe-subtitle';
    sub.textContent = '亲手装扮小松树，这颗水晶球会永久珍藏在爸爸给' + recipient + '的圣诞贺卡里 ✨';
    titleWrap.appendChild(h2);
    titleWrap.appendChild(sub);

    var hostAvatar = document.createElement('div');
    hostAvatar.className = 'xc-globe-host-avatar';
    if (XC.art && typeof XC.art.character === 'function') {
      hostAvatar.innerHTML = XC.art.character('reindeer', 'happy');
    }
    header.appendChild(titleWrap);
    header.appendChild(hostAvatar);

    var tabsBar = document.createElement('div');
    tabsBar.className = 'xc-globe-tabs';
    var tabDefs = [
      { id: 'ornaments', label: '🎀 挂奇趣挂件' },
      { id: 'garland', label: '💡 画星光灯串' },
      { id: 'style', label: '⭐ 树顶与铭牌' },
      { id: 'swirl', label: '❄️ 摇雪玩耍' }
    ];
    var tabButtons = {};
    tabDefs.forEach(function (td) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'xc-globe-tab';
      btn.dataset.tab = td.id;
      btn.textContent = td.label;
      btn.addEventListener('click', function () {
        sfx('tap');
        setActiveTab(td.id);
      });
      tabButtons[td.id] = btn;
      tabsBar.appendChild(btn);
    });

    var hintBanner = document.createElement('div');
    hintBanner.className = 'xc-globe-hint-banner';
    var hintText = document.createElement('span');
    var countPill = document.createElement('span');
    countPill.className = 'xc-globe-count-pill';
    hintBanner.appendChild(hintText);
    hintBanner.appendChild(countPill);

    var toolBody = document.createElement('div');
    toolBody.className = 'xc-globe-tool-box';

    var ctaRow = document.createElement('div');
    ctaRow.className = 'xc-globe-cta-row';
    var ctaBtn = document.createElement('button');
    ctaBtn.type = 'button';
    ctaBtn.className = 'xc-globe-cta-btn';
    ctaBtn.textContent = '🔮 封存我的水晶球，盖上邮票 →';
    ctaRow.appendChild(ctaBtn);

    panel.appendChild(header);
    panel.appendChild(tabsBar);
    panel.appendChild(hintBanner);
    panel.appendChild(toolBody);
    panel.appendChild(ctaRow);

    layout.appendChild(stageCol);
    layout.appendChild(panel);
    root.appendChild(layout);
    containerEl.appendChild(root);

    // 2D Snow-Globe Physics Engine
    var flakes = createSnowflakes(SNOW_COUNT);
    var swirlEnergy = 0.55;
    var swirlDir = 1;
    var swirlImpulseX = 0;
    var swirlImpulseY = 0;
    var rafId = null;
    var lastFrameTs = 0;

    function syncCanvasSize() {
      var rect = viewport.getBoundingClientRect();
      var dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);
      var w = Math.max(320, Math.round((rect.width || 320) * dpr));
      var h = Math.max(360, Math.round((rect.height || 360) * dpr));
      if (snowCanvas.width !== w || snowCanvas.height !== h) {
        snowCanvas.width = w;
        snowCanvas.height = h;
      }
    }

    function injectSwirl(impX, impY, power, withSound) {
      swirlEnergy = Math.min(2.2, Math.max(swirlEnergy, power || 1.35));
      swirlDir = impX >= 0 ? 1 : -1;
      swirlImpulseX = impX || (swirlDir * 95);
      swirlImpulseY = impY || -70;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        var dx = f.x - DOME_CX;
        var dy = f.y - DOME_CY;
        var dist = Math.max(12, Math.hypot(dx, dy));
        var tx = (-dy / dist) * swirlDir;
        var ty = (dx / dist) * swirlDir;
        var jitter = 0.65 + Math.random() * 0.75;
        f.vx += (tx * 115 + swirlImpulseX * 0.45) * jitter * 0.45;
        f.vy += (ty * 115 + swirlImpulseY * 0.45 - 38) * jitter * 0.45;
      }
      if (withSound !== false) {
        sfx('sparkle');
      }
    }

    function triggerGlobeShake() {
      viewport.classList.remove('xc-globe-shaking');
      void viewport.offsetWidth;
      viewport.classList.add('xc-globe-shaking');
      injectSwirl((Math.random() > 0.5 ? 1 : -1) * 130, -95, 1.65, true);
    }

    function drawSnowFrame(ts) {
      if (destroyed) return;
      var dt = lastFrameTs ? Math.min(0.05, Math.max(0.008, (ts - lastFrameTs) / 1000)) : 0.016;
      lastFrameTs = ts;

      var ctx = snowCanvas.getContext && snowCanvas.getContext('2d');
      if (ctx) {
        var scaleX = snowCanvas.width / 320;
        var scaleY = snowCanvas.height / 360;
        ctx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
        ctx.save();
        ctx.scale(scaleX, scaleY);

        ctx.beginPath();
        ctx.arc(DOME_CX, DOME_CY, DOME_R - 1.5, 0, Math.PI * 2);
        ctx.clip();

        swirlEnergy *= Math.pow(0.42, dt);

        for (var i = 0; i < flakes.length; i++) {
          var f = flakes[i];
          f.phase += f.wobble * dt;

          var dx = f.x - DOME_CX;
          var dy = f.y - DOME_CY;
          var dist = Math.max(8, Math.hypot(dx, dy));

          if (swirlEnergy > 0.02) {
            var tx = (-dy / dist) * swirlDir;
            var ty = (dx / dist) * swirlDir;
            f.vx += (tx * 155 * swirlEnergy - dx * 0.35 * swirlEnergy) * dt;
            f.vy += (ty * 155 * swirlEnergy - 26 * swirlEnergy) * dt;
          }

          // Glycerin fluid drag + soft gravity + flutter
          f.vx += Math.sin(f.phase) * 14 * dt;
          f.vy += 22 * dt;
          var drag = Math.pow(0.26, dt);
          f.vx *= drag;
          f.vy *= drag;

          f.x += f.vx * dt;
          f.y += f.vy * dt;

          // Constrain strictly inside circular glass dome (cx=160, cy=156, r=128)
          var ndx = f.x - DOME_CX;
          var ndy = f.y - DOME_CY;
          var nd = Math.hypot(ndx, ndy);
          if (nd > SNOW_R) {
            var nx = ndx / nd;
            var ny = ndy / nd;
            f.x = DOME_CX + nx * SNOW_R;
            f.y = DOME_CY + ny * SNOW_R;
            var vn = f.vx * nx + f.vy * ny;
            if (vn > 0) {
              f.vx -= 1.45 * vn * nx;
              f.vy -= 1.45 * vn * ny;
            }
            // Recycle gentle ambient snowfall when settled at base in calm state
            if (ny > 0.72 && swirlEnergy < 0.07 && i % 3 !== 0) {
              var topAng = -Math.PI * (0.2 + Math.random() * 0.6);
              var topRad = (SNOW_R - 8) * (0.45 + Math.random() * 0.5);
              f.x = DOME_CX + Math.cos(topAng) * topRad;
              f.y = DOME_CY + Math.sin(topAng) * topRad;
              f.vx = (Math.random() - 0.5) * 10;
              f.vy = 6 + Math.random() * 12;
            }
          }

          var twinkle = swirlEnergy > 0.12 ? (0.78 + 0.22 * Math.sin(f.phase * 3.2)) : 1;
          var alpha = Math.min(1, f.alpha * twinkle);
          ctx.fillStyle = 'rgba(255, 252, 245, ' + alpha.toFixed(3) + ')';

          if (f.crystal && f.r > 2.3) {
            ctx.save();
            ctx.translate(f.x, f.y);
            ctx.rotate(f.phase * 0.35);
            ctx.strokeStyle = 'rgba(255, 250, 235, ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 0.95;
            ctx.beginPath();
            ctx.moveTo(-f.r * 1.25, 0);
            ctx.lineTo(f.r * 1.25, 0);
            ctx.moveTo(0, -f.r * 1.25);
            ctx.lineTo(0, f.r * 1.25);
            ctx.moveTo(-f.r * 0.85, -f.r * 0.85);
            ctx.lineTo(f.r * 0.85, f.r * 0.85);
            ctx.moveTo(f.r * 0.85, -f.r * 0.85);
            ctx.lineTo(-f.r * 0.85, f.r * 0.85);
            ctx.stroke();
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Subtle glass dome inner specular highlight
        var gloss = ctx.createRadialGradient(118, 92, 8, 160, 156, DOME_R);
        gloss.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
        gloss.addColorStop(0.45, 'rgba(255, 255, 255, 0.02)');
        gloss.addColorStop(1, 'rgba(220, 235, 247, 0.06)');
        ctx.fillStyle = gloss;
        ctx.beginPath();
        ctx.arc(DOME_CX, DOME_CY, DOME_R - 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(drawSnowFrame);
      }
    }

    function totalDecorationCount() {
      return gd.ornaments.length + strands.length;
    }

    function renderGlobe() {
      syncStrandsToState();
      var viewDesign = gd;
      if (hiddenOrnId) {
        viewDesign = {
          ornaments: gd.ornaments.filter(function (o) { return o.id !== hiddenOrnId; }),
          garlandPoints: gd.garlandPoints,
          topper: gd.topper,
          baseColor: gd.baseColor,
          wishTag: gd.wishTag
        };
      }
      var svgMarkup = (XC.art && typeof XC.art.renderGlobeSVG === 'function')
        ? XC.art.renderGlobeSVG(viewDesign)
        : fallbackGlobeSVG(viewDesign);
      svgLayer.innerHTML = svgMarkup;
      updateIndicators();
    }

    function updateIndicators() {
      var modeNames = {
        ornaments: '🎀 挂奇趣挂件模式',
        garland: '💡 画星光灯串模式',
        style: '⭐ 树顶与铭牌模式',
        swirl: '❄️ 摇雪玩耍模式'
      };
      modePill.textContent = modeNames[activeTab] || '';
      decorStat.textContent = '挂件 ' + gd.ornaments.length + '/' + MAX_ORNAMENTS + ' · 灯串 ' + strands.length;

      if (activeTab === 'ornaments') {
        var selMeta = catalogMap[selectedOrnType] || catalog[0];
        hintText.textContent = '点选挂件再点小松树即可挂上，也可直接拖上树（拖出球外可取下）· 当前：' + (selMeta ? selMeta.label : '');
        countPill.textContent = gd.ornaments.length + ' / ' + MAX_ORNAMENTS;
      } else if (activeTab === 'garland') {
        hintText.textContent = '在水晶球小松树上滑动手指，画出亮晶晶的星光灯串～';
        countPill.textContent = strands.length + ' 条灯串';
      } else if (activeTab === 'style') {
        hintText.textContent = '挑选树顶徽章、松木底座色彩，并刻上专属圣诞心愿铭牌！';
        countPill.textContent = '专属定制';
      } else {
        hintText.textContent = '在玻璃球上快速划动手指或点「摇一摇」，搅动漫天星雪漩涡！';
        countPill.textContent = SNOW_COUNT + ' 片星雪';
      }
    }

    function wiggleOrnament(orn) {
      if (!orn) return;
      playOrnamentSound(orn.type, catalogMap);
      hiddenOrnId = orn.id;
      renderGlobe();

      var pop = document.createElement('div');
      pop.className = 'xc-globe-wiggle-pop';
      pop.style.left = ((orn.x / 320) * 100).toFixed(2) + '%';
      pop.style.top = ((orn.y / 360) * 100).toFixed(2) + '%';
      pop.innerHTML = getOrnamentSVG(orn.type);
      overlayFx.appendChild(pop);

      later(function () {
        if (pop.parentNode) pop.parentNode.removeChild(pop);
        if (hiddenOrnId === orn.id) {
          hiddenOrnId = null;
          renderGlobe();
        }
      }, 560);
    }

    function clampToTreeDome(vx, vy) {
      var cy = Math.max(60, Math.min(258, vy));
      var dx = vx - DOME_CX;
      var dy = cy - DOME_CY;
      var d = Math.hypot(dx, dy);
      var maxR = 112;
      var cx = vx;
      if (d > maxR) {
        cx = DOME_CX + (dx / d) * maxR;
        cy = DOME_CY + (dy / d) * maxR;
      }
      return { x: Math.round(cx), y: Math.round(cy) };
    }

    function isInsideDome(vx, vy, limitR) {
      var r = limitR || 122;
      return Math.hypot(vx - DOME_CX, vy - DOME_CY) <= r && vy >= 44 && vy <= 268;
    }

    function addOrnamentAt(type, vx, vy) {
      if (gd.ornaments.length >= MAX_ORNAMENTS) {
        sfx('tap');
        toast('小松树已经挂满 ' + MAX_ORNAMENTS + ' 个挂件啦，把挂件拖出球外即可取下～');
        return null;
      }
      var pos = clampToTreeDome(vx, vy);
      var orn = {
        id: 'o_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 9999),
        type: type,
        x: pos.x,
        y: pos.y,
        rot: Math.round((Math.random() - 0.5) * 16)
      };
      gd.ornaments.push(orn);
      saveState();
      renderGlobe();
      wiggleOrnament(orn);
      return orn;
    }

    function findOrnamentNear(vx, vy, radius) {
      var hitR = radius || 22;
      var best = null;
      var bestDist = hitR;
      for (var i = gd.ornaments.length - 1; i >= 0; i--) {
        var o = gd.ornaments[i];
        var d = Math.hypot(vx - o.x, vy - o.y);
        if (d <= bestDist) {
          best = o;
          bestDist = d;
        }
      }
      return best;
    }

    function renderActiveToolPanel() {
      toolBody.innerHTML = '';

      if (activeTab === 'ornaments') {
        var grid = document.createElement('div');
        grid.className = 'xc-globe-orn-grid';

        catalog.forEach(function (item) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'xc-globe-orn-btn' + (selectedOrnType === item.type ? ' is-selected' : '');
          btn.dataset.ornament = item.type;

          var icon = document.createElement('div');
          icon.className = 'xc-globe-orn-icon';
          icon.innerHTML = getOrnamentSVG(item.type);

          var name = document.createElement('span');
          name.className = 'xc-globe-orn-name';
          name.textContent = item.label;

          btn.appendChild(icon);
          btn.appendChild(name);

          btn.addEventListener('pointerdown', function (e) {
            e.preventDefault();
            selectedOrnType = item.type;
            var allBtns = grid.querySelectorAll('.xc-globe-orn-btn');
            for (var k = 0; k < allBtns.length; k++) {
              allBtns[k].classList.toggle('is-selected', allBtns[k] === btn);
            }
            updateIndicators();
            startPaletteDrag(e, item.type);
          });

          btn.addEventListener('click', function () {
            if (suppressNextPaletteClick) {
              suppressNextPaletteClick = false;
              return;
            }
            selectedOrnType = item.type;
            sfx('tap');
            renderActiveToolPanel();
            updateIndicators();
          });

          grid.appendChild(btn);
        });

        toolBody.appendChild(grid);
      } else if (activeTab === 'garland') {
        var desc = document.createElement('p');
        desc.style.margin = '0 0 10px';
        desc.style.fontSize = '13.5px';
        desc.style.lineHeight = '1.55';
        desc.style.color = 'var(--ink-soft, #6d6157)';
        desc.textContent = '✨ 用手指在左边的松树枝叶间轻轻划过，每隔一小段就会亮起一颗暖金星光灯泡，还会响起清脆的八音盒铃声哦！';

        var actions = document.createElement('div');
        actions.className = 'xc-globe-garland-actions';

        var undoBtn = document.createElement('button');
        undoBtn.type = 'button';
        undoBtn.className = 'xc-globe-sec-btn xc-globe-undo-garland';
        undoBtn.textContent = '↩️ 撤回一条灯串';
        undoBtn.disabled = strands.length === 0;
        undoBtn.addEventListener('click', function () {
          if (strands.length === 0) return;
          strands.pop();
          sfx('tap');
          renderGlobe();
          saveState();
          renderActiveToolPanel();
        });

        var clearGarlandBtn = document.createElement('button');
        clearGarlandBtn.type = 'button';
        clearGarlandBtn.className = 'xc-globe-sec-btn';
        clearGarlandBtn.textContent = '🧹 清空灯串';
        clearGarlandBtn.disabled = strands.length === 0;
        clearGarlandBtn.addEventListener('click', function () {
          if (strands.length === 0) return;
          strands = [];
          sfx('snowPoof');
          renderGlobe();
          saveState();
          renderActiveToolPanel();
        });

        actions.appendChild(undoBtn);
        actions.appendChild(clearGarlandBtn);
        toolBody.appendChild(desc);
        toolBody.appendChild(actions);
      } else if (activeTab === 'style') {
        // Topper selector
        var gTopper = document.createElement('div');
        gTopper.className = 'xc-globe-field-group';
        var lTopper = document.createElement('span');
        lTopper.className = 'xc-globe-field-label';
        lTopper.textContent = '1. 树顶星光徽章';
        var topperGrid = document.createElement('div');
        topperGrid.className = 'xc-globe-topper-grid';

        TOPPER_OPTIONS.forEach(function (opt) {
          var tBtn = document.createElement('button');
          tBtn.type = 'button';
          tBtn.className = 'xc-globe-topper-btn' + (gd.topper === opt.type ? ' is-selected' : '');
          tBtn.dataset.topper = opt.type;
          var icon = document.createElement('div');
          icon.className = 'xc-globe-topper-icon';
          icon.innerHTML = getTopperSVG(opt.type);
          var lbl = document.createElement('span');
          lbl.className = 'xc-globe-topper-name';
          lbl.textContent = opt.label;
          tBtn.appendChild(icon);
          tBtn.appendChild(lbl);
          tBtn.addEventListener('click', function () {
            gd.topper = opt.type;
            sfx('sparkle');
            saveState();
            renderGlobe();
            renderActiveToolPanel();
          });
          topperGrid.appendChild(tBtn);
        });
        gTopper.appendChild(lTopper);
        gTopper.appendChild(topperGrid);

        // Base color selector
        var gColor = document.createElement('div');
        gColor.className = 'xc-globe-field-group';
        var lColor = document.createElement('span');
        lColor.className = 'xc-globe-field-label';
        lColor.textContent = '2. 底座古典配色';
        var colorRow = document.createElement('div');
        colorRow.className = 'xc-globe-color-row';

        BASE_COLORS.forEach(function (c) {
          var cBtn = document.createElement('button');
          cBtn.type = 'button';
          cBtn.className = 'xc-globe-color-btn' + (gd.baseColor === c.id ? ' is-selected' : '');
          cBtn.dataset.baseColor = c.id;
          var dot = document.createElement('span');
          dot.className = 'xc-globe-color-dot';
          dot.style.background = c.swatch;
          dot.style.borderColor = c.rim;
          var txt = document.createElement('span');
          txt.textContent = c.label;
          cBtn.appendChild(dot);
          cBtn.appendChild(txt);
          cBtn.addEventListener('click', function () {
            gd.baseColor = c.id;
            sfx('tap');
            saveState();
            renderGlobe();
            renderActiveToolPanel();
          });
          colorRow.appendChild(cBtn);
        });
        gColor.appendChild(lColor);
        gColor.appendChild(colorRow);

        // Wish plaque presets + custom input
        var gWish = document.createElement('div');
        gWish.className = 'xc-globe-field-group';
        gWish.style.marginBottom = '2px';
        var lWish = document.createElement('span');
        lWish.className = 'xc-globe-field-label';
        lWish.textContent = '3. 黄铜铭牌镌刻心愿';
        var chips = document.createElement('div');
        chips.className = 'xc-globe-wish-chips';

        var wishInput = document.createElement('input');
        wishInput.type = 'text';
        wishInput.maxLength = 22;
        wishInput.className = 'xc-globe-wish-input';
        wishInput.placeholder = '输入短短的心愿铭牌（最多22字）…';
        wishInput.value = gd.wishTag || '';

        wishPresets.forEach(function (preset) {
          var chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'xc-globe-wish-chip' + (gd.wishTag === preset ? ' is-selected' : '');
          chip.textContent = preset;
          chip.addEventListener('click', function () {
            gd.wishTag = preset;
            wishInput.value = preset;
            sfx('bell', 4);
            saveState();
            renderGlobe();
            renderActiveToolPanel();
          });
          chips.appendChild(chip);
        });

        var inputRow = document.createElement('div');
        inputRow.className = 'xc-globe-wish-input-row';
        var applyBtn = document.createElement('button');
        applyBtn.type = 'button';
        applyBtn.className = 'xc-globe-sec-btn';
        applyBtn.textContent = '镌刻';

        function commitWishInput() {
          var val = wishInput.value.trim();
          if (!val) return;
          gd.wishTag = val.slice(0, 22);
          sfx('tap');
          saveState();
          renderGlobe();
          var allChips = chips.querySelectorAll('.xc-globe-wish-chip');
          for (var idx = 0; idx < allChips.length; idx++) {
            allChips[idx].classList.toggle('is-selected', allChips[idx].textContent === gd.wishTag);
          }
        }
        wishInput.addEventListener('input', commitWishInput);
        wishInput.addEventListener('change', commitWishInput);
        applyBtn.addEventListener('click', function () {
          commitWishInput();
          toast('已镌刻在水晶球铭牌上 ✨');
        });

        inputRow.appendChild(wishInput);
        inputRow.appendChild(applyBtn);
        gWish.appendChild(lWish);
        gWish.appendChild(chips);
        gWish.appendChild(inputRow);

        toolBody.appendChild(gTopper);
        toolBody.appendChild(gColor);
        toolBody.appendChild(gWish);
      } else {
        var swirlBox = document.createElement('div');
        swirlBox.innerHTML = '<p style="margin:0 0 12px;font-size:13.5px;line-height:1.6;color:var(--ink-soft,#6d6157);">' +
          '❄️ 用手指在水晶玻璃球上画圈或快速划过，130 片亮晶晶的雪花就会顺着你的指尖卷起梦幻雪暴漩涡！拿起 iPad 轻轻摇晃也可以哦～</p>';
        var bigSwirlBtn = document.createElement('button');
        bigSwirlBtn.type = 'button';
        bigSwirlBtn.className = 'xc-globe-sec-btn';
        bigSwirlBtn.textContent = '❄️ 掀起一场星光大飞雪！';
        bigSwirlBtn.addEventListener('click', triggerGlobeShake);
        swirlBox.appendChild(bigSwirlBtn);
        toolBody.appendChild(swirlBox);
      }
    }

    function setActiveTab(tabId) {
      activeTab = tabId;
      Object.keys(tabButtons).forEach(function (k) {
        tabButtons[k].classList.toggle('is-active', k === tabId);
      });
      renderActiveToolPanel();
      updateIndicators();
    }

    // Coordinate & Pointer Drag System (-36px upward finger offset on touch!)
    var dragSession = null;
    var ghostEl = null;
    var suppressNextPaletteClick = false;

    function pointerOffsetY(e) {
      if (!e || e.pointerType === 'mouse') return 0;
      if (e.pointerType === 'touch' || e.pointerType === 'pen') return 36;
      return 0;
    }

    function clientToViewBox(clientX, clientY) {
      var rect = viewport.getBoundingClientRect();
      var w = rect.width || 320;
      var h = rect.height || 360;
      return {
        x: ((clientX - rect.left) / w) * 320,
        y: ((clientY - rect.top) / h) * 360
      };
    }

    function removeGhost() {
      if (ghostEl && ghostEl.parentNode) {
        ghostEl.parentNode.removeChild(ghostEl);
      }
      ghostEl = null;
      dropRing.classList.remove('is-visible', 'is-remove');
    }

    function ensureGhost(type) {
      if (!ghostEl) {
        ghostEl = document.createElement('div');
        ghostEl.className = 'xc-globe-drag-ghost';
        document.body.appendChild(ghostEl);
      }
      ghostEl.innerHTML = getOrnamentSVG(type);
    }

    function updateGhostPosition(clientX, clientY, offsetY) {
      if (!ghostEl) return;
      var gy = clientY - offsetY;
      ghostEl.style.left = clientX + 'px';
      ghostEl.style.top = gy + 'px';

      var pt = clientToViewBox(clientX, gy);
      var inside = isInsideDome(pt.x, pt.y, 124);
      if (pt.x >= 0 && pt.x <= 320 && pt.y >= 0 && pt.y <= 360) {
        var pos = inside ? clampToTreeDome(pt.x, pt.y) : pt;
        dropRing.style.left = ((pos.x / 320) * 100).toFixed(2) + '%';
        dropRing.style.top = ((pos.y / 360) * 100).toFixed(2) + '%';
        dropRing.classList.add('is-visible');
        dropRing.classList.toggle('is-remove', !inside && dragSession && dragSession.kind === 'move-existing');
      } else {
        dropRing.classList.remove('is-visible');
      }
    }

    function startPaletteDrag(e, type) {
      dragSession = {
        kind: 'from-palette',
        pointerId: e.pointerId,
        type: type,
        startX: e.clientX,
        startY: e.clientY,
        offsetY: pointerOffsetY(e),
        moved: false
      };
    }

    function renderLiveGarlandPreview(points) {
      if (!points || points.length === 0) {
        liveGarlandSvg.innerHTML = '';
        return;
      }
      var poly = '';
      if (points.length >= 2) {
        var d = points.map(function (p, idx) {
          return (idx === 0 ? 'M' : 'L') + p.x + ' ' + p.y;
        }).join(' ');
        poly = '<path d="' + d + '" fill="none" stroke="#f6d57a" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 3"/>';
      }
      var bulbs = points.map(function (p, idx) {
        var c = idx % 3 === 0 ? '#ffe58f' : (idx % 3 === 1 ? '#ffd0a6' : '#fff6d6');
        return '<circle cx="' + p.x + '" cy="' + p.y + '" r="4.4" fill="' + c + '" stroke="#ffffff" stroke-width="1"/>';
      }).join('');
      liveGarlandSvg.innerHTML = poly + bulbs;
    }

    viewport.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      if (XC.audio && typeof XC.audio.unlock === 'function') {
        XC.audio.unlock();
      }
      var rawPt = clientToViewBox(e.clientX, e.clientY);

      if (activeTab === 'swirl') {
        dragSession = {
          kind: 'swirl',
          pointerId: e.pointerId,
          lastX: rawPt.x,
          lastY: rawPt.y,
          swirledSound: false
        };
        if (isInsideDome(rawPt.x, rawPt.y, 128)) {
          injectSwirl((rawPt.x - DOME_CX) * 0.8, -60, 0.9, true);
          dragSession.swirledSound = true;
        }
        return;
      }

      if (activeTab === 'garland') {
        if (!isInsideDome(rawPt.x, rawPt.y, 122)) {
          injectSwirl(50, -50, 0.7, true);
          return;
        }
        if (strands.length >= MAX_GARLANDS) {
          toast('小松树已经缠满 ' + MAX_GARLANDS + ' 条星光灯串啦，可先撤回一条再画哦～');
          sfx('tap');
          return;
        }
        var p0 = clampToTreeDome(rawPt.x, rawPt.y);
        dragSession = {
          kind: 'draw-garland',
          pointerId: e.pointerId,
          points: [p0]
        };
        sfx('bell', (bellNoteIdx++) % 8);
        lastBellAt = Date.now();
        renderLiveGarlandPreview(dragSession.points);
        return;
      }

      // Check if tapping or dragging an already-placed ornament (works in ornaments & style tabs)
      var hitOrn = findOrnamentNear(rawPt.x, rawPt.y, 23);
      if (hitOrn) {
        dragSession = {
          kind: 'move-existing',
          pointerId: e.pointerId,
          orn: hitOrn,
          startX: e.clientX,
          startY: e.clientY,
          offsetY: pointerOffsetY(e),
          moved: false
        };
        return;
      }

      // In Tab 1: tap-ornament-then-tap-tree placement (or swipe empty space to swirl)
      if (activeTab === 'ornaments' && isInsideDome(rawPt.x, rawPt.y, 122)) {
        dragSession = {
          kind: 'tap-tree-or-swirl',
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          lastVx: rawPt.x,
          lastVy: rawPt.y,
          swirled: false
        };
        return;
      }

      // Otherwise swipe swirls snow
      dragSession = {
        kind: 'swirl',
        pointerId: e.pointerId,
        lastX: rawPt.x,
        lastY: rawPt.y,
        swirledSound: false
      };
    });

    function onWindowPointerMove(e) {
      if (!dragSession) return;
      if (dragSession.pointerId !== undefined && e.pointerId !== undefined && e.pointerId !== dragSession.pointerId) {
        return;
      }

      if (dragSession.kind === 'from-palette') {
        var distP = Math.hypot(e.clientX - dragSession.startX, e.clientY - dragSession.startY);
        if (!dragSession.moved && distP > 7) {
          dragSession.moved = true;
          suppressNextPaletteClick = true;
          ensureGhost(dragSession.type);
        }
        if (dragSession.moved) {
          updateGhostPosition(e.clientX, e.clientY, dragSession.offsetY);
        }
        return;
      }

      if (dragSession.kind === 'move-existing') {
        var distM = Math.hypot(e.clientX - dragSession.startX, e.clientY - dragSession.startY);
        if (!dragSession.moved && distM > 7) {
          dragSession.moved = true;
          hiddenOrnId = dragSession.orn.id;
          renderGlobe();
          ensureGhost(dragSession.orn.type);
        }
        if (dragSession.moved) {
          updateGhostPosition(e.clientX, e.clientY, dragSession.offsetY);
        }
        return;
      }

      if (dragSession.kind === 'draw-garland') {
        var rawG = clientToViewBox(e.clientX, e.clientY);
        if (!isInsideDome(rawG.x, rawG.y, 122)) return;
        var clamped = clampToTreeDome(rawG.x, rawG.y);
        var pts = dragSession.points;
        var last = pts[pts.length - 1];
        var segDist = Math.hypot(clamped.x - last.x, clamped.y - last.y);
        while (segDist >= GARLAND_STEP && pts.length < 24) {
          var ratio = GARLAND_STEP / segDist;
          var nx = Math.round(last.x + (clamped.x - last.x) * ratio);
          var ny = Math.round(last.y + (clamped.y - last.y) * ratio);
          var nextPt = { x: nx, y: ny };
          pts.push(nextPt);
          last = nextPt;
          segDist = Math.hypot(clamped.x - last.x, clamped.y - last.y);
          var now = Date.now();
          if (now - lastBellAt >= 55) {
            sfx('bell', (bellNoteIdx++) % 8);
            lastBellAt = now;
          }
        }
        renderLiveGarlandPreview(pts);
        return;
      }

      if (dragSession.kind === 'tap-tree-or-swirl') {
        var movedPx = Math.hypot(e.clientX - dragSession.startX, e.clientY - dragSession.startY);
        var curPt = clientToViewBox(e.clientX, e.clientY);
        var dvx = curPt.x - dragSession.lastVx;
        var dvy = curPt.y - dragSession.lastVy;
        dragSession.lastVx = curPt.x;
        dragSession.lastVy = curPt.y;
        if (movedPx > 20) {
          injectSwirl(dvx * 8, dvy * 6, 1.25, !dragSession.swirled);
          dragSession.swirled = true;
        }
        return;
      }

      if (dragSession.kind === 'swirl') {
        var sPt = clientToViewBox(e.clientX, e.clientY);
        var sdx = sPt.x - dragSession.lastX;
        var sdy = sPt.y - dragSession.lastY;
        dragSession.lastX = sPt.x;
        dragSession.lastY = sPt.y;
        if (Math.hypot(sdx, sdy) > 2.5) {
          injectSwirl(sdx * 9, sdy * 7, 1.35, !dragSession.swirledSound);
          dragSession.swirledSound = true;
        }
      }
    }

    function onWindowPointerUp(e) {
      if (!dragSession) return;
      if (dragSession.pointerId !== undefined && e.pointerId !== undefined && e.pointerId !== dragSession.pointerId) {
        return;
      }
      var session = dragSession;
      dragSession = null;

      if (session.kind === 'from-palette') {
        removeGhost();
        if (session.moved) {
          var dropPt = clientToViewBox(e.clientX, e.clientY - session.offsetY);
          if (isInsideDome(dropPt.x, dropPt.y, 126)) {
            addOrnamentAt(session.type, dropPt.x, dropPt.y);
          }
        }
        return;
      }

      if (session.kind === 'move-existing') {
        removeGhost();
        if (!session.moved) {
          wiggleOrnament(session.orn);
        } else {
          hiddenOrnId = null;
          var targetPt = clientToViewBox(e.clientX, e.clientY - session.offsetY);
          if (Math.hypot(targetPt.x - DOME_CX, targetPt.y - DOME_CY) > DOME_R) {
            gd.ornaments = gd.ornaments.filter(function (o) { return o.id !== session.orn.id; });
            sfx('snowPoof');
            toast('已取下这枚挂件～');
            saveState();
            renderGlobe();
          } else {
            var clampedPos = clampToTreeDome(targetPt.x, targetPt.y);
            session.orn.x = clampedPos.x;
            session.orn.y = clampedPos.y;
            saveState();
            renderGlobe();
            wiggleOrnament(session.orn);
          }
        }
        return;
      }

      if (session.kind === 'draw-garland') {
        liveGarlandSvg.innerHTML = '';
        var pts = session.points;
        if (pts.length === 1) {
          // Single tap inside dome creates a charming 3-bulb mini fairy-light swag
          var c = pts[0];
          pts = [
            clampToTreeDome(c.x - 18, c.y - 3),
            c,
            clampToTreeDome(c.x + 18, c.y - 3)
          ];
        }
        if (pts.length >= 2) {
          strands.push(pts);
          saveState();
          renderGlobe();
          renderActiveToolPanel();
        }
        return;
      }

      if (session.kind === 'tap-tree-or-swirl') {
        if (!session.swirled && selectedOrnType) {
          var tapPt = clientToViewBox(e.clientX, e.clientY);
          if (isInsideDome(tapPt.x, tapPt.y, 124)) {
            addOrnamentAt(selectedOrnType, tapPt.x, tapPt.y);
          }
        }
      }
    }

    // Buttons: Shake, Random Inspiration, Clear, Complete Stamp CTA
    shakeBtn.addEventListener('click', function () {
      triggerGlobeShake();
    });

    var inspirationIndex = 0;
    inspireBtn.addEventListener('click', function () {
      var spots = [
        { x: 160, y: 88 },
        { x: 132, y: 122 },
        { x: 188, y: 124 },
        { x: 114, y: 162 },
        { x: 160, y: 158 },
        { x: 204, y: 164 },
        { x: 98, y: 204 },
        { x: 154, y: 208 },
        { x: 214, y: 204 }
      ];
      var offset = (inspirationIndex++) * 3;
      gd.ornaments = spots.map(function (sp, idx) {
        var meta = catalog[(idx + offset) % catalog.length];
        return {
          id: 'insp_' + idx + '_' + Date.now().toString(36),
          type: meta.type,
          x: sp.x + Math.round((Math.random() - 0.5) * 6),
          y: sp.y + Math.round((Math.random() - 0.5) * 5),
          rot: Math.round((Math.random() - 0.5) * 14)
        };
      });
      strands = [
        [{ x: 132, y: 94 }, { x: 148, y: 99 }, { x: 168, y: 99 }, { x: 186, y: 94 }],
        [{ x: 112, y: 136 }, { x: 134, y: 143 }, { x: 158, y: 145 }, { x: 182, y: 142 }, { x: 204, y: 135 }],
        [{ x: 92, y: 184 }, { x: 118, y: 193 }, { x: 146, y: 197 }, { x: 174, y: 196 }, { x: 202, y: 191 }, { x: 224, y: 182 }]
      ];
      var toppers = ['star', 'owl', 'vinyl', 'crown'];
      var bases = ['brass', 'berry', 'pine'];
      gd.topper = toppers[inspirationIndex % toppers.length];
      gd.baseColor = bases[inspirationIndex % bases.length];
      saveState();
      renderGlobe();
      renderActiveToolPanel();
      triggerGlobeShake();
      toast('✨ 已为你点亮一套北欧童话灵感装扮，还可以继续自由调整哦！');
    });

    clearBtn.addEventListener('click', function () {
      gd.ornaments = [];
      strands = [];
      hiddenOrnId = null;
      sfx('snowPoof');
      saveState();
      renderGlobe();
      renderActiveToolPanel();
      toast('已清空小松树，重新开始你的创意装扮吧～');
    });

    ctaBtn.addEventListener('click', function () {
      if (totalDecorationCount() < 2) {
        sfx('tap');
        ctaBtn.classList.remove('xc-globe-nudge');
        void ctaBtn.offsetWidth;
        ctaBtn.classList.add('xc-globe-nudge');
        toast('先给小松树挂上至少 2 个可爱的挂件或灯串吧～', 2400);
        return;
      }
      syncStrandsToState();
      saveState();
      injectSwirl(110, -85, 1.5, true);
      if (typeof XC.awardStamp === 'function') {
        XC.awardStamp('globe');
      }
    });

    // Optional iPad accelerometer shake listener
    var lastShakeAt = 0;
    function onDeviceMotion(ev) {
      var acc = ev && (ev.accelerationIncludingGravity || ev.acceleration);
      if (!acc) return;
      var mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
      if (mag > 22) {
        var now = Date.now();
        if (now - lastShakeAt > 800) {
          lastShakeAt = now;
          triggerGlobeShake();
        }
      }
    }

    function onWindowResize() {
      syncCanvasSize();
    }

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('pointermove', onWindowPointerMove);
      window.addEventListener('pointerup', onWindowPointerUp);
      window.addEventListener('pointercancel', onWindowPointerUp);
      window.addEventListener('resize', onWindowResize);
      window.addEventListener('devicemotion', onDeviceMotion);
    }

    setActiveTab('ornaments');
    renderGlobe();
    syncCanvasSize();
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(drawSnowFrame);
    } else {
      drawSnowFrame(16);
    }

    return function cleanup() {
      destroyed = true;
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
      timers.forEach(function (id) { clearTimeout(id); });
      timers.length = 0;
      removeGhost();
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('pointermove', onWindowPointerMove);
        window.removeEventListener('pointerup', onWindowPointerUp);
        window.removeEventListener('pointercancel', onWindowPointerUp);
        window.removeEventListener('resize', onWindowResize);
        window.removeEventListener('devicemotion', onDeviceMotion);
      }
    };
  };
})();
