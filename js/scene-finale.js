(function () {
  'use strict';

  var XC = (window.XC = window.XC || {});
  XC.scenes = XC.scenes || {};

  var STYLE_ID = 'xc-finale-styles';
  var DOME_CX = 160;
  var DOME_CY = 156;
  var DOME_R = 128;
  var SNOW_R = 124.5;

  var WISH_TAG_PRESETS = [
    '🌟 每天都开怀大笑',
    '🎨 画出超棒的作品',
    '🐾 和好朋友快乐玩耍',
    '🍰 尝遍奇妙甜点'
  ];

  function injectStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.xc-finale-scene {',
      '  position: relative;',
      '  width: 100%;',
      '  max-width: 1140px;',
      '  margin: 0 auto;',
      '  padding: 8px 16px calc(26px + env(safe-area-inset-bottom, 0px));',
      '  box-sizing: border-box;',
      '  color: var(--ink, #272220);',
      '}',
      '.xc-finale-sky-layer {',
      '  position: fixed;',
      '  inset: 0;',
      '  pointer-events: none;',
      '  overflow: hidden;',
      '  z-index: 45;',
      '}',
      /* Stage A: Love Actually Snowy London Doorstep Cue-Card Ceremony */
      '.xc-finale-doorstep {',
      '  position: relative;',
      '  max-width: 820px;',
      '  margin: 4px auto 0;',
      '  border-radius: 28px;',
      '  padding: 20px 18px 18px;',
      '  box-sizing: border-box;',
      '  overflow: hidden;',
      '  background: radial-gradient(ellipse at 50% 10%, rgba(228, 177, 83, 0.30) 0%, rgba(26, 44, 71, 0.94) 55%, rgba(16, 27, 46, 0.98) 100%);',
      '  border: 2px solid rgba(228, 177, 83, 0.42);',
      '  box-shadow: 0 22px 50px rgba(6, 11, 22, 0.56), inset 0 1px 0 rgba(255, 248, 232, 0.25);',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '}',
      '.xc-finale-door-arch {',
      '  position: absolute;',
      '  top: -12px;',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  width: min(460px, 86%);',
      '  height: 92px;',
      '  pointer-events: none;',
      '  opacity: 0.92;',
      '}',
      '.xc-finale-door-arch svg { width: 100%; height: 100%; display: block; }',
      '.xc-finale-door-top {',
      '  position: relative;',
      '  z-index: 2;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  margin-bottom: 12px;',
      '}',
      '.xc-finale-bgm-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 5px 12px;',
      '  border-radius: 999px;',
      '  background: rgba(251, 244, 228, 0.13);',
      '  border: 1px solid rgba(228, 177, 83, 0.42);',
      '  color: #fdf6e7;',
      '  font-size: 12.5px;',
      '  font-weight: 600;',
      '}',
      '.xc-finale-skip-link {',
      '  min-height: 38px;',
      '  padding: 5px 12px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(220, 235, 247, 0.30);',
      '  background: rgba(16, 27, 46, 0.45);',
      '  color: var(--frost, #dcebf7);',
      '  font-size: 12.5px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '}',
      '.xc-finale-stage-row {',
      '  position: relative;',
      '  z-index: 2;',
      '  display: grid;',
      '  grid-template-columns: 92px minmax(0, 1fr) 92px;',
      '  align-items: end;',
      '  gap: 10px;',
      '  margin: 12px 0 16px;',
      '}',
      '@media (max-width: 620px) {',
      '  .xc-finale-stage-row {',
      '    grid-template-columns: 58px minmax(0, 1fr) 58px;',
      '    gap: 4px;',
      '  }',
      '}',
      '.xc-finale-messenger {',
      '  width: 100%;',
      '  max-width: 96px;',
      '  justify-self: center;',
      '  filter: drop-shadow(0 10px 16px rgba(6, 12, 24, 0.48));',
      '  transition: transform 0.28s ease;',
      '}',
      '.xc-finale-messenger svg { width: 100%; height: auto; display: block; }',
      '.xc-finale-stack-wrap {',
      '  position: relative;',
      '  perspective: 1100px;',
      '  width: 100%;',
      '  max-width: 520px;',
      '  margin: 0 auto;',
      '  padding: 8px 4px 12px;',
      '  box-sizing: border-box;',
      '}',
      '.xc-finale-card-back {',
      '  position: absolute;',
      '  inset: 10px 8px 10px;',
      '  border-radius: 18px;',
      '  background: var(--paper-warm, #f3e6cb);',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  box-shadow: 0 8px 20px rgba(8, 13, 24, 0.28);',
      '  pointer-events: none;',
      '}',
      '.xc-finale-card-back.is-b1 { transform: rotate(1.7deg) translate(4px, 5px); }',
      '.xc-finale-card-back.is-b2 { transform: rotate(-1.5deg) translate(-3px, 9px); opacity: 0.85; }',
      '.xc-finale-cue-card {',
      '  position: relative;',
      '  min-height: 238px;',
      '  padding: 26px 26px 22px;',
      '  border-radius: 18px;',
      '  background: var(--paper, #fbf4e4);',
      '  background-image: linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(243,230,203,0.28) 100%);',
      '  border: 2px solid var(--paper-line, #decba6);',
      '  box-shadow: 0 16px 36px rgba(7, 12, 23, 0.42), inset 0 0 0 4px rgba(255, 252, 245, 0.72), inset 0 0 0 5.5px rgba(228, 177, 83, 0.35);',
      '  display: flex;',
      '  flex-direction: column;',
      '  justify-content: center;',
      '  align-items: center;',
      '  text-align: center;',
      '  cursor: pointer;',
      '  touch-action: none;',
      '  box-sizing: border-box;',
      '}',
      '@media (max-width: 600px) {',
      '  .xc-finale-cue-card { min-height: 214px; padding: 22px 16px 18px; }',
      '}',
      '.xc-finale-card-stamp {',
      '  position: absolute;',
      '  top: 11px;',
      '  right: 15px;',
      '  font-size: 11.5px;',
      '  font-weight: 800;',
      '  letter-spacing: 0.8px;',
      '  color: var(--brass-dark, #b98529);',
      '}',
      '.xc-finale-card-pin {',
      '  position: absolute;',
      '  top: 12px;',
      '  left: 16px;',
      '  font-size: 12px;',
      '  color: var(--berry, #c84b47);',
      '  opacity: 0.85;',
      '}',
      '.xc-finale-card-kicker {',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  letter-spacing: 1px;',
      '  color: var(--brass-dark, #b98529);',
      '  margin-bottom: 8px;',
      '}',
      '.xc-finale-card-en {',
      '  font-family: Georgia, "Times New Roman", serif;',
      '  font-style: italic;',
      '  font-size: 23px;',
      '  font-weight: 700;',
      '  color: var(--berry-dark, #9c3330);',
      '  margin-bottom: 10px;',
      '}',
      '.xc-finale-card-text {',
      '  font-size: 20px;',
      '  line-height: 1.65;',
      '  font-weight: 800;',
      '  color: var(--ink, #272220);',
      '  white-space: pre-line;',
      '  max-width: 440px;',
      '}',
      '@media (max-width: 600px) {',
      '  .xc-finale-card-text { font-size: 17.5px; }',
      '  .xc-finale-card-en { font-size: 20px; }',
      '}',
      '.xc-finale-card-text.is-custom {',
      '  font-size: 18.5px;',
      '  color: var(--pine-dark, #1f4c3b);',
      '  padding: 10px 14px;',
      '  border-radius: 12px;',
      '  background: rgba(228, 177, 83, 0.14);',
      '  border: 1px dashed rgba(185, 133, 41, 0.45);',
      '}',
      '.xc-finale-card-tap-tip {',
      '  margin-top: 14px;',
      '  font-size: 12px;',
      '  color: var(--ink-soft, #6d6157);',
      '  opacity: 0.85;',
      '}',
      '.xc-finale-card-dropping {',
      '  position: absolute;',
      '  inset: 8px 4px 12px;',
      '  z-index: 6;',
      '  pointer-events: none;',
      '  transform-origin: 50% 90%;',
      '  animation: xcCueCardDrop 0.46s cubic-bezier(0.32, 0.04, 0.62, 0.98) forwards;',
      '}',
      '@keyframes xcCueCardDrop {',
      '  0% { transform: translateY(0) rotateX(0deg) rotateZ(0deg); opacity: 1; }',
      '  45% { transform: translateY(38px) rotateX(-16deg) rotateZ(-3.5deg); opacity: 0.92; }',
      '  100% { transform: translateY(135px) rotateX(-34deg) rotateZ(-7deg); opacity: 0; }',
      '}',
      '.xc-finale-controls {',
      '  position: relative;',
      '  z-index: 2;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  gap: 10px;',
      '}',
      '.xc-finale-dots {',
      '  display: flex;',
      '  gap: 7px;',
      '}',
      '.xc-finale-dot {',
      '  width: 8px;',
      '  height: 8px;',
      '  border-radius: 50%;',
      '  background: rgba(251, 244, 228, 0.25);',
      '  transition: all 0.2s ease;',
      '}',
      '.xc-finale-dot.is-active {',
      '  width: 22px;',
      '  border-radius: 999px;',
      '  background: var(--brass, #e4b153);',
      '}',
      '.xc-finale-dot.is-done { background: rgba(228, 177, 83, 0.62); }',
      '.xc-finale-next-btn {',
      '  min-height: 52px;',
      '  min-width: 256px;',
      '  padding: 11px 24px;',
      '  border-radius: 999px;',
      '  border: 2px solid var(--brass, #e4b153);',
      '  background: linear-gradient(180deg, #f8dca0, var(--brass, #e4b153));',
      '  color: var(--ink, #272220);',
      '  font-size: 16px;',
      '  font-weight: 800;',
      '  cursor: pointer;',
      '  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.32);',
      '  transition: transform 0.12s ease;',
      '  touch-action: manipulation;',
      '}',
      '.xc-finale-next-btn:active { transform: scale(0.97); }',

      /* Stage B: Two-Page Keepsake Christmas Card */
      '.xc-finale-keepsake-wrap {',
      '  animation: xcKeepsakeOpen 0.55s cubic-bezier(0.22, 1, 0.36, 1);',
      '}',
      '@keyframes xcKeepsakeOpen {',
      '  0% { opacity: 0; transform: translateY(14px) scale(0.97); }',
      '  100% { opacity: 1; transform: translateY(0) scale(1); }',
      '}',
      '.xc-finale-book {',
      '  position: relative;',
      '  display: grid;',
      '  grid-template-columns: 1fr;',
      '  background: var(--paper, #fbf4e4);',
      '  border: 2.5px solid var(--brass-dark, #b98529);',
      '  border-radius: 26px;',
      '  box-shadow: 0 24px 56px rgba(6, 11, 22, 0.52), inset 0 0 0 5px rgba(255, 251, 242, 0.85);',
      '  overflow: hidden;',
      '}',
      '@media (min-width: 820px) {',
      '  .xc-finale-book {',
      '    grid-template-columns: minmax(300px, 43%) minmax(360px, 57%);',
      '  }',
      '}',
      '.xc-finale-page-left {',
      '  position: relative;',
      '  padding: 20px 18px 18px;',
      '  background: radial-gradient(circle at 50% 40%, #203759 0%, #121f36 85%);',
      '  color: #fdf6e7;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  border-bottom: 2px solid rgba(228, 177, 83, 0.35);',
      '}',
      '@media (min-width: 820px) {',
      '  .xc-finale-page-left {',
      '    border-bottom: none;',
      '    border-right: 2px solid rgba(228, 177, 83, 0.42);',
      '    box-shadow: inset -12px 0 22px rgba(5, 10, 20, 0.32);',
      '  }',
      '}',
      '.xc-finale-left-badge {',
      '  font-size: 13px;',
      '  font-weight: 800;',
      '  letter-spacing: 0.8px;',
      '  color: var(--brass, #e4b153);',
      '  padding: 4px 13px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(228, 177, 83, 0.45);',
      '  background: rgba(251, 244, 228, 0.08);',
      '}',
      '.xc-finale-globe-stage {',
      '  position: relative;',
      '  width: 100%;',
      '  max-width: 318px;',
      '  aspect-ratio: 320 / 360;',
      '  margin: 6px auto;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '}',
      '.xc-finale-globe-svg, .xc-finale-globe-canvas {',
      '  position: absolute;',
      '  inset: 0;',
      '  width: 100%;',
      '  height: 100%;',
      '}',
      '.xc-finale-globe-svg svg { width: 100%; height: 100%; display: block; }',
      '.xc-finale-globe-canvas { pointer-events: none; }',
      '.xc-finale-globe-tip {',
      '  font-size: 12px;',
      '  color: var(--frost, #dcebf7);',
      '  opacity: 0.88;',
      '  margin-bottom: 8px;',
      '}',
      '.xc-finale-stamps-strip {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 10px;',
      '  width: 100%;',
      '  padding-top: 8px;',
      '  border-top: 1px dashed rgba(228, 177, 83, 0.30);',
      '}',
      '.xc-finale-stamp-slot {',
      '  width: 54px;',
      '  height: 62px;',
      '}',
      '.xc-finale-stamp-slot svg { width: 100%; height: 100%; display: block; }',

      '.xc-finale-page-right {',
      '  padding: 22px 22px 20px;',
      '  background: var(--paper, #fbf4e4);',
      '  background-image: radial-gradient(rgba(222, 203, 166, 0.25) 1px, transparent 0);',
      '  background-size: 18px 18px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  justify-content: space-between;',
      '  gap: 16px;',
      '}',
      '@media (max-width: 600px) {',
      '  .xc-finale-page-right { padding: 18px 15px 16px; }',
      '}',
      '.xc-finale-letter {',
      '  position: relative;',
      '  padding: 18px 18px 16px;',
      '  border-radius: 18px;',
      '  background: #fffdf8;',
      '  border: 1.5px solid var(--brass, #e4b153);',
      '  box-shadow: inset 0 0 0 3px var(--paper, #fbf4e4), inset 0 0 0 4px rgba(228, 177, 83, 0.35);',
      '}',
      '.xc-finale-salutation {',
      '  margin: 0 0 8px;',
      '  font-size: 19px;',
      '  font-weight: 800;',
      '  color: var(--berry-dark, #9c3330);',
      '}',
      '.xc-finale-letter-body {',
      '  margin: 0;',
      '  font-size: 14.5px;',
      '  line-height: 1.72;',
      '  color: var(--ink, #272220);',
      '}',
      '.xc-finale-letter-body p { margin: 0 0 8px; }',
      '.xc-finale-custom-ps {',
      '  margin-top: 10px;',
      '  padding: 9px 12px;',
      '  border-radius: 11px;',
      '  background: rgba(228, 177, 83, 0.15);',
      '  border-left: 3px solid var(--berry, #c84b47);',
      '  font-size: 14px;',
      '  font-weight: 700;',
      '  color: var(--ink, #272220);',
      '  white-space: pre-line;',
      '}',
      '.xc-finale-signoff {',
      '  margin-top: 10px;',
      '  text-align: right;',
      '  font-size: 15px;',
      '  font-weight: 800;',
      '  color: var(--pine-dark, #1f4c3b);',
      '}',

      /* Starlight Sky-Lantern Wish Mini-Toy */
      '.xc-finale-lantern-toy {',
      '  padding: 14px 15px;',
      '  border-radius: 18px;',
      '  background: linear-gradient(180deg, #1b2f4d, #132138);',
      '  border: 1.5px solid rgba(228, 177, 83, 0.48);',
      '  color: #fdf6e7;',
      '}',
      '.xc-finale-toy-head {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  margin-bottom: 9px;',
      '}',
      '.xc-finale-toy-title {',
      '  margin: 0;',
      '  font-size: 15px;',
      '  font-weight: 800;',
      '  color: #ffe49c;',
      '}',
      '.xc-finale-wish-counter {',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  color: var(--frost, #dcebf7);',
      '  padding: 2px 9px;',
      '  border-radius: 999px;',
      '  background: rgba(255, 255, 255, 0.1);',
      '}',
      '.xc-finale-wish-tags {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '  margin-bottom: 9px;',
      '}',
      '.xc-finale-wish-tag {',
      '  min-height: 38px;',
      '  padding: 5px 11px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(228, 177, 83, 0.42);',
      '  background: rgba(251, 244, 228, 0.11);',
      '  color: #fdf6e7;',
      '  font-size: 12.5px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '}',
      '.xc-finale-wish-tag.is-selected {',
      '  background: var(--brass, #e4b153);',
      '  border-color: #ffe59e;',
      '  color: var(--ink, #272220);',
      '}',
      '.xc-finale-launch-row {',
      '  display: flex;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.xc-finale-wish-input {',
      '  flex: 1;',
      '  min-width: 170px;',
      '  min-height: 46px;',
      '  padding: 8px 12px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid rgba(228, 177, 83, 0.45);',
      '  background: rgba(255, 253, 248, 0.95);',
      '  color: var(--ink, #272220);',
      '  font-size: 16px;',
      '  box-sizing: border-box;',
      '}',
      '.xc-finale-launch-btn {',
      '  min-height: 48px;',
      '  padding: 10px 18px;',
      '  border-radius: 13px;',
      '  border: 1.5px solid #ffd875;',
      '  background: linear-gradient(180deg, #f7c969, #d99b2e);',
      '  color: var(--ink, #272220);',
      '  font-size: 14.5px;',
      '  font-weight: 800;',
      '  cursor: pointer;',
      '  box-shadow: 0 6px 16px rgba(228, 177, 83, 0.32);',
      '  touch-action: manipulation;',
      '}',
      '.xc-finale-launch-btn:active { transform: scale(0.96); }',

      /* Floating Glowing Sky Lantern */
      '.xc-finale-floating-lantern {',
      '  position: absolute;',
      '  bottom: -110px;',
      '  width: 118px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  pointer-events: none;',
      '  filter: drop-shadow(0 0 18px rgba(255, 198, 88, 0.72));',
      '  animation: xcLanternRise 7.2s cubic-bezier(0.22, 0.55, 0.38, 0.98) forwards;',
      '}',
      '.xc-finale-floating-lantern svg { width: 72px; height: 84px; display: block; }',
      '.xc-finale-lantern-ribbon {',
      '  margin-top: -3px;',
      '  padding: 3px 9px;',
      '  border-radius: 8px;',
      '  background: rgba(200, 75, 71, 0.92);',
      '  border: 1px solid #ffd984;',
      '  color: #fffdf7;',
      '  font-size: 11.5px;',
      '  font-weight: 700;',
      '  white-space: nowrap;',
      '  max-width: 160px;',
      '  overflow: hidden;',
      '  text-overflow: ellipsis;',
      '}',
      '@keyframes xcLanternRise {',
      '  0% { transform: translateY(0) translateX(0) scale(0.85); opacity: 0; }',
      '  10% { opacity: 1; }',
      '  55% { transform: translateY(-54vh) translateX(18px) scale(1.02); opacity: 0.98; }',
      '  100% { transform: translateY(-112vh) translateX(-16px) scale(0.76); opacity: 0; }',
      '}',

      /* Bottom Action Bar */
      '.xc-finale-actions-bar {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 8px;',
      '  margin-top: 14px;',
      '}',
      '.xc-finale-act-btn {',
      '  min-height: 46px;',
      '  padding: 8px 14px;',
      '  border-radius: 14px;',
      '  border: 1.5px solid rgba(228, 177, 83, 0.45);',
      '  background: rgba(251, 244, 228, 0.94);',
      '  color: var(--ink, #272220);',
      '  font-size: 13.5px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  touch-action: manipulation;',
      '  box-shadow: 0 4px 12px rgba(8, 14, 26, 0.24);',
      '}',
      '.xc-finale-act-btn.is-discreet {',
      '  background: rgba(26, 44, 71, 0.72);',
      '  border-color: rgba(220, 235, 247, 0.32);',
      '  color: var(--frost, #dcebf7);',
      '  font-size: 12.5px;',
      '}',

      /* Customizer Share Link Modal */
      '.xc-finale-modal-backdrop {',
      '  position: fixed;',
      '  inset: 0;',
      '  background: rgba(10, 17, 30, 0.72);',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 16px;',
      '  z-index: 120;',
      '  box-sizing: border-box;',
      '}',
      '.xc-finale-modal {',
      '  width: 100%;',
      '  max-width: 460px;',
      '  background: var(--paper, #fbf4e4);',
      '  border: 2px solid var(--brass, #e4b153);',
      '  border-radius: 22px;',
      '  padding: 20px;',
      '  box-sizing: border-box;',
      '  color: var(--ink, #272220);',
      '  box-shadow: 0 24px 50px rgba(0, 0, 0, 0.5);',
      '}',
      '.xc-finale-modal h3 {',
      '  margin: 0 0 6px;',
      '  font-size: 18px;',
      '}',
      '.xc-finale-modal-field {',
      '  margin-bottom: 11px;',
      '}',
      '.xc-finale-modal-field label {',
      '  display: block;',
      '  font-size: 12.5px;',
      '  font-weight: 800;',
      '  margin-bottom: 4px;',
      '  color: var(--ink-soft, #6d6157);',
      '}',
      '.xc-finale-modal-field input, .xc-finale-modal-field textarea {',
      '  width: 100%;',
      '  padding: 9px 11px;',
      '  border-radius: 11px;',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  background: #fffdf9;',
      '  color: var(--ink, #272220);',
      '  font-size: 16px;',
      '  box-sizing: border-box;',
      '  font-family: inherit;',
      '}',
      '.xc-finale-modal-btns {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  justify-content: flex-end;',
      '  gap: 8px;',
      '  margin-top: 12px;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function sfx(name, param) {
    if (XC.audio && typeof XC.audio.sfx === 'function') {
      XC.audio.sfx(name, param);
    }
  }

  function playTrack(id, fadeMs) {
    if (XC.audio && typeof XC.audio.playTrack === 'function') {
      XC.audio.playTrack(id, fadeMs);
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

  function doorstepArchSVG() {
    return '<svg viewBox="0 0 460 96" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<radialGradient id="xcDoorGlow" cx="50%" cy="35%" r="55%">' +
      '<stop offset="0%" stop-color="#ffe7a8" stop-opacity="0.92"/>' +
      '<stop offset="65%" stop-color="#e4b153" stop-opacity="0.32"/>' +
      '<stop offset="100%" stop-color="#101b2e" stop-opacity="0"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<ellipse cx="230" cy="36" rx="200" ry="56" fill="url(#xcDoorGlow)"/>' +
      '<path d="M90,82 A140,72 0 0,1 370,82 Z" fill="rgba(255, 224, 150, 0.22)" stroke="rgba(228,177,83,0.55)" stroke-width="2"/>' +
      '<line x1="230" y1="18" x2="230" y2="82" stroke="rgba(228,177,83,0.45)" stroke-width="1.5"/>' +
      '<line x1="155" y1="34" x2="230" y2="82" stroke="rgba(228,177,83,0.4)" stroke-width="1.4"/>' +
      '<line x1="305" y1="34" x2="230" y2="82" stroke="rgba(228,177,83,0.4)" stroke-width="1.4"/>' +
      '<circle cx="230" cy="54" r="16" fill="none" stroke="#2e6a54" stroke-width="7"/>' +
      '<circle cx="230" cy="38" r="3.2" fill="#c84b47"/>' +
      '<circle cx="225" cy="40" r="2.6" fill="#e58f8a"/>' +
      '<circle cx="235" cy="40" r="2.6" fill="#c84b47"/>' +
      '</svg>';
  }

  function skyLanternSVG() {
    return '<svg viewBox="0 0 72 84" xmlns="http://www.w3.org/2000/svg">' +
      '<defs>' +
      '<radialGradient id="xcLanternCore" cx="50%" cy="62%" r="54%">' +
      '<stop offset="0%" stop-color="#fffbe6"/>' +
      '<stop offset="45%" stop-color="#ffd470"/>' +
      '<stop offset="100%" stop-color="#d97b29"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<path d="M18,22 C16,10 56,10 54,22 L60,54 C61,63 50,68 36,68 C22,68 11,63 12,54 Z" fill="url(#xcLanternCore)" stroke="#ffe9a8" stroke-width="1.8"/>' +
      '<path d="M27,13 C26,34 26,52 29,67" fill="none" stroke="rgba(185,95,32,0.38)" stroke-width="1.2"/>' +
      '<path d="M45,13 C46,34 46,52 43,67" fill="none" stroke="rgba(185,95,32,0.38)" stroke-width="1.2"/>' +
      '<ellipse cx="36" cy="66" rx="14" ry="3.5" fill="#9c3330" stroke="#ffd984" stroke-width="1.2"/>' +
      '<circle cx="36" cy="58" r="5.5" fill="#fffdf2" opacity="0.9"/>' +
      '<line x1="36" y1="69" x2="36" y2="82" stroke="#ffd984" stroke-width="1.6"/>' +
      '</svg>';
  }

  function buildCueCards(recipient, sender, customNote) {
    var cards = [
      {
        kicker: 'LOVE ACTUALLY · 雪夜门前第一张纸卡',
        text: '嘘……先别出声。\n听，八音盒正在放《真爱至上》的曲子呢。'
      },
      {
        kicker: '圣诞夜的秘密传统',
        text: '在圣诞夜，那部电影里的人会举起一叠白色纸卡，\n说出平时藏在心底的话。'
      },
      {
        kicker: '星光邮差专递',
        text: '所以今晚，爸爸也拜托小企鹅和雪鸮信使，\n穿过飘雪的星光小街，把这叠纸卡送到你面前——'
      },
      {
        kicker: '关于长大的一点一滴',
        text: '这一年里，看着' + recipient + '一点点长大，\n学会了新本领，勇敢去尝试，偶尔也有可爱的小迷糊……'
      },
      {
        kicker: '藏在心底的话',
        text: '有好多好多个瞬间，爸爸都在心里悄悄想——'
      },
      {
        kicker: 'TO ' + recipient.toUpperCase(),
        enLead: 'To me, you are wonderful.',
        text: '在我心里，' + recipient + '就是全世界最棒、最有趣、最独一无二的小孩。'
      }
    ];

    if (customNote && customNote.trim()) {
      cards.push({
        kicker: '✦ 悄悄写给' + recipient + '的专属寄语 ✦',
        text: customNote.trim(),
        isCustom: true
      });
    }

    var lovingSender = /^永远/.test(sender)
      ? sender
      : (/^爱你的/.test(sender) ? ('永远' + sender) : ('永远爱你的' + sender));

    cards.push({
      kicker: 'MERRY CHRISTMAS · 2026',
      text: '圣诞快乐，亲爱的' + recipient + '！\n愿你的每一天都有音乐、热可可、亮晶晶的好奇心，\n和' + lovingSender + ' ✨'
    });

    return cards;
  }

  function buildEffectiveGlobeDesign(recipient) {
    var gd = (XC.state && XC.state.globeDesign) || {};
    var hasOrnaments = Array.isArray(gd.ornaments) && gd.ornaments.length > 0;
    var hasGarlands = Array.isArray(gd.garlandPoints) && gd.garlandPoints.length > 0;
    if (hasOrnaments || hasGarlands) {
      return gd;
    }

    // Museum-grade non-mutating fallback if someone skipped straight to Finale
    var fallbackNested = [
      [{ x: 132, y: 94 }, { x: 148, y: 99 }, { x: 168, y: 99 }, { x: 186, y: 94 }],
      [{ x: 112, y: 136 }, { x: 134, y: 143 }, { x: 158, y: 145 }, { x: 182, y: 142 }, { x: 204, y: 135 }],
      [{ x: 92, y: 184 }, { x: 118, y: 193 }, { x: 146, y: 197 }, { x: 174, y: 196 }, { x: 202, y: 191 }, { x: 224, y: 182 }]
    ];

    var useFlat = false;
    if (XC.art && typeof XC.art.renderGlobeSVG === 'function') {
      try {
        var emptyTest = XC.art.renderGlobeSVG({ ornaments: [], garlandPoints: [], topper: 'star', baseColor: 'brass', wishTag: '' });
        var nestedTest = XC.art.renderGlobeSVG({ ornaments: [], garlandPoints: fallbackNested, topper: 'star', baseColor: 'brass', wishTag: '' });
        if (!nestedTest || nestedTest === emptyTest || nestedTest.indexOf('NaN') !== -1) {
          useFlat = true;
        }
      } catch (err) {
        useFlat = false;
      }
    }

    var garlands = fallbackNested;
    if (useFlat) {
      garlands = [];
      fallbackNested.forEach(function (s) {
        s.forEach(function (p) { garlands.push({ x: p.x, y: p.y }); });
      });
    }

    return {
      ornaments: [
        { id: 'fb1', type: 'skiPenguin', x: 132, y: 124, rot: -6 },
        { id: 'fb2', type: 'vinyl', x: 188, y: 122, rot: 7 },
        { id: 'fb3', type: 'frenchHorn', x: 158, y: 160, rot: -4 },
        { id: 'fb4', type: 'lantern', x: 112, y: 164, rot: 5 },
        { id: 'fb5', type: 'octopusMini', x: 204, y: 164, rot: -6 },
        { id: 'fb6', type: 'cocoaMug', x: 160, y: 88, rot: 4 },
        { id: 'fb7', type: 'moonStar', x: 122, y: 206, rot: -3 },
        { id: 'fb8', type: 'gingerAstro', x: 194, y: 206, rot: 6 }
      ],
      garlandPoints: garlands,
      topper: gd.topper || 'star',
      baseColor: gd.baseColor || 'brass',
      wishTag: (gd.wishTag && gd.wishTag.trim()) ? gd.wishTag : ('愿' + recipient + '勇敢快乐·闪闪发光')
    };
  }

  function fallbackKeepsakeGlobeSVG(design) {
    return '<svg viewBox="0 0 320 360" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="160" cy="156" r="128" fill="#172a46" stroke="#dcebf7" stroke-width="3"/>' +
      '<polygon points="160,58 88,248 232,248" fill="#2e6a54"/>' +
      '<rect x="54" y="276" width="212" height="58" rx="16" fill="#d6a043"/>' +
      '<text x="160" y="310" text-anchor="middle" font-size="11" fill="#272220">' +
      String(design.wishTag || '').replace(/[<>&"]/g, '') + '</text>' +
      '</svg>';
  }

  XC.scenes.finale = function (containerEl) {
    injectStyles();
    if (!containerEl) return function () {};

    XC.state = XC.state || {};
    if (typeof XC.state.wishesLaunched !== 'number') {
      XC.state.wishesLaunched = 0;
    }

    var destroyed = false;
    var rafId = null;
    var timers = [];
    var activeModal = null;
    var stage = 'cuecards'; // 'cuecards' | 'keepsake'
    var cardIndex = 0;
    var selectedWish = WISH_TAG_PRESETS[0];

    function later(fn, ms) {
      var id = setTimeout(function () {
        if (!destroyed) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    // Crossfade smoothly to Craig Armstrong's Glasgow Love Theme on Finale entry
    playTrack('glasgow_love', 900);

    containerEl.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'xc-finale-scene';

    var skyLayer = document.createElement('div');
    skyLayer.className = 'xc-finale-sky-layer';

    var stageHost = document.createElement('div');
    root.appendChild(stageHost);
    root.appendChild(skyLayer);
    containerEl.appendChild(root);

    // Keepsake globe snow animation state
    var keepsakeCanvas = null;
    var keepsakeFlakes = [];
    var keepsakeSwirl = 0.35;
    var lastTs = 0;

    function initKeepsakeFlakes() {
      keepsakeFlakes = [];
      for (var i = 0; i < 92; i++) {
        var ang = Math.random() * Math.PI * 2;
        var rad = Math.sqrt(Math.random()) * (SNOW_R - 4);
        keepsakeFlakes.push({
          x: DOME_CX + Math.cos(ang) * rad,
          y: DOME_CY + Math.sin(ang) * rad,
          vx: (Math.random() - 0.5) * 12,
          vy: 7 + Math.random() * 14,
          r: 1.2 + Math.random() * 2.1,
          alpha: 0.45 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function swirlKeepsakeGlobe() {
      keepsakeSwirl = 1.45;
      for (var i = 0; i < keepsakeFlakes.length; i++) {
        var f = keepsakeFlakes[i];
        var dx = f.x - DOME_CX;
        var dy = f.y - DOME_CY;
        var dist = Math.max(10, Math.hypot(dx, dy));
        f.vx += (-dy / dist) * 65 + (Math.random() - 0.5) * 35;
        f.vy += (dx / dist) * 65 - 32;
      }
      sfx('sparkle');
      later(function () { sfx('bell', 4); }, 120);
    }

    function tickKeepsakeSnow(ts) {
      if (destroyed) return;
      var dt = lastTs ? Math.min(0.05, Math.max(0.008, (ts - lastTs) / 1000)) : 0.016;
      lastTs = ts;

      if (stage === 'keepsake' && keepsakeCanvas) {
        var ctx = keepsakeCanvas.getContext && keepsakeCanvas.getContext('2d');
        if (ctx) {
          var sx = keepsakeCanvas.width / 320;
          var sy = keepsakeCanvas.height / 360;
          ctx.clearRect(0, 0, keepsakeCanvas.width, keepsakeCanvas.height);
          ctx.save();
          ctx.scale(sx, sy);
          ctx.beginPath();
          ctx.arc(DOME_CX, DOME_CY, DOME_R - 1.5, 0, Math.PI * 2);
          ctx.clip();

          keepsakeSwirl *= Math.pow(0.45, dt);

          for (var i = 0; i < keepsakeFlakes.length; i++) {
            var f = keepsakeFlakes[i];
            f.phase += 1.8 * dt;
            var dx = f.x - DOME_CX;
            var dy = f.y - DOME_CY;
            var dist = Math.max(10, Math.hypot(dx, dy));
            if (keepsakeSwirl > 0.02) {
              f.vx += ((-dy / dist) * 125 * keepsakeSwirl) * dt;
              f.vy += ((dx / dist) * 125 * keepsakeSwirl - 22 * keepsakeSwirl) * dt;
            }
            f.vx += Math.sin(f.phase) * 10 * dt;
            f.vy += 19 * dt;
            var drag = Math.pow(0.3, dt);
            f.vx *= drag;
            f.vy *= drag;
            f.x += f.vx * dt;
            f.y += f.vy * dt;

            var ndx = f.x - DOME_CX;
            var ndy = f.y - DOME_CY;
            var nd = Math.hypot(ndx, ndy);
            if (nd > SNOW_R) {
              var nx = ndx / nd;
              var ny = ndy / nd;
              f.x = DOME_CX + nx * SNOW_R;
              f.y = DOME_CY + ny * SNOW_R;
              if (ny > 0.7 && keepsakeSwirl < 0.08) {
                var topA = -Math.PI * (0.2 + Math.random() * 0.6);
                var topR = (SNOW_R - 8) * (0.5 + Math.random() * 0.45);
                f.x = DOME_CX + Math.cos(topA) * topR;
                f.y = DOME_CY + Math.sin(topA) * topR;
                f.vx = (Math.random() - 0.5) * 8;
                f.vy = 6 + Math.random() * 10;
              } else {
                var vn = f.vx * nx + f.vy * ny;
                if (vn > 0) {
                  f.vx -= 1.4 * vn * nx;
                  f.vy -= 1.4 * vn * ny;
                }
              }
            }

            ctx.fillStyle = 'rgba(255, 252, 244, ' + f.alpha.toFixed(2) + ')';
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(tickKeepsakeSnow);
      }
    }

    function getRecipient() {
      return (XC.state && XC.state.recipient) ? XC.state.recipient : '小羽';
    }

    function getSender() {
      return (XC.state && XC.state.sender) ? XC.state.sender : '爱你的爸爸';
    }

    function getCustomNote() {
      return (XC.state && typeof XC.state.customNote === 'string') ? XC.state.customNote.trim() : '';
    }

    // Stage A Renderer: Doorstep Cue-Card Ceremony
    function mountCueCardStage() {
      stage = 'cuecards';
      keepsakeCanvas = null;
      stageHost.innerHTML = '';

      var cards = buildCueCards(getRecipient(), getSender(), getCustomNote());
      if (cardIndex >= cards.length) cardIndex = 0;

      var door = document.createElement('div');
      door.className = 'xc-finale-doorstep';

      var arch = document.createElement('div');
      arch.className = 'xc-finale-door-arch';
      arch.innerHTML = doorstepArchSVG();
      door.appendChild(arch);

      var topRow = document.createElement('div');
      topRow.className = 'xc-finale-door-top';
      var bgmBadge = document.createElement('span');
      bgmBadge.className = 'xc-finale-bgm-badge';
      bgmBadge.textContent = '🎻 《真爱至上》雪夜门前 · Glasgow Love Theme';

      var skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.className = 'xc-finale-skip-link';
      skipBtn.textContent = '跳过翻牌 →';
      skipBtn.addEventListener('click', function () {
        sfx('cardFlip');
        enterKeepsakeStage();
      });

      topRow.appendChild(bgmBadge);
      topRow.appendChild(skipBtn);
      door.appendChild(topRow);

      var stageRow = document.createElement('div');
      stageRow.className = 'xc-finale-stage-row';

      var pipBox = document.createElement('div');
      pipBox.className = 'xc-finale-messenger xc-finale-pip';

      var stackWrap = document.createElement('div');
      stackWrap.className = 'xc-finale-stack-wrap';

      var back2 = document.createElement('div');
      back2.className = 'xc-finale-card-back is-b2';
      var back1 = document.createElement('div');
      back1.className = 'xc-finale-card-back is-b1';

      var cueCard = document.createElement('div');
      cueCard.className = 'xc-finale-cue-card';
      cueCard.setAttribute('role', 'button');
      cueCard.setAttribute('tabindex', '0');

      stackWrap.appendChild(back2);
      stackWrap.appendChild(back1);
      stackWrap.appendChild(cueCard);

      var ollieBox = document.createElement('div');
      ollieBox.className = 'xc-finale-messenger xc-finale-ollie';

      stageRow.appendChild(pipBox);
      stageRow.appendChild(stackWrap);
      stageRow.appendChild(ollieBox);
      door.appendChild(stageRow);

      var controls = document.createElement('div');
      controls.className = 'xc-finale-controls';
      var dotsRow = document.createElement('div');
      dotsRow.className = 'xc-finale-dots';

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'xc-finale-next-btn';

      controls.appendChild(dotsRow);
      controls.appendChild(nextBtn);
      door.appendChild(controls);
      stageHost.appendChild(door);

      function populateCardElement(el, cData, idx, total) {
        el.innerHTML = '';
        var pin = document.createElement('span');
        pin.className = 'xc-finale-card-pin';
        pin.textContent = '❦';
        var stamp = document.createElement('span');
        stamp.className = 'xc-finale-card-stamp';
        stamp.textContent = 'CARD ' + (idx + 1) + ' / ' + total;
        el.appendChild(pin);
        el.appendChild(stamp);

        if (cData.kicker) {
          var kicker = document.createElement('div');
          kicker.className = 'xc-finale-card-kicker';
          kicker.textContent = cData.kicker;
          el.appendChild(kicker);
        }
        if (cData.enLead) {
          var en = document.createElement('div');
          en.className = 'xc-finale-card-en';
          en.textContent = cData.enLead;
          el.appendChild(en);
        }
        var txt = document.createElement('div');
        txt.className = 'xc-finale-card-text' + (cData.isCustom ? ' is-custom' : '');
        txt.textContent = cData.text;
        el.appendChild(txt);

        var tip = document.createElement('div');
        tip.className = 'xc-finale-card-tap-tip';
        tip.textContent = idx < total - 1 ? '（轻点纸卡或向下划动翻页）' : '（轻点翻开最后一张，打开珍藏圣诞贺卡 ✨）';
        el.appendChild(tip);
      }

      function syncCardView() {
        var total = cards.length;
        var current = cards[cardIndex];
        populateCardElement(cueCard, current, cardIndex, total);

        var rem = total - 1 - cardIndex;
        back1.style.display = rem >= 1 ? 'block' : 'none';
        back2.style.display = rem >= 2 ? 'block' : 'none';

        if (XC.art && typeof XC.art.character === 'function') {
          pipBox.innerHTML = XC.art.character('pip', cardIndex === 0 ? 'shhh' : 'happy');
          ollieBox.innerHTML = XC.art.character('ollie', cardIndex === total - 1 ? 'happy' : 'idle');
        }

        dotsRow.innerHTML = '';
        for (var i = 0; i < total; i++) {
          var d = document.createElement('span');
          d.className = 'xc-finale-dot' + (i === cardIndex ? ' is-active' : (i < cardIndex ? ' is-done' : ''));
          dotsRow.appendChild(d);
        }

        nextBtn.textContent = '翻下一张纸卡 (' + (cardIndex + 1) + '/' + total + ') →';
      }

      function flipNextCard() {
        if (XC.audio && typeof XC.audio.unlock === 'function') {
          XC.audio.unlock();
        }
        sfx('cardFlip');

        var total = cards.length;
        if (cardIndex >= total - 1) {
          enterKeepsakeStage();
          return;
        }

        // Spawn 3D dropping cardstock clone of the outgoing card while synchronously advancing active card
        var dropping = document.createElement('div');
        dropping.className = 'xc-finale-cue-card xc-finale-card-dropping';
        populateCardElement(dropping, cards[cardIndex], cardIndex, total);
        stackWrap.appendChild(dropping);
        later(function () {
          if (dropping.parentNode) dropping.parentNode.removeChild(dropping);
        }, 480);

        cardIndex += 1;
        syncCardView();
      }

      // Support tap AND swipe down / swipe left on cue card
      var gesture = null;
      var suppressCardClick = false;
      cueCard.addEventListener('pointerdown', function (e) {
        gesture = { x: e.clientX, y: e.clientY };
      });
      cueCard.addEventListener('pointerup', function (e) {
        if (!gesture) return;
        var dx = e.clientX - gesture.x;
        var dy = e.clientY - gesture.y;
        gesture = null;
        if (dy > 28 || dx < -28 || Math.hypot(dx, dy) < 18) {
          suppressCardClick = true;
          flipNextCard();
          later(function () { suppressCardClick = false; }, 60);
        }
      });
      cueCard.addEventListener('click', function () {
        if (suppressCardClick) {
          suppressCardClick = false;
          return;
        }
        flipNextCard();
      });
      cueCard.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          flipNextCard();
        }
      });

      nextBtn.addEventListener('click', function () {
        flipNextCard();
      });

      syncCardView();
    }

    // Stage B Renderer: Two-Page Keepsake Folding Card & Sky-Lantern Wish Toy
    function enterKeepsakeStage() {
      stage = 'keepsake';
      playTrack('all_i_want', 800);
      sfx('cheer');
      if (typeof XC.confetti === 'function') {
        XC.confetti({ count: 65 });
      }
      renderKeepsakeStage();
    }

    function launchSkyLantern(wishText) {
      var cleanWish = (wishText || '').trim() || WISH_TAG_PRESETS[0];
      XC.state.wishesLaunched = (XC.state.wishesLaunched || 0) + 1;
      saveState();

      // Rising celesta bell arpeggio
      var notes = [0, 2, 4, 7];
      notes.forEach(function (deg, idx) {
        if (idx === 0) {
          sfx('bell', deg);
        } else {
          later(function () { sfx('bell', deg); }, idx * 105);
        }
      });

      var lantern = document.createElement('div');
      lantern.className = 'xc-finale-floating-lantern';
      var leftPct = 14 + Math.round(Math.random() * 72);
      lantern.style.left = leftPct + '%';
      lantern.innerHTML = skyLanternSVG();

      var ribbon = document.createElement('div');
      ribbon.className = 'xc-finale-lantern-ribbon';
      ribbon.textContent = cleanWish;
      lantern.appendChild(ribbon);

      skyLayer.appendChild(lantern);
      later(function () {
        if (lantern.parentNode) lantern.parentNode.removeChild(lantern);
      }, 7400);
    }

    function openCustomizerModal() {
      if (activeModal && activeModal.parentNode) {
        activeModal.parentNode.removeChild(activeModal);
      }

      var backdrop = document.createElement('div');
      backdrop.className = 'xc-finale-modal-backdrop';
      activeModal = backdrop;

      var modal = document.createElement('div');
      modal.className = 'xc-finale-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', '定制署名与专属寄语链接');

      var h3 = document.createElement('h3');
      h3.textContent = '✉️ 定制署名与专属寄语链接';
      var desc = document.createElement('p');
      desc.style.margin = '0 0 12px';
      desc.style.fontSize = '12.5px';
      desc.style.color = 'var(--ink-soft, #6d6157)';
      desc.textContent = '修改收件人、署名或添加一张专属纸卡寄语，一键复制带参数的分享链接发到小羽的 iPad。';

      function makeField(labelText, inputEl) {
        var wrap = document.createElement('div');
        wrap.className = 'xc-finale-modal-field';
        var lbl = document.createElement('label');
        lbl.textContent = labelText;
        wrap.appendChild(lbl);
        wrap.appendChild(inputEl);
        return wrap;
      }

      var toInput = document.createElement('input');
      toInput.type = 'text';
      toInput.maxLength = 20;
      toInput.value = getRecipient();

      var fromInput = document.createElement('input');
      fromInput.type = 'text';
      fromInput.maxLength = 24;
      fromInput.value = getSender();

      var msgInput = document.createElement('textarea');
      msgInput.rows = 3;
      msgInput.maxLength = 120;
      msgInput.placeholder = '选填：写一段悄悄话（会额外增加一张专属手写告白纸卡，并印在信笺附言里）';
      msgInput.value = getCustomNote();

      var urlPreview = document.createElement('input');
      urlPreview.type = 'text';
      urlPreview.readOnly = true;
      urlPreview.style.fontSize = '12.5px';
      urlPreview.style.background = 'var(--paper-warm, #f3e6cb)';

      function computeShareUrl() {
        var base = (typeof window !== 'undefined' && window.location)
          ? (window.location.origin && window.location.origin !== 'null'
            ? window.location.origin + window.location.pathname
            : window.location.href.split('?')[0])
          : 'https://example.com/';
        var params = new URLSearchParams();
        if (toInput.value.trim()) params.set('to', toInput.value.trim());
        if (fromInput.value.trim()) params.set('from', fromInput.value.trim());
        if (msgInput.value.trim()) params.set('msg', msgInput.value.trim());
        var qs = params.toString();
        return qs ? (base + '?' + qs) : base;
      }

      function refreshPreview() {
        urlPreview.value = computeShareUrl();
      }
      toInput.addEventListener('input', refreshPreview);
      fromInput.addEventListener('input', refreshPreview);
      msgInput.addEventListener('input', refreshPreview);
      refreshPreview();

      var btns = document.createElement('div');
      btns.className = 'xc-finale-modal-btns';

      var cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'xc-finale-act-btn';
      cancelBtn.textContent = '关闭';
      cancelBtn.addEventListener('click', function () {
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        activeModal = null;
      });

      function applyEdits() {
        XC.state.recipient = toInput.value.trim() || '小羽';
        XC.state.sender = fromInput.value.trim() || '爱你的爸爸';
        XC.state.customNote = msgInput.value.trim();
        saveState();
        renderKeepsakeStage();
      }

      var saveOnlyBtn = document.createElement('button');
      saveOnlyBtn.type = 'button';
      saveOnlyBtn.className = 'xc-finale-act-btn';
      saveOnlyBtn.textContent = '💾 保存更新';
      saveOnlyBtn.addEventListener('click', function () {
        applyEdits();
        sfx('tap');
        toast('贺卡署名与寄语已更新 ✨');
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        activeModal = null;
      });

      var copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'xc-finale-launch-btn';
      copyBtn.textContent = '📋 保存并复制专属链接';
      copyBtn.addEventListener('click', function () {
        applyEdits();
        var url = computeShareUrl();
        var copied = false;
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(url).catch(function () {});
          copied = true;
        }
        if (!copied) {
          try {
            urlPreview.select();
            document.execCommand('copy');
          } catch (err) {}
        }
        sfx('sparkle');
        toast('专属贺卡链接已复制！发给 ' + XC.state.recipient + ' 的 iPad 即可打开 ✨', 2600);
        if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
        activeModal = null;
      });

      btns.appendChild(cancelBtn);
      btns.appendChild(saveOnlyBtn);
      btns.appendChild(copyBtn);

      modal.appendChild(h3);
      modal.appendChild(desc);
      modal.appendChild(makeField('收件人昵称 (?to=)', toInput));
      modal.appendChild(makeField('落款署名 (?from=)', fromInput));
      modal.appendChild(makeField('专属悄悄话纸卡 (?msg=)', msgInput));
      modal.appendChild(makeField('生成的分享链接', urlPreview));
      modal.appendChild(btns);

      backdrop.appendChild(modal);
      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) {
          if (backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
          activeModal = null;
        }
      });
      document.body.appendChild(backdrop);
    }

    function renderKeepsakeStage() {
      stageHost.innerHTML = '';
      var recipient = getRecipient();
      var sender = getSender();
      var customNote = getCustomNote();

      var wrap = document.createElement('div');
      wrap.className = 'xc-finale-keepsake-wrap';

      var book = document.createElement('div');
      book.className = 'xc-finale-book';

      // LEFT PAGE: Xiaoyu's Custom Snow Globe & Collected Stamps
      var leftPage = document.createElement('div');
      leftPage.className = 'xc-finale-page-left';

      var leftBadge = document.createElement('div');
      leftBadge.className = 'xc-finale-left-badge';
      leftBadge.textContent = '✦ ' + recipient + '专属魔法水晶球 ✦';

      var globeStage = document.createElement('div');
      globeStage.className = 'xc-finale-globe-stage';
      globeStage.setAttribute('title', '轻点摇起漫天飞雪');

      var globeSvgBox = document.createElement('div');
      globeSvgBox.className = 'xc-finale-globe-svg';
      var effectiveDesign = buildEffectiveGlobeDesign(recipient);
      globeSvgBox.innerHTML = (XC.art && typeof XC.art.renderGlobeSVG === 'function')
        ? XC.art.renderGlobeSVG(effectiveDesign)
        : fallbackKeepsakeGlobeSVG(effectiveDesign);

      var gCanvas = document.createElement('canvas');
      gCanvas.className = 'xc-finale-globe-canvas';
      gCanvas.width = 320;
      gCanvas.height = 360;
      keepsakeCanvas = gCanvas;
      if (keepsakeFlakes.length === 0) {
        initKeepsakeFlakes();
      }

      globeStage.appendChild(globeSvgBox);
      globeStage.appendChild(gCanvas);
      globeStage.addEventListener('click', function () {
        swirlKeepsakeGlobe();
      });

      var globeTip = document.createElement('div');
      globeTip.className = 'xc-finale-globe-tip';
      globeTip.textContent = '❄️ 点一点水晶球，摇起八音盒漫天星雪';

      var stampsStrip = document.createElement('div');
      stampsStrip.className = 'xc-finale-stamps-strip';
      var stampsState = (XC.state && XC.state.stamps) || {};
      ['cocoa', 'concert', 'globe'].forEach(function (key) {
        var slot = document.createElement('div');
        slot.className = 'xc-finale-stamp-slot';
        if (XC.art && typeof XC.art.stamp === 'function') {
          slot.innerHTML = XC.art.stamp(key, !!stampsState[key]);
        }
        stampsStrip.appendChild(slot);
      });

      leftPage.appendChild(leftBadge);
      leftPage.appendChild(globeStage);
      leftPage.appendChild(globeTip);
      leftPage.appendChild(stampsStrip);

      // RIGHT PAGE: Gold-bordered Letter + Sky-Lantern Wish Toy
      var rightPage = document.createElement('div');
      rightPage.className = 'xc-finale-page-right';

      var letter = document.createElement('div');
      letter.className = 'xc-finale-letter';

      var salutation = document.createElement('h3');
      salutation.className = 'xc-finale-salutation';
      salutation.textContent = '亲爱的' + recipient + '：';

      var body = document.createElement('div');
      body.className = 'xc-finale-letter-body';
      var p1 = document.createElement('p');
      p1.textContent = '圣诞快乐！今晚星光邮差街的三盏暖灯都为你点亮啦——热可可的甜香、屋顶音乐会的钟声，还有这颗闪闪发光的魔法水晶球，全都珍藏在这张圣诞贺卡里。';
      var p2 = document.createElement('p');
      p2.textContent = '就像《真爱至上》里最温暖的冬夜一样，愿你在新的一年里永远保有亮晶晶的好奇心、大声欢笑的勇气，在音乐与爱里自在长大。';
      body.appendChild(p1);
      body.appendChild(p2);

      if (customNote) {
        var ps = document.createElement('div');
        ps.className = 'xc-finale-custom-ps';
        ps.textContent = '✦ ' + customNote;
        body.appendChild(ps);
      }

      var signoff = document.createElement('div');
      signoff.className = 'xc-finale-signoff';
      signoff.textContent = sender + ' · 2026 圣诞夜';

      letter.appendChild(salutation);
      letter.appendChild(body);
      letter.appendChild(signoff);

      // Interactive Finale Mini-Toy: Launchable Starlight Sky-Lanterns
      var toy = document.createElement('div');
      toy.className = 'xc-finale-lantern-toy';

      var toyHead = document.createElement('div');
      toyHead.className = 'xc-finale-toy-head';
      var toyTitle = document.createElement('h4');
      toyTitle.className = 'xc-finale-toy-title';
      toyTitle.textContent = '🏮 点亮并放飞圣诞星愿灯';
      var counterBadge = document.createElement('span');
      counterBadge.className = 'xc-finale-wish-counter';
      function syncWishCounter() {
        counterBadge.textContent = '已放飞 ' + (XC.state.wishesLaunched || 0) + ' 盏';
      }
      syncWishCounter();
      toyHead.appendChild(toyTitle);
      toyHead.appendChild(counterBadge);

      var tagsWrap = document.createElement('div');
      tagsWrap.className = 'xc-finale-wish-tags';

      var customWishInput = document.createElement('input');
      customWishInput.type = 'text';
      customWishInput.maxLength = 24;
      customWishInput.className = 'xc-finale-wish-input';
      customWishInput.placeholder = '写下你的新年小愿望…';

      WISH_TAG_PRESETS.forEach(function (tag) {
        var tagBtn = document.createElement('button');
        tagBtn.type = 'button';
        tagBtn.className = 'xc-finale-wish-tag' + (selectedWish === tag ? ' is-selected' : '');
        tagBtn.textContent = tag;
        tagBtn.addEventListener('click', function () {
          selectedWish = tag;
          customWishInput.value = '';
          sfx('tap');
          var allTags = tagsWrap.querySelectorAll('.xc-finale-wish-tag');
          for (var k = 0; k < allTags.length; k++) {
            allTags[k].classList.toggle('is-selected', allTags[k] === tagBtn);
          }
        });
        tagsWrap.appendChild(tagBtn);
      });

      customWishInput.addEventListener('input', function () {
        if (customWishInput.value.trim()) {
          var allTags = tagsWrap.querySelectorAll('.xc-finale-wish-tag');
          for (var k = 0; k < allTags.length; k++) {
            allTags[k].classList.remove('is-selected');
          }
        }
      });

      var launchRow = document.createElement('div');
      launchRow.className = 'xc-finale-launch-row';

      var launchBtn = document.createElement('button');
      launchBtn.type = 'button';
      launchBtn.className = 'xc-finale-launch-btn';
      launchBtn.textContent = '✨ 放飞星愿灯';
      launchBtn.addEventListener('click', function () {
        var textToLaunch = customWishInput.value.trim() || selectedWish;
        launchSkyLantern(textToLaunch);
        syncWishCounter();
        if (customWishInput.value.trim()) {
          customWishInput.value = '';
        }
      });

      launchRow.appendChild(customWishInput);
      launchRow.appendChild(launchBtn);

      toy.appendChild(toyHead);
      toy.appendChild(tagsWrap);
      toy.appendChild(launchRow);

      rightPage.appendChild(letter);
      rightPage.appendChild(toy);

      book.appendChild(leftPage);
      book.appendChild(rightPage);
      wrap.appendChild(book);

      // Bottom Action Bar
      var actBar = document.createElement('div');
      actBar.className = 'xc-finale-actions-bar';

      var replayBtn = document.createElement('button');
      replayBtn.type = 'button';
      replayBtn.className = 'xc-finale-act-btn xc-finale-replay-btn';
      replayBtn.textContent = '🔄 重温纸牌告白';
      replayBtn.addEventListener('click', function () {
        sfx('cardFlip');
        cardIndex = 0;
        playTrack('glasgow_love', 900);
        mountCueCardStage();
      });

      var editGlobeBtn = document.createElement('button');
      editGlobeBtn.type = 'button';
      editGlobeBtn.className = 'xc-finale-act-btn';
      editGlobeBtn.textContent = '🎨 去改水晶球';
      editGlobeBtn.addEventListener('click', function () {
        sfx('tap');
        if (typeof XC.go === 'function') XC.go('globe');
      });

      var hubBtn = document.createElement('button');
      hubBtn.type = 'button';
      hubBtn.className = 'xc-finale-act-btn';
      hubBtn.textContent = '🏘️ 回星光小街';
      hubBtn.addEventListener('click', function () {
        sfx('tap');
        if (typeof XC.go === 'function') XC.go('hub');
      });

      var bgmBtn = document.createElement('button');
      bgmBtn.type = 'button';
      bgmBtn.className = 'xc-finale-act-btn';
      bgmBtn.textContent = '🎵 换一首真爱至上BGM';
      bgmBtn.addEventListener('click', function () {
        sfx('tap');
        if (XC.audio && typeof XC.audio.nextTrack === 'function') {
          XC.audio.nextTrack();
          var cur = XC.state && XC.state.currentTrack;
          var tracks = (XC.audio && XC.audio.tracks) || [];
          var found = null;
          for (var i = 0; i < tracks.length; i++) {
            if (tracks[i].id === cur) found = tracks[i];
          }
          if (found) {
            toast('🎵 正在播放：' + (found.cnTitle || found.title));
          }
        }
      });

      var customBtn = document.createElement('button');
      customBtn.type = 'button';
      customBtn.className = 'xc-finale-act-btn is-discreet xc-finale-custom-btn';
      customBtn.textContent = '✉️ 定制署名/寄语链接';
      customBtn.addEventListener('click', function () {
        sfx('tap');
        openCustomizerModal();
      });

      actBar.appendChild(replayBtn);
      actBar.appendChild(editGlobeBtn);
      actBar.appendChild(hubBtn);
      actBar.appendChild(bgmBtn);
      actBar.appendChild(customBtn);

      wrap.appendChild(actBar);
      stageHost.appendChild(wrap);
    }

    mountCueCardStage();
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tickKeepsakeSnow);
    }

    return function cleanup() {
      destroyed = true;
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
      timers.forEach(function (id) { clearTimeout(id); });
      timers.length = 0;
      if (activeModal && activeModal.parentNode) {
        activeModal.parentNode.removeChild(activeModal);
        activeModal = null;
      }
      if (skyLayer && skyLayer.parentNode) {
        skyLayer.innerHTML = '';
      }
    };
  };
})();
