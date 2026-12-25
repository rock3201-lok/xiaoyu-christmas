(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  var XC = (root.XC = root.XC || {});
  XC.scenes = XC.scenes || {};

  var STYLE_ID = 'xc-cocoa-styles';

  var GUESTS = [
    {
      id: 'octopusKid',
      name: '小章鱼剧团男孩',
      role: '学校圣诞演出小演员',
      orderLine:
        '今晚学校圣诞演出我要扮八爪鱼！能给我来一杯绵绵奶油热可可、3颗以上棉花糖，再配一块系围巾的笑脸姜饼人吗？',
      marshmallowBonusLine:
        '哇——八只触手都数不过来这么多棉花糖啦！',
      perfectLine:
        '完美特调！太好喝啦！暖呼呼的，今晚演八爪鱼一定超神气！',
      creativeLine:
        '哇，这是{name}独创的惊喜配方！味道超赞，八只触手都要为你鼓掌！',
      tickets: [
        { key: 'cream', label: '绵绵旋风奶油' },
        { key: 'topping', label: '棉花糖 ×3+' },
        { key: 'cookie', label: '红果围巾 + 笑脸姜饼' }
      ],
      checkCream: function (s) {
        return s.cream >= 80;
      },
      checkTopping: function (s) {
        return s.toppings.marshmallow >= 3;
      },
      checkCookie: function (s) {
        return s.cookieFace === 'smile' && s.cookieOutfit === 'scarf';
      }
    },
    {
      id: 'pip',
      name: '邮差小企鹅皮皮',
      role: '星光街冬夜邮差',
      orderLine:
        '送信飞过半条伦敦街，翅膀都冻冰冰啦！想要满满旋风奶油、亮晶晶肉桂星，还有戴蝴蝶结的眨眼姜饼人！',
      marshmallowBonusLine:
        '噗哈哈——棉花糖堆成南极小雪山啦，我差点想跳进去游泳！',
      perfectLine:
        '完美特调！太好喝啦！翅膀一下就暖和起来，又能飞去送圣诞信喽！',
      creativeLine:
        '哇，这是{name}独创的惊喜配方！味道超赞，比伦敦夜空的北极星还亮晶晶！',
      tickets: [
        { key: 'cream', label: '满满旋风奶油' },
        { key: 'topping', label: '亮晶晶肉桂星' },
        { key: 'cookie', label: '黄铜蝴蝶结 + 眨眼姜饼' }
      ],
      checkCream: function (s) {
        return s.cream >= 80;
      },
      checkTopping: function (s) {
        return s.toppings.star >= 1;
      },
      checkCookie: function (s) {
        return s.cookieFace === 'wink' && s.cookieOutfit === 'bow';
      }
    },
    {
      id: 'reindeer',
      name: '毛衣小驯鹿鲁迪',
      role: '雪夜铃铛领航员',
      orderLine:
        '铃儿响叮当～给我来杯超厚奶油热可可，放上薄荷拐杖糖和棉花糖，再配一块星星眼姜饼人吧！',
      marshmallowBonusLine:
        '叮当当！这么多软绵绵的棉花糖，连我的鹿角都要挂满云朵啦！',
      perfectLine:
        '完美特调！太好喝啦！鹿角上的小铜铃都开心得叮当响！',
      creativeLine:
        '哇，这是{name}独创的惊喜配方！味道超赞，拉雪橇浑身都是劲儿！',
      tickets: [
        { key: 'cream', label: '超厚鲜奶油' },
        { key: 'topping', label: '薄荷拐杖糖 + 棉花糖' },
        { key: 'cookie', label: '闪亮星星眼姜饼' }
      ],
      checkCream: function (s) {
        return s.cream >= 80;
      },
      checkTopping: function (s) {
        return s.toppings.cane >= 1 && s.toppings.marshmallow >= 1;
      },
      checkCookie: function (s) {
        return s.cookieFace === 'star';
      }
    }
  ];

  var TOPPING_DEFS = [
    {
      id: 'marshmallow',
      label: '☁️ 棉花糖',
      shortName: '棉花糖',
      iconSvg:
        '<svg viewBox="0 0 32 32" aria-hidden="true">' +
        '<ellipse cx="16" cy="23" rx="10" ry="4.5" fill="#e5d3b5"/>' +
        '<rect x="6" y="10" width="20" height="13" rx="6" fill="#fffdf8" stroke="#d8c3a2" stroke-width="1.5"/>' +
        '<ellipse cx="16" cy="10.5" rx="9.5" ry="4" fill="#ffffff" stroke="#e5d3b5" stroke-width="1.2"/>' +
        '<circle cx="12.5" cy="17" r="1.1" fill="#6d6157"/>' +
        '<circle cx="19.5" cy="17" r="1.1" fill="#6d6157"/>' +
        '<ellipse cx="10.5" cy="18.6" rx="1.6" ry="0.9" fill="#e58f8a" opacity="0.65"/>' +
        '<ellipse cx="21.5" cy="18.6" rx="1.6" ry="0.9" fill="#e58f8a" opacity="0.65"/>' +
        '</svg>'
    },
    {
      id: 'star',
      label: '⭐ 肉桂金星',
      shortName: '肉桂金星',
      iconSvg:
        '<svg viewBox="0 0 32 32" aria-hidden="true">' +
        '<polygon points="16,3 19.4,11.4 28.4,12 21.4,17.8 23.6,26.6 16,21.7 8.4,26.6 10.6,17.8 3.6,12 12.6,11.4" fill="#f3c567" stroke="#b98529" stroke-width="1.5" stroke-linejoin="round"/>' +
        '<circle cx="16" cy="15.5" r="2.6" fill="#fbf4e4"/>' +
        '</svg>'
    },
    {
      id: 'cane',
      label: '🍬 薄荷拐杖糖',
      shortName: '薄荷拐杖糖',
      iconSvg:
        '<svg viewBox="0 0 32 32" aria-hidden="true">' +
        '<path d="M19 27 V11.5 A5.5 5.5 0 0 0 8 11.5 V14" fill="none" stroke="#9c3330" stroke-width="6.4" stroke-linecap="round"/>' +
        '<path d="M19 27 V11.5 A5.5 5.5 0 0 0 8 11.5 V14" fill="none" stroke="#fffdf8" stroke-width="4.4" stroke-linecap="round"/>' +
        '<path d="M19 27 V11.5 A5.5 5.5 0 0 0 8 11.5 V14" fill="none" stroke="#c84b47" stroke-width="4.4" stroke-dasharray="3.2 3.4" stroke-linecap="butt"/>' +
        '</svg>'
    }
  ];

  var FACE_DEFS = [
    { id: 'smile', label: '😊 开心笑脸' },
    { id: 'wink', label: '😉 俏皮眨眼' },
    { id: 'star', label: '🤩 闪亮星星眼' }
  ];

  var OUTFIT_DEFS = [
    { id: 'scarf', label: '🧣 红果小围巾' },
    { id: 'bow', label: '🎀 黄铜蝴蝶结' },
    { id: 'sweater', label: '🔘 松绿小毛衣' }
  ];

  var MARSHMALLOW_SLOTS = [
    { x: 108, y: 74, rot: -10, scale: 1 },
    { x: 152, y: 76, rot: 9, scale: 0.98 },
    { x: 130, y: 63, rot: -4, scale: 1.04 },
    { x: 96, y: 63, rot: 14, scale: 0.92 },
    { x: 164, y: 62, rot: -13, scale: 0.93 },
    { x: 131, y: 48, rot: 6, scale: 0.96 }
  ];

  var STAR_SLOTS = [
    { x: 118, y: 55, rot: -12, s: 1 },
    { x: 148, y: 58, rot: 18, s: 0.9 },
    { x: 134, y: 41, rot: 6, s: 1.08 },
    { x: 100, y: 70, rot: 25, s: 0.85 },
    { x: 166, y: 71, rot: -20, s: 0.86 },
    { x: 125, y: 72, rot: 14, s: 0.82 }
  ];

  function ensureStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.xc-cocoa-scene {',
      '  position: relative;',
      '  width: 100%;',
      '  max-width: 1020px;',
      '  height: 100%;',
      '  min-height: 0;',
      '  margin: 0 auto;',
      '  padding: 6px 14px calc(10px + env(safe-area-inset-bottom, 0px));',
      '  box-sizing: border-box;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 8px;',
      '  color: var(--ink, #272220);',
      '  user-select: none;',
      '  -webkit-user-select: none;',
      '}',
      '.xc-cocoa-window-bar {',
      '  display: grid;',
      '  grid-template-columns: 188px 136px minmax(0, 1fr);',
      '  gap: 10px;',
      '  align-items: stretch;',
      '  background: linear-gradient(180deg, #3c261c 0%, #2a1a13 100%);',
      '  border: 2px solid #6b4935;',
      '  border-radius: 20px;',
      '  padding: 8px 10px;',
      '  box-shadow: 0 8px 22px rgba(9, 15, 28, 0.36), inset 0 1px 0 rgba(255, 236, 200, 0.18);',
      '  flex-shrink: 0;',
      '}',
      '.xc-cocoa-host-card {',
      '  display: flex;',
      '  flex-direction: column;',
      '  justify-content: space-between;',
      '  background: linear-gradient(180deg, #4b3123 0%, #372217 100%);',
      '  border: 1.5px solid rgba(228, 177, 83, 0.45);',
      '  border-radius: 14px;',
      '  padding: 7px 9px;',
      '  color: var(--paper, #fbf4e4);',
      '}',
      '.xc-cocoa-host-row {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '}',
      '.xc-cocoa-host-avatar {',
      '  width: 54px;',
      '  height: 54px;',
      '  flex-shrink: 0;',
      '  border-radius: 50%;',
      '  background: radial-gradient(circle at 50% 38%, #f8dfb0 0%, #d9a95c 100%);',
      '  border: 2px solid var(--brass, #e4b153);',
      '  overflow: hidden;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.28);',
      '}',
      '.xc-cocoa-host-avatar svg {',
      '  width: 100%;',
      '  height: 100%;',
      '  display: block;',
      '}',
      '.xc-cocoa-shop-badge {',
      '  font-size: 11px;',
      '  color: #f4cf85;',
      '  letter-spacing: 0.04em;',
      '  font-weight: 700;',
      '}',
      '.xc-cocoa-shop-name {',
      '  font-size: 13.5px;',
      '  line-height: 1.25;',
      '  font-weight: 800;',
      '  color: var(--paper, #fbf4e4);',
      '}',
      '.xc-cocoa-progress-box {',
      '  margin-top: 6px;',
      '  background: rgba(16, 27, 46, 0.55);',
      '  border: 1px solid rgba(228, 177, 83, 0.38);',
      '  border-radius: 10px;',
      '  padding: 5px 8px;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 6px;',
      '}',
      '.xc-cocoa-progress-text {',
      '  font-size: 11.5px;',
      '  font-weight: 700;',
      '  color: #fbeacc;',
      '  white-space: nowrap;',
      '}',
      '.xc-cocoa-progress-dots {',
      '  display: flex;',
      '  gap: 4px;',
      '}',
      '.xc-cocoa-progress-dot {',
      '  width: 9px;',
      '  height: 9px;',
      '  border-radius: 50%;',
      '  background: rgba(251, 244, 228, 0.22);',
      '  border: 1px solid rgba(228, 177, 83, 0.55);',
      '  transition: transform 0.25s ease, background 0.25s ease;',
      '}',
      '.xc-cocoa-progress-dot.is-active {',
      '  background: var(--brass, #e4b153);',
      '  transform: scale(1.18);',
      '}',
      '.xc-cocoa-progress-dot.is-done {',
      '  background: #58b98b;',
      '  border-color: #fbf4e4;',
      '}',
      '.xc-cocoa-window-arch {',
      '  position: relative;',
      '  border-radius: 64px 64px 14px 14px;',
      '  background: radial-gradient(circle at 50% 30%, #2d4c78 0%, #162742 78%);',
      '  border: 3px solid #7d563c;',
      '  box-shadow: inset 0 0 18px rgba(10, 18, 32, 0.65), inset 0 -10px 0 #dcebf7;',
      '  overflow: hidden;',
      '  display: flex;',
      '  align-items: flex-end;',
      '  justify-content: center;',
      '  min-height: 118px;',
      '}',
      '.xc-cocoa-window-arch::before {',
      '  content: "";',
      '  position: absolute;',
      '  inset: 0;',
      '  background-image: radial-gradient(circle at 22% 24%, rgba(251,244,228,0.85) 1.5px, transparent 2px),',
      '    radial-gradient(circle at 78% 20%, rgba(243,197,103,0.9) 2px, transparent 2.5px),',
      '    radial-gradient(circle at 66% 44%, rgba(220,235,247,0.75) 1.5px, transparent 2px),',
      '    radial-gradient(circle at 28% 54%, rgba(220,235,247,0.7) 1.4px, transparent 2px);',
      '  pointer-events: none;',
      '}',
      '.xc-cocoa-guest-wrap {',
      '  position: relative;',
      '  z-index: 2;',
      '  width: 106px;',
      '  height: 106px;',
      '  margin-bottom: 4px;',
      '  transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);',
      '}',
      '.xc-cocoa-guest-wrap svg {',
      '  width: 100%;',
      '  height: 100%;',
      '  display: block;',
      '}',
      '.xc-cocoa-guest-wrap.is-entering {',
      '  animation: xc-cocoa-guest-in 0.42s cubic-bezier(0.22, 1.28, 0.54, 1);',
      '}',
      '.xc-cocoa-guest-wrap.is-cheering {',
      '  animation: xc-cocoa-guest-cheer 0.55s ease-in-out 2;',
      '}',
      '.xc-cocoa-star-burst {',
      '  position: absolute;',
      '  inset: 0;',
      '  z-index: 3;',
      '  pointer-events: none;',
      '  opacity: 0;',
      '  transition: opacity 0.2s ease;',
      '}',
      '.xc-cocoa-star-burst.is-visible {',
      '  opacity: 1;',
      '  animation: xc-cocoa-stars-pop 0.9s ease-out forwards;',
      '}',
      '.xc-cocoa-ticket-card {',
      '  background: var(--paper, #fbf4e4);',
      '  border: 2px solid var(--paper-line, #decba6);',
      '  border-radius: 15px;',
      '  padding: 8px 12px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  justify-content: space-between;',
      '  gap: 5px;',
      '  box-shadow: inset 0 0 0 2px rgba(243, 230, 203, 0.85);',
      '}',
      '.xc-cocoa-guest-head {',
      '  display: flex;',
      '  align-items: baseline;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  flex-wrap: wrap;',
      '}',
      '.xc-cocoa-guest-title {',
      '  font-size: 15px;',
      '  font-weight: 800;',
      '  color: var(--berry-dark, #9c3330);',
      '}',
      '.xc-cocoa-guest-role {',
      '  font-size: 11.5px;',
      '  font-weight: 700;',
      '  color: var(--pine, #2e6a54);',
      '  background: rgba(46, 106, 84, 0.11);',
      '  padding: 2px 8px;',
      '  border-radius: 999px;',
      '}',
      '.xc-cocoa-speech {',
      '  font-size: 13.5px;',
      '  line-height: 1.42;',
      '  color: var(--ink, #272220);',
      '  font-weight: 600;',
      '  margin: 0;',
      '}',
      '.xc-cocoa-speech.is-bonus {',
      '  color: var(--berry-dark, #9c3330);',
      '  animation: xc-cocoa-pop 0.36s cubic-bezier(0.34, 1.56, 0.64, 1);',
      '}',
      '.xc-cocoa-speech.is-served {',
      '  color: var(--pine-dark, #1f4c3b);',
      '  font-weight: 800;',
      '}',
      '.xc-cocoa-recipe-row {',
      '  display: flex;',
      '  align-items: center;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '  padding-top: 4px;',
      '  border-top: 1.5px dashed var(--paper-line, #decba6);',
      '}',
      '.xc-cocoa-recipe-tag-title {',
      '  font-size: 11.5px;',
      '  font-weight: 800;',
      '  color: var(--ink-soft, #6d6157);',
      '}',
      '.xc-cocoa-recipe-pill {',
      '  font-size: 11.5px;',
      '  font-weight: 700;',
      '  padding: 2px 8px;',
      '  border-radius: 999px;',
      '  background: var(--paper-warm, #f3e6cb);',
      '  border: 1px solid var(--paper-line, #decba6);',
      '  color: var(--ink-soft, #6d6157);',
      '  transition: all 0.2s ease;',
      '}',
      '.xc-cocoa-recipe-pill.is-met {',
      '  background: #e3f3ea;',
      '  border-color: var(--pine, #2e6a54);',
      '  color: var(--pine-dark, #1f4c3b);',
      '}',
      '.xc-cocoa-tray {',
      '  flex: 1 1 auto;',
      '  min-height: 0;',
      '  display: grid;',
      '  grid-template-columns: 1.06fr 1fr;',
      '  gap: 12px;',
      '  background: linear-gradient(180deg, #5d3d2b 0%, #472d1f 100%);',
      '  border: 2.5px solid #845c42;',
      '  border-radius: 22px;',
      '  padding: 10px 12px;',
      '  box-shadow: 0 12px 28px rgba(8, 14, 26, 0.42), inset 0 2px 0 rgba(255, 232, 195, 0.18);',
      '  transition: transform 0.55s cubic-bezier(0.28, 1.25, 0.52, 1), box-shadow 0.4s ease;',
      '}',
      '.xc-cocoa-tray.is-serving {',
      '  transform: translateY(-16px) scale(0.985);',
      '  box-shadow: 0 18px 36px rgba(228, 177, 83, 0.38);',
      '}',
      '.xc-cocoa-station {',
      '  background: var(--paper, #fbf4e4);',
      '  border: 2px solid var(--paper-line, #decba6);',
      '  border-radius: 16px;',
      '  padding: 8px 10px;',
      '  display: flex;',
      '  flex-direction: column;',
      '  justify-content: space-between;',
      '  min-height: 0;',
      '  box-shadow: inset 0 0 0 2px rgba(243, 230, 203, 0.7);',
      '}',
      '.xc-cocoa-station.is-nudged {',
      '  animation: xc-cocoa-wiggle 0.38s ease;',
      '}',
      '.xc-cocoa-station-head {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  flex-shrink: 0;',
      '}',
      '.xc-cocoa-station-title {',
      '  font-size: 14px;',
      '  font-weight: 800;',
      '  color: var(--ink, #272220);',
      '}',
      '.xc-cocoa-meter-pill {',
      '  font-size: 12px;',
      '  font-weight: 800;',
      '  padding: 3px 10px;',
      '  border-radius: 999px;',
      '  background: var(--paper-warm, #f3e6cb);',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  color: var(--ink-soft, #6d6157);',
      '}',
      '.xc-cocoa-meter-pill.is-full {',
      '  background: #e3f3ea;',
      '  border-color: var(--pine, #2e6a54);',
      '  color: var(--pine-dark, #1f4c3b);',
      '}',
      '.xc-cocoa-mug-stage {',
      '  position: relative;',
      '  flex: 1 1 auto;',
      '  min-height: 152px;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  border-radius: 14px;',
      '  background: radial-gradient(circle at 50% 54%, #f7ebd2 0%, #efe0c2 100%);',
      '  border: 1.5px dashed #d6c098;',
      '  margin: 6px 0;',
      '  touch-action: none;',
      '  cursor: grab;',
      '  overflow: hidden;',
      '}',
      '.xc-cocoa-mug-stage.is-drop-hover {',
      '  border-color: var(--brass-dark, #b98529);',
      '  background: radial-gradient(circle at 50% 54%, #fff6e0 0%, #f5e2b8 100%);',
      '  box-shadow: inset 0 0 0 2px var(--brass, #e4b153);',
      '}',
      '.xc-cocoa-mug-svg {',
      '  width: 100%;',
      '  max-width: 266px;',
      '  height: auto;',
      '  max-height: 196px;',
      '  display: block;',
      '  pointer-events: none;',
      '}',
      '.xc-cocoa-pipe-hint {',
      '  position: absolute;',
      '  top: 7px;',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  background: rgba(39, 34, 32, 0.78);',
      '  color: var(--paper, #fbf4e4);',
      '  font-size: 11.5px;',
      '  font-weight: 700;',
      '  padding: 3px 10px;',
      '  border-radius: 999px;',
      '  white-space: nowrap;',
      '  pointer-events: none;',
      '  transition: opacity 0.25s ease;',
      '}',
      '.xc-cocoa-pipe-hint.is-hidden {',
      '  opacity: 0;',
      '}',
      '.xc-cocoa-pipe-btn {',
      '  position: absolute;',
      '  right: 8px;',
      '  bottom: 8px;',
      '  min-width: 52px;',
      '  min-height: 48px;',
      '  padding: 4px 10px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid var(--brass-dark, #b98529);',
      '  background: linear-gradient(180deg, #fffdf7 0%, #f3dfb9 100%);',
      '  color: var(--ink, #272220);',
      '  font-size: 12px;',
      '  font-weight: 800;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '  cursor: pointer;',
      '  touch-action: none;',
      '  box-shadow: 0 3px 8px rgba(39, 34, 32, 0.16);',
      '}',
      '.xc-cocoa-pipe-btn:active {',
      '  transform: scale(0.96);',
      '}',
      '.xc-cocoa-pipe-btn svg {',
      '  width: 20px;',
      '  height: 20px;',
      '  flex-shrink: 0;',
      '}',
      '.xc-cocoa-toppings-row {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, minmax(0, 1fr));',
      '  gap: 6px;',
      '  flex-shrink: 0;',
      '}',
      '.xc-cocoa-topping-btn {',
      '  position: relative;',
      '  min-height: 50px;',
      '  min-width: 48px;',
      '  padding: 4px 6px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  background: linear-gradient(180deg, #fffdf8 0%, #f3e6cb 100%);',
      '  color: var(--ink, #272220);',
      '  font-size: 12.5px;',
      '  font-weight: 800;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 5px;',
      '  cursor: pointer;',
      '  touch-action: none;',
      '  box-shadow: 0 2px 0 #d9c49d;',
      '  transition: transform 0.14s ease, border-color 0.15s ease;',
      '}',
      '.xc-cocoa-topping-btn:active {',
      '  transform: translateY(1px) scale(0.97);',
      '}',
      '.xc-cocoa-topping-btn.has-count {',
      '  border-color: var(--brass-dark, #b98529);',
      '  background: linear-gradient(180deg, #fffef9 0%, #f7e6bf 100%);',
      '}',
      '.xc-cocoa-topping-icon {',
      '  width: 22px;',
      '  height: 22px;',
      '  flex-shrink: 0;',
      '  display: inline-flex;',
      '}',
      '.xc-cocoa-topping-icon svg {',
      '  width: 100%;',
      '  height: 100%;',
      '}',
      '.xc-cocoa-count-badge {',
      '  position: absolute;',
      '  top: -5px;',
      '  right: -4px;',
      '  min-width: 20px;',
      '  height: 20px;',
      '  padding: 0 4px;',
      '  border-radius: 999px;',
      '  background: var(--berry, #c84b47);',
      '  color: #fffdf8;',
      '  font-size: 11px;',
      '  font-weight: 800;',
      '  display: none;',
      '  align-items: center;',
      '  justify-content: center;',
      '  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.22);',
      '}',
      '.xc-cocoa-topping-btn.has-count .xc-cocoa-count-badge {',
      '  display: inline-flex;',
      '}',
      '.xc-cocoa-cookie-stage {',
      '  flex: 1 1 auto;',
      '  min-height: 136px;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  background: radial-gradient(circle at 50% 52%, #f8ecd4 0%, #efe0c2 100%);',
      '  border: 1.5px dashed #d6c098;',
      '  border-radius: 14px;',
      '  margin: 6px 0;',
      '  overflow: hidden;',
      '}',
      '.xc-cocoa-cookie-svg {',
      '  width: 100%;',
      '  max-width: 242px;',
      '  height: auto;',
      '  max-height: 174px;',
      '  display: block;',
      '}',
      '.xc-cocoa-ginger-man {',
      '  transform-origin: 130px 104px;',
      '}',
      '.xc-cocoa-ginger-man.is-bouncing {',
      '  animation: xc-cocoa-elastic 0.44s cubic-bezier(0.34, 1.56, 0.64, 1);',
      '}',
      '.xc-cocoa-icing-group {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '  flex-shrink: 0;',
      '}',
      '.xc-cocoa-icing-row {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 3px;',
      '}',
      '.xc-cocoa-icing-label {',
      '  font-size: 11px;',
      '  font-weight: 800;',
      '  color: var(--ink-soft, #6d6157);',
      '}',
      '.xc-cocoa-icing-btns {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, minmax(0, 1fr));',
      '  gap: 6px;',
      '}',
      '.xc-cocoa-icing-btn {',
      '  min-height: 48px;',
      '  min-width: 48px;',
      '  padding: 4px 5px;',
      '  border-radius: 12px;',
      '  border: 1.5px solid var(--paper-line, #decba6);',
      '  background: linear-gradient(180deg, #fffdf8 0%, #f3e6cb 100%);',
      '  color: var(--ink, #272220);',
      '  font-size: 12px;',
      '  font-weight: 800;',
      '  cursor: pointer;',
      '  box-shadow: 0 2px 0 #d9c49d;',
      '  transition: all 0.15s ease;',
      '}',
      '.xc-cocoa-icing-btn.is-selected {',
      '  background: linear-gradient(180deg, #2e6a54 0%, #1f4c3b 100%);',
      '  border-color: #173b2d;',
      '  color: #fbf4e4;',
      '  box-shadow: 0 2px 0 #143327, 0 0 0 2px rgba(228, 177, 83, 0.45);',
      '}',
      '.xc-cocoa-serve-bar {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  background: linear-gradient(180deg, #3a241a 0%, #291912 100%);',
      '  border: 2px solid #6b4935;',
      '  border-radius: 18px;',
      '  padding: 6px 10px 6px 14px;',
      '  flex-shrink: 0;',
      '  box-shadow: 0 6px 18px rgba(8, 14, 26, 0.35);',
      '}',
      '.xc-cocoa-helper-tip {',
      '  font-size: 13px;',
      '  font-weight: 700;',
      '  color: #f6e7c8;',
      '  line-height: 1.35;',
      '}',
      '.xc-cocoa-serve-actions {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  flex-shrink: 0;',
      '}',
      '.xc-cocoa-reset-btn {',
      '  min-width: 56px;',
      '  min-height: 48px;',
      '  padding: 0 12px;',
      '  border-radius: 13px;',
      '  border: 1.5px solid rgba(222, 203, 166, 0.38);',
      '  background: rgba(251, 244, 228, 0.1);',
      '  color: #efe1c6;',
      '  font-size: 12.5px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '}',
      '.xc-cocoa-serve-btn {',
      '  min-height: 50px;',
      '  min-width: 196px;',
      '  padding: 0 20px;',
      '  border-radius: 14px;',
      '  border: 2px solid #8c7b65;',
      '  background: linear-gradient(180deg, #8b7d6b 0%, #6d6157 100%);',
      '  color: rgba(251, 244, 228, 0.88);',
      '  font-size: 15px;',
      '  font-weight: 800;',
      '  letter-spacing: 0.02em;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 6px;',
      '  transition: transform 0.18s ease, box-shadow 0.25s ease, background 0.25s ease;',
      '}',
      '.xc-cocoa-serve-btn.is-ready {',
      '  border-color: #fbe3a4;',
      '  background: linear-gradient(180deg, #f1bf5d 0%, #c84b47 100%);',
      '  color: #fffdf8;',
      '  box-shadow: 0 6px 18px rgba(200, 75, 71, 0.45), 0 0 0 3px rgba(228, 177, 83, 0.32);',
      '  animation: xc-cocoa-pulse 1.6s ease-in-out infinite;',
      '}',
      '.xc-cocoa-serve-btn:active {',
      '  transform: scale(0.97);',
      '}',
      '.xc-cocoa-floating-tool {',
      '  position: fixed;',
      '  left: 0;',
      '  top: 0;',
      '  width: 56px;',
      '  height: 56px;',
      '  pointer-events: none;',
      '  z-index: 999;',
      '  display: none;',
      '  filter: drop-shadow(0 6px 10px rgba(16, 27, 46, 0.38));',
      '}',
      '.xc-cocoa-floating-tool.is-active {',
      '  display: block;',
      '}',
      '.xc-cocoa-floating-tool svg {',
      '  width: 100%;',
      '  height: 100%;',
      '}',
      '.xc-cocoa-steam {',
      '  animation: xc-cocoa-steam-rise 2.8s ease-in-out infinite;',
      '}',
      '.xc-cocoa-steam-2 {',
      '  animation-delay: 0.9s;',
      '}',
      '.xc-cocoa-steam-3 {',
      '  animation-delay: 1.7s;',
      '}',
      '.xc-cocoa-bob {',
      '  animation: xc-cocoa-bob-anim 2.2s ease-in-out infinite;',
      '}',
      '.xc-cocoa-tower-mallow {',
      '  transform-origin: 132px 30px;',
      '  animation: xc-cocoa-tower-wobble 1.5s ease-in-out infinite;',
      '}',
      '@keyframes xc-cocoa-steam-rise {',
      '  0%, 100% { transform: translateY(2px); opacity: 0.28; }',
      '  50% { transform: translateY(-6px); opacity: 0.58; }',
      '}',
      '@keyframes xc-cocoa-bob-anim {',
      '  0%, 100% { transform: translateY(0px); }',
      '  50% { transform: translateY(-2.4px); }',
      '}',
      '@keyframes xc-cocoa-tower-wobble {',
      '  0%, 100% { transform: rotate(-9deg) translateY(0); }',
      '  50% { transform: rotate(8deg) translateY(-2px); }',
      '}',
      '@keyframes xc-cocoa-elastic {',
      '  0% { transform: scale(1); }',
      '  35% { transform: scale(1.12, 0.9); }',
      '  65% { transform: scale(0.95, 1.06); }',
      '  100% { transform: scale(1); }',
      '}',
      '@keyframes xc-cocoa-guest-in {',
      '  0% { transform: translateY(26px) scale(0.88); opacity: 0; }',
      '  100% { transform: translateY(0) scale(1); opacity: 1; }',
      '}',
      '@keyframes xc-cocoa-guest-cheer {',
      '  0%, 100% { transform: translateY(0) rotate(0deg); }',
      '  40% { transform: translateY(-8px) rotate(-4deg); }',
      '  75% { transform: translateY(-4px) rotate(4deg); }',
      '}',
      '@keyframes xc-cocoa-stars-pop {',
      '  0% { transform: scale(0.7); opacity: 0; }',
      '  30% { transform: scale(1.06); opacity: 1; }',
      '  100% { transform: scale(1.14) translateY(-6px); opacity: 0.9; }',
      '}',
      '@keyframes xc-cocoa-pulse {',
      '  0%, 100% { box-shadow: 0 6px 18px rgba(200, 75, 71, 0.45), 0 0 0 2px rgba(228, 177, 83, 0.3); }',
      '  50% { box-shadow: 0 8px 22px rgba(228, 177, 83, 0.65), 0 0 0 5px rgba(228, 177, 83, 0.42); }',
      '}',
      '@keyframes xc-cocoa-wiggle {',
      '  0%, 100% { transform: translateX(0); }',
      '  25% { transform: translateX(-5px); }',
      '  75% { transform: translateX(5px); }',
      '}',
      '@keyframes xc-cocoa-pop {',
      '  0% { transform: scale(0.95); }',
      '  60% { transform: scale(1.03); }',
      '  100% { transform: scale(1); }',
      '}',
      '@media (max-width: 820px) {',
      '  .xc-cocoa-window-bar {',
      '    grid-template-columns: 162px 116px minmax(0, 1fr);',
      '    gap: 8px;',
      '  }',
      '  .xc-cocoa-tray {',
      '    grid-template-columns: 1fr 1fr;',
      '    gap: 9px;',
      '    padding: 8px 9px;',
      '  }',
      '  .xc-cocoa-topping-btn, .xc-cocoa-icing-btn {',
      '    font-size: 11.5px;',
      '  }',
      '}',
      '@media (max-width: 660px) {',
      '  .xc-cocoa-scene {',
      '    overflow-y: auto;',
      '  }',
      '  .xc-cocoa-window-bar {',
      '    grid-template-columns: 1fr 106px;',
      '  }',
      '  .xc-cocoa-ticket-card {',
      '    grid-column: 1 / -1;',
      '  }',
      '  .xc-cocoa-tray {',
      '    grid-template-columns: 1fr;',
      '  }',
      '}'
    ].join('\n');

    document.head.appendChild(style);
  }

  function makeEl(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function playSfx(name, param) {
    if (XC.audio && typeof XC.audio.sfx === 'function') {
      XC.audio.sfx(name, param);
    }
  }

  function showToast(msg) {
    if (typeof XC.toast === 'function') {
      XC.toast(msg, 1900);
    }
  }

  function renderCharacterMarkup(name, pose) {
    if (XC.art && typeof XC.art.character === 'function') {
      return XC.art.character(name, pose || 'idle');
    }
    return (
      '<svg viewBox="0 0 100 100" aria-label="' +
      name +
      '"><circle cx="50" cy="50" r="38" fill="#e4b153"/></svg>'
    );
  }

  function pipingBagSvg() {
    return (
      '<svg viewBox="0 0 56 56" aria-hidden="true">' +
      '<path d="M36 6 L50 20 L25 43 L13 31 Z" fill="#fbf4e4" stroke="#b98529" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M32 10 L46 24" stroke="#c84b47" stroke-width="3" stroke-linecap="round"/>' +
      '<polygon points="13,31 25,43 11,47 9,45" fill="#e4b153" stroke="#8c5e14" stroke-width="1.6"/>' +
      '<path d="M9 47 Q6 52 11 53 Q15 54 13 48" fill="#fffdf8" stroke="#decba6" stroke-width="1.2"/>' +
      '</svg>'
    );
  }

  function starBurstSvg() {
    return (
      '<svg viewBox="0 0 140 130" aria-hidden="true">' +
      '<polygon points="24,18 27,26 35,27 29,32 31,40 24,35 17,40 19,32 13,27 21,26" fill="#f3c567"/>' +
      '<polygon points="114,22 117,29 125,30 119,35 121,43 114,38 107,43 109,35 103,30 111,29" fill="#fbf4e4"/>' +
      '<polygon points="72,6 75,13 82,14 77,18 78,25 72,21 66,25 67,18 62,14 69,13" fill="#e4b153"/>' +
      '<circle cx="18" cy="64" r="3" fill="#f3c567"/>' +
      '<circle cx="122" cy="62" r="3.2" fill="#f3c567"/>' +
      '</svg>'
    );
  }

  function buildCreamMarkup(creamPct) {
    if (creamPct <= 1) return '';
    var p = Math.max(0, Math.min(100, creamPct)) / 100;
    var parts = [];

    var s1 = Math.min(1, p / 0.28);
    parts.push(
      '<ellipse cx="132" cy="83" rx="' +
        (56 * s1).toFixed(1) +
        '" ry="' +
        (16 * s1).toFixed(1) +
        '" fill="#f4e7ce" stroke="#dfd0b2" stroke-width="1.2"/>'
    );

    if (p > 0.22) {
      var s2 = Math.min(1, (p - 0.22) / 0.28);
      parts.push(
        '<path d="M84 80 Q96 63 115 68 Q132 58 150 68 Q168 64 179 80 Q158 92 132 92 Q104 92 84 80 Z" ' +
          'fill="#fffaf0" stroke="#e5d4b7" stroke-width="1.4" transform="translate(132 78) scale(' +
          s2.toFixed(2) +
          ') translate(-132 -78)"/>'
      );
    }

    if (p > 0.48) {
      var s3 = Math.min(1, (p - 0.48) / 0.28);
      parts.push(
        '<path d="M96 69 Q110 51 132 54 Q154 51 168 69 Q152 79 132 79 Q112 79 96 69 Z" ' +
          'fill="#fffdf8" stroke="#e7d7bc" stroke-width="1.4" transform="translate(132 66) scale(' +
          s3.toFixed(2) +
          ') translate(-132 -66)"/>'
      );
    }

    if (p > 0.74) {
      var s4 = Math.min(1, (p - 0.74) / 0.26);
      parts.push(
        '<path d="M110 57 Q122 39 134 34 Q131 44 143 46 Q154 49 155 58 Q144 65 132 65 Q119 65 110 57 Z" ' +
          'fill="#ffffff" stroke="#e5d4b7" stroke-width="1.4" transform="translate(132 52) scale(' +
          s4.toFixed(2) +
          ') translate(-132 -52)"/>'
      );
    }

    return parts.join('');
  }

  function buildCanesMarkup(caneCount) {
    if (!caneCount) return '';
    var out = [];
    out.push(
      '<g transform="translate(166 36) rotate(16)">' +
        '<path d="M10 48 V14 A11 11 0 0 1 32 14 V20" fill="none" stroke="#8f2d2a" stroke-width="10" stroke-linecap="round"/>' +
        '<path d="M10 48 V14 A11 11 0 0 1 32 14 V20" fill="none" stroke="#fffdf8" stroke-width="7.2" stroke-linecap="round"/>' +
        '<path d="M10 48 V14 A11 11 0 0 1 32 14 V20" fill="none" stroke="#c84b47" stroke-width="7.2" stroke-dasharray="5.5 5.5"/>' +
      '</g>'
    );
    if (caneCount >= 2) {
      out.push(
        '<g transform="translate(66 42) rotate(-18) scale(0.88)">' +
          '<path d="M24 48 V14 A10 10 0 0 0 4 14 V20" fill="none" stroke="#8f2d2a" stroke-width="10" stroke-linecap="round"/>' +
          '<path d="M24 48 V14 A10 10 0 0 0 4 14 V20" fill="none" stroke="#fffdf8" stroke-width="7.2" stroke-linecap="round"/>' +
          '<path d="M24 48 V14 A10 10 0 0 0 4 14 V20" fill="none" stroke="#c84b47" stroke-width="7.2" stroke-dasharray="5.5 5.5"/>' +
        '</g>'
      );
    }
    return out.join('');
  }

  function buildMarshmallowsMarkup(count, hasCream) {
    if (!count) return '';
    var yOffset = hasCream ? 0 : 12;
    var visible = Math.min(count, MARSHMALLOW_SLOTS.length);
    var out = [];

    for (var i = 0; i < visible; i++) {
      var slot = MARSHMALLOW_SLOTS[i];
      out.push(
        '<g class="xc-cocoa-bob" style="animation-delay:' +
          (i * 0.22).toFixed(2) +
          's">' +
          '<g transform="translate(' +
          slot.x +
          ' ' +
          (slot.y + yOffset) +
          ') rotate(' +
          slot.rot +
          ') scale(' +
          slot.scale +
          ')">' +
          '<rect x="-10" y="-7" width="20" height="14" rx="5" fill="#fffdf9" stroke="#d9c6a5" stroke-width="1.4"/>' +
          '<ellipse cx="0" cy="-6.5" rx="9" ry="3.2" fill="#ffffff" stroke="#eadbc0" stroke-width="1"/>' +
          '</g>' +
        '</g>'
      );
    }

    if (count >= 5) {
      var towerY = hasCream ? 22 : 38;
      out.push(
        '<g class="xc-cocoa-tower-mallow">' +
          '<g transform="translate(132 ' +
          towerY +
          ')">' +
          '<rect x="-13" y="-10" width="26" height="19" rx="6.5" fill="#fffef9" stroke="#c84b47" stroke-width="1.6"/>' +
          '<ellipse cx="0" cy="-9.5" rx="11.5" ry="4" fill="#ffffff" stroke="#e5d3b5" stroke-width="1.1"/>' +
          '<circle cx="-4.2" cy="-0.5" r="1.3" fill="#272220"/>' +
          '<circle cx="4.2" cy="-0.5" r="1.3" fill="#272220"/>' +
          '<path d="M-2.5 3 Q0 5.4 2.5 3" fill="none" stroke="#c84b47" stroke-width="1.4" stroke-linecap="round"/>' +
          '<ellipse cx="-7.2" cy="1.6" rx="2" ry="1.1" fill="#e58f8a" opacity="0.75"/>' +
          '<ellipse cx="7.2" cy="1.6" rx="2" ry="1.1" fill="#e58f8a" opacity="0.75"/>' +
          '<polygon points="15,-12 17,-7 22,-6 18,-3 19,2 15,-1 11,2 12,-3 8,-6 13,-7" fill="#f3c567"/>' +
          '</g>' +
        '</g>'
      );
    }

    return out.join('');
  }

  function buildStarsMarkup(starCount, hasCream) {
    if (!starCount) return '';
    var yOffset = hasCream ? 0 : 14;
    var visible = Math.min(starCount, STAR_SLOTS.length);
    var out = [
      '<circle cx="122" cy="' + (64 + yOffset) + '" r="1.4" fill="#b97332"/>',
      '<circle cx="143" cy="' + (67 + yOffset) + '" r="1.3" fill="#b97332"/>',
      '<circle cx="131" cy="' + (56 + yOffset) + '" r="1.2" fill="#b97332"/>'
    ];

    for (var i = 0; i < visible; i++) {
      var st = STAR_SLOTS[i];
      out.push(
        '<g transform="translate(' +
          st.x +
          ' ' +
          (st.y + yOffset) +
          ') rotate(' +
          st.rot +
          ') scale(' +
          st.s +
          ')">' +
          '<polygon points="0,-8 2.3,-2.5 8.2,-2 3.6,1.8 5,7.6 0,4.4 -5,7.6 -3.6,1.8 -8.2,-2 -2.3,-2.5" fill="#f3c567" stroke="#b98529" stroke-width="1.2" stroke-linejoin="round"/>' +
          '<circle cx="0" cy="0" r="1.6" fill="#fffdf8"/>' +
        '</g>'
      );
    }
    return out.join('');
  }

  function buildMugBaseSvg() {
    return (
      '<svg class="xc-cocoa-mug-svg" viewBox="0 0 280 210" aria-label="热可可陶瓷杯">' +
      '<ellipse cx="132" cy="192" rx="86" ry="13" fill="#d9c49d" opacity="0.65"/>' +
      '<ellipse cx="132" cy="187" rx="74" ry="11" fill="#8b5e3c" stroke="#5d3c24" stroke-width="2"/>' +
      '<g class="xc-cocoa-steam">' +
      '<path d="M104 42 Q98 28 106 16" fill="none" stroke="#fffdf8" stroke-width="2.6" stroke-linecap="round" opacity="0.45"/>' +
      '</g>' +
      '<g class="xc-cocoa-steam xc-cocoa-steam-2">' +
      '<path d="M132 36 Q126 21 135 10" fill="none" stroke="#fffdf8" stroke-width="2.8" stroke-linecap="round" opacity="0.45"/>' +
      '</g>' +
      '<g class="xc-cocoa-steam xc-cocoa-steam-3">' +
      '<path d="M158 43 Q165 28 156 16" fill="none" stroke="#fffdf8" stroke-width="2.5" stroke-linecap="round" opacity="0.42"/>' +
      '</g>' +
      '<path d="M196 104 C232 102 234 156 192 158" fill="none" stroke="#9c3330" stroke-width="15" stroke-linecap="round"/>' +
      '<path d="M196 104 C228 103 229 154 192 158" fill="none" stroke="#c84b47" stroke-width="9.5" stroke-linecap="round"/>' +
      '<path d="M62 84 L72 168 C75 184 189 184 192 168 L202 84 Z" fill="#c84b47" stroke="#8e2d2a" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M77 96 L84 164" stroke="#df6f6b" stroke-width="5" stroke-linecap="round" opacity="0.48"/>' +
      '<path d="M67 128 Q132 140 197 128 L195 147 Q132 159 69 147 Z" fill="#fbf4e4" opacity="0.94"/>' +
      '<circle cx="102" cy="140" r="3.5" fill="#2e6a54"/>' +
      '<polygon points="132,134 137,141 132,148 127,141" fill="#e4b153"/>' +
      '<circle cx="162" cy="140" r="3.5" fill="#2e6a54"/>' +
      '<ellipse cx="132" cy="84" rx="70" ry="20" fill="#fbf4e4" stroke="#b69b74" stroke-width="2.4"/>' +
      '<ellipse cx="132" cy="85" rx="62" ry="15.5" fill="#4b2517"/>' +
      '<path d="M88 84 Q112 76 146 80 Q168 83 180 86" fill="none" stroke="#6c3925" stroke-width="3" stroke-linecap="round" opacity="0.65"/>' +
      '<g data-layer="canes"></g>' +
      '<g data-layer="cream"></g>' +
      '<g data-layer="marshmallows"></g>' +
      '<g data-layer="stars"></g>' +
      '</svg>'
    );
  }

  function buildCookieFaceMarkup(face) {
    if (face === 'smile') {
      return (
        '<ellipse cx="117" cy="63" rx="4.2" ry="2.4" fill="#e58f8a" opacity="0.82"/>' +
        '<ellipse cx="143" cy="63" rx="4.2" ry="2.4" fill="#e58f8a" opacity="0.82"/>' +
        '<path d="M117 55 Q121 50 125 55" fill="none" stroke="#fffdf8" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M135 55 Q139 50 143 55" fill="none" stroke="#fffdf8" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M120 64 Q130 73 140 64" fill="none" stroke="#fffdf8" stroke-width="2.8" stroke-linecap="round"/>'
      );
    }
    if (face === 'wink') {
      return (
        '<ellipse cx="117" cy="63" rx="4.2" ry="2.4" fill="#e58f8a" opacity="0.82"/>' +
        '<ellipse cx="143" cy="63" rx="4.2" ry="2.4" fill="#e58f8a" opacity="0.82"/>' +
        '<circle cx="121" cy="54.5" r="3.2" fill="#fffdf8"/>' +
        '<circle cx="121.5" cy="54.5" r="1.4" fill="#272220"/>' +
        '<path d="M135 52 L142 55 L135 58" fill="none" stroke="#fffdf8" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M121 65 Q131 72 140 63" fill="none" stroke="#fffdf8" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M132 68 Q136 73 139 67" fill="#e58f8a"/>'
      );
    }
    if (face === 'star') {
      return (
        '<ellipse cx="116" cy="64" rx="4.2" ry="2.4" fill="#e58f8a" opacity="0.85"/>' +
        '<ellipse cx="144" cy="64" rx="4.2" ry="2.4" fill="#e58f8a" opacity="0.85"/>' +
        '<polygon points="120,48 121.8,52.2 126.4,52.6 122.8,55.5 123.9,60 120,57.4 116.1,60 117.2,55.5 113.6,52.6 118.2,52.2" fill="#f3c567" stroke="#fffdf8" stroke-width="1"/>' +
        '<polygon points="140,48 141.8,52.2 146.4,52.6 142.8,55.5 143.9,60 140,57.4 136.1,60 137.2,55.5 133.6,52.6 138.2,52.2" fill="#f3c567" stroke="#fffdf8" stroke-width="1"/>' +
        '<path d="M123 64 Q130 74 137 64 Z" fill="#c84b47" stroke="#fffdf8" stroke-width="2" stroke-linejoin="round"/>'
      );
    }
    return (
      '<circle cx="122" cy="55" r="2.1" fill="#7d461b" opacity="0.55"/>' +
      '<circle cx="138" cy="55" r="2.1" fill="#7d461b" opacity="0.55"/>' +
      '<path d="M124 64 Q130 68 136 64" fill="none" stroke="#7d461b" stroke-width="2" stroke-linecap="round" opacity="0.5"/>'
    );
  }

  function buildCookieOutfitMarkup(outfit) {
    if (outfit === 'scarf') {
      return (
        '<path d="M111 76 Q130 84 149 76 L147 86 Q130 92 113 86 Z" fill="#c84b47" stroke="#8e2d2a" stroke-width="1.4"/>' +
        '<path d="M117 78 L116 86 M126 80 L126 88 M136 80 L136 88 M144 78 L145 86" stroke="#fbf4e4" stroke-width="2.2"/>' +
        '<path d="M135 84 L145 110 L134 112 L128 86 Z" fill="#c84b47" stroke="#8e2d2a" stroke-width="1.3"/>' +
        '<path d="M133 97 L141 96 M135 105 L143 104" stroke="#fbf4e4" stroke-width="2.2"/>' +
        '<circle cx="123" cy="99" r="3.2" fill="#fffdf8"/>' +
        '<circle cx="123" cy="112" r="3.2" fill="#fffdf8"/>'
      );
    }
    if (outfit === 'bow') {
      return (
        '<polygon points="130,81 115,74 115,88" fill="#e4b153" stroke="#966819" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<polygon points="130,81 145,74 145,88" fill="#e4b153" stroke="#966819" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<circle cx="130" cy="81" r="4.2" fill="#c84b47" stroke="#fffdf8" stroke-width="1.2"/>' +
        '<circle cx="130" cy="98" r="3.6" fill="#e4b153" stroke="#fffdf8" stroke-width="1.2"/>' +
        '<circle cx="130" cy="112" r="3.6" fill="#c84b47" stroke="#fffdf8" stroke-width="1.2"/>'
      );
    }
    if (outfit === 'sweater') {
      return (
        '<path d="M112 79 Q130 85 148 79 L157 92 L149 101 L145 96 L146 123 L114 123 L115 96 L111 101 L103 92 Z" fill="#2e6a54" stroke="#1b4334" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M115 101 L121 96 L127 101 L133 96 L139 101 L145 96" fill="none" stroke="#fbf4e4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="130" cy="111" r="3" fill="#c84b47" stroke="#fbf4e4" stroke-width="1"/>'
      );
    }
    return (
      '<circle cx="130" cy="96" r="3" fill="#fffdf8" opacity="0.65"/>' +
      '<circle cx="130" cy="110" r="3" fill="#fffdf8" opacity="0.65"/>'
    );
  }

  function buildCookieBaseSvg() {
    return (
      '<svg class="xc-cocoa-cookie-svg" viewBox="0 0 260 194" aria-label="糖霜姜饼人瓷盘">' +
      '<ellipse cx="130" cy="114" rx="108" ry="68" fill="#d8c39c" opacity="0.55"/>' +
      '<ellipse cx="130" cy="108" rx="104" ry="65" fill="#fbf4e4" stroke="#cbb288" stroke-width="2.5"/>' +
      '<ellipse cx="130" cy="108" rx="86" ry="51" fill="#f5ead2" stroke="#e4b153" stroke-width="1.6" stroke-dasharray="5 3"/>' +
      '<g transform="translate(202 136)">' +
      '<ellipse cx="-5" cy="2" rx="7" ry="3.8" transform="rotate(-25)" fill="#2e6a54"/>' +
      '<ellipse cx="5" cy="2" rx="7" ry="3.8" transform="rotate(25)" fill="#2e6a54"/>' +
      '<circle cx="0" cy="0" r="3" fill="#c84b47"/>' +
      '</g>' +
      '<g class="xc-cocoa-ginger-man" data-layer="ginger-man">' +
      '<circle cx="130" cy="57" r="23" fill="#be7639" stroke="#8a4e1d" stroke-width="2.4"/>' +
      '<path d="M113 77 L84 87 A10 10 0 0 0 88 106 L113 99 L114 126 L102 152 A11 11 0 0 0 121 161 L130 138 L139 161 A11 11 0 0 0 158 152 L146 126 L147 99 L172 106 A10 10 0 0 0 176 87 L147 77 Z" fill="#be7639" stroke="#8a4e1d" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M116 43 Q125 38 136 41" fill="none" stroke="#d9965b" stroke-width="3" stroke-linecap="round" opacity="0.6"/>' +
      '<path d="M91 86 Q94 95 90 104" fill="none" stroke="#fffdf8" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M169 86 Q166 95 170 104" fill="none" stroke="#fffdf8" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M106 146 Q114 149 122 154" fill="none" stroke="#fffdf8" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M154 146 Q146 149 138 154" fill="none" stroke="#fffdf8" stroke-width="2.8" stroke-linecap="round"/>' +
      '<g data-layer="cookie-outfit"></g>' +
      '<g data-layer="cookie-face"></g>' +
      '</g>' +
      '</svg>'
    );
  }

  XC.scenes.cocoa = function (container) {
    ensureStyles();
    container.innerHTML = '';

    var isCleanedUp = false;
    var activeTimers = new Set();
    var holdIntervalId = null;

    var state = {
      guestIndex: 0,
      cream: 0,
      toppings: {
        marshmallow: 0,
        star: 0,
        cane: 0
      },
      cookieFace: null,
      cookieOutfit: null,
      guestPose: 'idle',
      barnabyPose: 'idle',
      bonusSpoken: false,
      isServing: false,
      completed: false,
      lastPourSfxAt: 0
    };

    var dragState = null;
    var suppressClickType = null;
    var suppressPipeClick = false;

    function later(fn, ms) {
      var id = setTimeout(function () {
        activeTimers.delete(id);
        if (!isCleanedUp) fn();
      }, ms);
      activeTimers.add(id);
      return id;
    }

    function stopHoldPiping() {
      if (holdIntervalId !== null) {
        clearInterval(holdIntervalId);
        holdIntervalId = null;
      }
    }

    function recipientName() {
      return (XC.state && XC.state.recipient) || '小羽';
    }

    function currentGuest() {
      return GUESTS[state.guestIndex] || GUESTS[0];
    }

    function totalToppings() {
      return (
        state.toppings.marshmallow +
        state.toppings.star +
        state.toppings.cane
      );
    }

    function hasCookieDecor() {
      return Boolean(state.cookieFace || state.cookieOutfit);
    }

    function isReadyToServe() {
      return state.cream >= 80 && totalToppings() >= 1 && hasCookieDecor();
    }

    // Build DOM
    var sceneEl = makeEl('div', 'xc-cocoa-scene');

    // 1. Top Window Bar
    var windowBar = makeEl('section', 'xc-cocoa-window-bar');

    var hostCard = makeEl('div', 'xc-cocoa-host-card');
    var hostRow = makeEl('div', 'xc-cocoa-host-row');
    var hostAvatar = makeEl('div', 'xc-cocoa-host-avatar');
    var hostInfo = makeEl('div', 'xc-cocoa-host-info');
    var shopBadge = makeEl('div', 'xc-cocoa-shop-badge', '店长巴纳比 · 暖冬特调');
    var shopName = makeEl('div', 'xc-cocoa-shop-name', '巴纳比的热可可与姜饼工坊');
    hostInfo.appendChild(shopBadge);
    hostInfo.appendChild(shopName);
    hostRow.appendChild(hostAvatar);
    hostRow.appendChild(hostInfo);

    var progressBox = makeEl('div', 'xc-cocoa-progress-box');
    var progressText = makeEl('span', 'xc-cocoa-progress-text');
    var progressDots = makeEl('div', 'xc-cocoa-progress-dots');
    var dotEls = [0, 1, 2].map(function () {
      var d = makeEl('span', 'xc-cocoa-progress-dot');
      progressDots.appendChild(d);
      return d;
    });
    progressBox.appendChild(progressText);
    progressBox.appendChild(progressDots);
    hostCard.appendChild(hostRow);
    hostCard.appendChild(progressBox);

    var windowArch = makeEl('div', 'xc-cocoa-window-arch');
    var guestWrap = makeEl('div', 'xc-cocoa-guest-wrap');
    var starBurst = makeEl('div', 'xc-cocoa-star-burst');
    starBurst.innerHTML = starBurstSvg();
    windowArch.appendChild(guestWrap);
    windowArch.appendChild(starBurst);

    var ticketCard = makeEl('div', 'xc-cocoa-ticket-card');
    var guestHead = makeEl('div', 'xc-cocoa-guest-head');
    var guestTitleEl = makeEl('span', 'xc-cocoa-guest-title');
    var guestRoleEl = makeEl('span', 'xc-cocoa-guest-role');
    guestHead.appendChild(guestTitleEl);
    guestHead.appendChild(guestRoleEl);

    var speechEl = makeEl('p', 'xc-cocoa-speech');
    var recipeRow = makeEl('div', 'xc-cocoa-recipe-row');
    var recipeLabel = makeEl('span', 'xc-cocoa-recipe-tag-title', '心愿配方：');
    recipeRow.appendChild(recipeLabel);
    var recipePillEls = [0, 1, 2].map(function () {
      var pill = makeEl('span', 'xc-cocoa-recipe-pill');
      recipeRow.appendChild(pill);
      return pill;
    });

    ticketCard.appendChild(guestHead);
    ticketCard.appendChild(speechEl);
    ticketCard.appendChild(recipeRow);

    windowBar.appendChild(hostCard);
    windowBar.appendChild(windowArch);
    windowBar.appendChild(ticketCard);

    // 2. Middle Crafting Tray (Station A + Station B)
    var trayEl = makeEl('section', 'xc-cocoa-tray');

    // Station A: Hot Cocoa Mug
    var mugStation = makeEl('div', 'xc-cocoa-station xc-cocoa-station-mug');
    var mugHead = makeEl('div', 'xc-cocoa-station-head');
    var mugTitle = makeEl('span', 'xc-cocoa-station-title', '热可可奶油杯');
    var creamMeterEl = makeEl('span', 'xc-cocoa-meter-pill', '鲜奶油 0%');
    mugHead.appendChild(mugTitle);
    mugHead.appendChild(creamMeterEl);

    var mugStage = makeEl('div', 'xc-cocoa-mug-stage');
    mugStage.dataset.station = 'mug';
    mugStage.innerHTML = buildMugBaseSvg();
    var canesLayer = mugStage.querySelector('[data-layer="canes"]');
    var creamLayer = mugStage.querySelector('[data-layer="cream"]');
    var mallowLayer = mugStage.querySelector('[data-layer="marshmallows"]');
    var starsLayer = mugStage.querySelector('[data-layer="stars"]');

    var pipeHint = makeEl('div', 'xc-cocoa-pipe-hint', '按住杯口打圈挤上绵绵鲜奶油');
    var pipeBtn = makeEl('button', 'xc-cocoa-pipe-btn');
    pipeBtn.type = 'button';
    pipeBtn.dataset.action = 'pipe-cream';
    pipeBtn.innerHTML = pipingBagSvg() + '<span>挤奶油</span>';
    mugStage.appendChild(pipeHint);
    mugStage.appendChild(pipeBtn);

    var toppingsRow = makeEl('div', 'xc-cocoa-toppings-row');
    var toppingBtnMap = {};
    TOPPING_DEFS.forEach(function (def) {
      var btn = makeEl('button', 'xc-cocoa-topping-btn');
      btn.type = 'button';
      btn.dataset.topping = def.id;
      var iconSpan = makeEl('span', 'xc-cocoa-topping-icon');
      iconSpan.innerHTML = def.iconSvg;
      var textSpan = makeEl('span', 'xc-cocoa-topping-text', def.label);
      var countBadge = makeEl('span', 'xc-cocoa-count-badge', '0');
      btn.appendChild(iconSpan);
      btn.appendChild(textSpan);
      btn.appendChild(countBadge);
      toppingsRow.appendChild(btn);
      toppingBtnMap[def.id] = { btn: btn, badge: countBadge, def: def };
    });

    mugStation.appendChild(mugHead);
    mugStation.appendChild(mugStage);
    mugStation.appendChild(toppingsRow);

    // Station B: Gingerbread Cookie Decorator
    var cookieStation = makeEl('div', 'xc-cocoa-station xc-cocoa-station-cookie');
    var cookieHead = makeEl('div', 'xc-cocoa-station-head');
    var cookieTitle = makeEl('span', 'xc-cocoa-station-title', '手工糖霜姜饼人');
    var cookieStatusEl = makeEl('span', 'xc-cocoa-meter-pill', '挑选糖霜装扮');
    cookieHead.appendChild(cookieTitle);
    cookieHead.appendChild(cookieStatusEl);

    var cookieStage = makeEl('div', 'xc-cocoa-cookie-stage');
    cookieStage.innerHTML = buildCookieBaseSvg();
    var gingerManGroup = cookieStage.querySelector('[data-layer="ginger-man"]');
    var cookieFaceLayer = cookieStage.querySelector('[data-layer="cookie-face"]');
    var cookieOutfitLayer = cookieStage.querySelector('[data-layer="cookie-outfit"]');

    var icingGroup = makeEl('div', 'xc-cocoa-icing-group');

    var faceRow = makeEl('div', 'xc-cocoa-icing-row');
    faceRow.appendChild(makeEl('span', 'xc-cocoa-icing-label', '表情糖霜'));
    var faceBtnsWrap = makeEl('div', 'xc-cocoa-icing-btns');
    var faceBtnMap = {};
    FACE_DEFS.forEach(function (def) {
      var btn = makeEl('button', 'xc-cocoa-icing-btn', def.label);
      btn.type = 'button';
      btn.dataset.face = def.id;
      faceBtnsWrap.appendChild(btn);
      faceBtnMap[def.id] = btn;
    });
    faceRow.appendChild(faceBtnsWrap);

    var outfitRow = makeEl('div', 'xc-cocoa-icing-row');
    outfitRow.appendChild(makeEl('span', 'xc-cocoa-icing-label', '圣诞穿搭'));
    var outfitBtnsWrap = makeEl('div', 'xc-cocoa-icing-btns');
    var outfitBtnMap = {};
    OUTFIT_DEFS.forEach(function (def) {
      var btn = makeEl('button', 'xc-cocoa-icing-btn', def.label);
      btn.type = 'button';
      btn.dataset.outfit = def.id;
      outfitBtnsWrap.appendChild(btn);
      outfitBtnMap[def.id] = btn;
    });
    outfitRow.appendChild(outfitBtnsWrap);

    icingGroup.appendChild(faceRow);
    icingGroup.appendChild(outfitRow);

    cookieStation.appendChild(cookieHead);
    cookieStation.appendChild(cookieStage);
    cookieStation.appendChild(icingGroup);

    trayEl.appendChild(mugStation);
    trayEl.appendChild(cookieStation);

    // 3. Bottom Serve Bar
    var serveBar = makeEl('footer', 'xc-cocoa-serve-bar');
    var helperTipEl = makeEl('div', 'xc-cocoa-helper-tip');
    var serveActions = makeEl('div', 'xc-cocoa-serve-actions');

    var resetBtn = makeEl('button', 'xc-cocoa-reset-btn', '重调');
    resetBtn.type = 'button';
    resetBtn.dataset.action = 'reset-cup';

    var serveBtn = makeEl('button', 'xc-cocoa-serve-btn', '🛎️ 摇铃端给客人！');
    serveBtn.type = 'button';
    serveBtn.dataset.action = 'serve';

    serveActions.appendChild(resetBtn);
    serveActions.appendChild(serveBtn);
    serveBar.appendChild(helperTipEl);
    serveBar.appendChild(serveActions);

    // Floating finger-offset (-36px) tool
    var floatingTool = makeEl('div', 'xc-cocoa-floating-tool');

    sceneEl.appendChild(windowBar);
    sceneEl.appendChild(trayEl);
    sceneEl.appendChild(serveBar);
    sceneEl.appendChild(floatingTool);
    container.appendChild(sceneEl);

    function showFloatingTool(svgMarkup, clientX, clientY, isPipingNozzle) {
      if (typeof clientX !== 'number' || typeof clientY !== 'number') return;
      floatingTool.innerHTML = svgMarkup;
      floatingTool.classList.add('is-active');
      floatingTool.style.left = clientX + 'px';
      floatingTool.style.top = clientY - 36 + 'px';
      floatingTool.style.transform = isPipingNozzle
        ? 'translate(-18%, -92%)'
        : 'translate(-50%, -50%)';
    }

    function moveFloatingTool(clientX, clientY) {
      if (typeof clientX !== 'number' || typeof clientY !== 'number') return;
      floatingTool.style.left = clientX + 'px';
      floatingTool.style.top = clientY - 36 + 'px';
    }

    function hideFloatingTool() {
      floatingTool.classList.remove('is-active');
      mugStage.classList.remove('is-drop-hover');
    }

    function nudgeStation(stationEl) {
      stationEl.classList.remove('is-nudged');
      void stationEl.offsetWidth;
      stationEl.classList.add('is-nudged');
      later(function () {
        stationEl.classList.remove('is-nudged');
      }, 400);
    }

    function bounceCookie() {
      if (!gingerManGroup) return;
      gingerManGroup.classList.remove('is-bouncing');
      void gingerManGroup.offsetWidth;
      gingerManGroup.classList.add('is-bouncing');
      later(function () {
        gingerManGroup.classList.remove('is-bouncing');
      }, 460);
    }

    function syncCastArt() {
      hostAvatar.innerHTML = renderCharacterMarkup('barnaby', state.barnabyPose);
      var guest = currentGuest();
      guestWrap.dataset.guest = guest.id;
      guestWrap.dataset.pose = state.guestPose;
      guestWrap.innerHTML = renderCharacterMarkup(guest.id, state.guestPose);
    }

    function syncProgressAndTicket() {
      var guest = currentGuest();
      progressText.textContent =
        '第 ' + (state.guestIndex + 1) + ' / ' + GUESTS.length + ' 位冬夜客人';

      dotEls.forEach(function (dot, idx) {
        dot.classList.toggle('is-done', idx < state.guestIndex || state.completed);
        dot.classList.toggle(
          'is-active',
          idx === state.guestIndex && !state.completed
        );
      });

      guestTitleEl.textContent = guest.name;
      guestRoleEl.textContent = guest.role;

      var checks = [
        guest.checkCream(state),
        guest.checkTopping(state),
        guest.checkCookie(state)
      ];
      guest.tickets.forEach(function (t, idx) {
        var met = checks[idx];
        recipePillEls[idx].textContent = (met ? '✓ ' : '') + t.label;
        recipePillEls[idx].classList.toggle('is-met', met);
      });
    }

    function syncMugVisuals() {
      var pct = Math.round(state.cream);
      creamMeterEl.textContent =
        pct >= 100 ? '鲜奶油 100% ✨' : '鲜奶油 ' + pct + '%';
      creamMeterEl.classList.toggle('is-full', pct >= 80);
      pipeHint.classList.toggle('is-hidden', pct >= 80);

      if (canesLayer) {
        canesLayer.innerHTML = buildCanesMarkup(state.toppings.cane);
      }
      if (creamLayer) {
        creamLayer.innerHTML = buildCreamMarkup(state.cream);
      }
      if (mallowLayer) {
        mallowLayer.innerHTML = buildMarshmallowsMarkup(
          state.toppings.marshmallow,
          state.cream >= 35
        );
      }
      if (starsLayer) {
        starsLayer.innerHTML = buildStarsMarkup(
          state.toppings.star,
          state.cream >= 35
        );
      }

      Object.keys(toppingBtnMap).forEach(function (key) {
        var count = state.toppings[key] || 0;
        var entry = toppingBtnMap[key];
        entry.badge.textContent = '×' + count;
        entry.btn.classList.toggle('has-count', count > 0);
      });
    }

    function syncCookieVisuals() {
      if (cookieFaceLayer) {
        cookieFaceLayer.innerHTML = buildCookieFaceMarkup(state.cookieFace);
      }
      if (cookieOutfitLayer) {
        cookieOutfitLayer.innerHTML = buildCookieOutfitMarkup(state.cookieOutfit);
      }

      Object.keys(faceBtnMap).forEach(function (id) {
        var selected = state.cookieFace === id;
        faceBtnMap[id].classList.toggle('is-selected', selected);
        faceBtnMap[id].setAttribute('aria-pressed', selected ? 'true' : 'false');
      });

      Object.keys(outfitBtnMap).forEach(function (id) {
        var selected = state.cookieOutfit === id;
        outfitBtnMap[id].classList.toggle('is-selected', selected);
        outfitBtnMap[id].setAttribute('aria-pressed', selected ? 'true' : 'false');
      });

      var decorated = hasCookieDecor();
      cookieStatusEl.textContent = decorated ? '糖霜已装扮 ✓' : '挑选糖霜装扮';
      cookieStatusEl.classList.toggle('is-full', decorated);
    }

    function syncServeState() {
      var ready = isReadyToServe();
      serveBtn.classList.toggle('is-ready', ready && !state.isServing);
      serveBtn.setAttribute('aria-disabled', ready ? 'false' : 'true');

      if (state.isServing) {
        helperTipEl.textContent = '巴纳比正把暖心特调端给客人品尝～';
      } else if (state.cream < 80) {
        helperTipEl.textContent = '第 1 步：在热可可杯口打圈挤满绵绵鲜奶油（80%以上）～';
      } else if (totalToppings() < 1) {
        helperTipEl.textContent = '第 2 步：点一点或拖一颗小配料放进鲜奶油里～';
      } else if (!hasCookieDecor()) {
        helperTipEl.textContent = '第 3 步：给姜饼小人选上可爱的糖霜表情或圣诞穿搭～';
      } else {
        helperTipEl.textContent = '叮铃铃～特调完成啦！快摇铃端给客人吧！';
      }
    }

    function syncAll() {
      syncProgressAndTicket();
      syncMugVisuals();
      syncCookieVisuals();
      syncServeState();
    }

    function loadGuest(index) {
      state.guestIndex = index;
      state.cream = 0;
      state.toppings = { marshmallow: 0, star: 0, cane: 0 };
      state.cookieFace = null;
      state.cookieOutfit = null;
      state.guestPose = 'idle';
      state.barnabyPose = 'idle';
      state.bonusSpoken = false;
      state.isServing = false;

      trayEl.classList.remove('is-serving');
      starBurst.classList.remove('is-visible');
      guestWrap.classList.remove('is-cheering');
      guestWrap.classList.remove('is-entering');
      void guestWrap.offsetWidth;
      guestWrap.classList.add('is-entering');

      speechEl.className = 'xc-cocoa-speech';
      speechEl.textContent = currentGuest().orderLine;

      syncCastArt();
      syncAll();
    }

    function advanceCream(delta) {
      if (state.isServing || state.completed || state.cream >= 100) return;
      var prev = state.cream;
      state.cream = Math.min(100, state.cream + delta);

      var now = Date.now();
      if (now - state.lastPourSfxAt > 240) {
        state.lastPourSfxAt = now;
        playSfx('pour');
      }

      if (prev < 100 && state.cream >= 100) {
        state.barnabyPose = 'happy';
        hostAvatar.innerHTML = renderCharacterMarkup('barnaby', 'happy');
        playSfx('sparkle');
      }

      syncMugVisuals();
      syncProgressAndTicket();
      syncServeState();
    }

    function addTopping(type) {
      if (state.isServing || state.completed) return;
      if (!Object.prototype.hasOwnProperty.call(state.toppings, type)) return;

      state.toppings[type] += 1;
      var count = state.toppings[type];

      if (type === 'marshmallow') {
        playSfx('plop', (count - 1) % 6);
        if (count >= 5 && !state.bonusSpoken) {
          state.bonusSpoken = true;
          state.barnabyPose = 'happy';
          hostAvatar.innerHTML = renderCharacterMarkup('barnaby', 'happy');
          speechEl.className = 'xc-cocoa-speech is-bonus';
          speechEl.textContent = currentGuest().marshmallowBonusLine;
        }
      } else if (type === 'star') {
        playSfx('sparkle');
      } else {
        playSfx('tap');
      }

      syncMugVisuals();
      syncProgressAndTicket();
      syncServeState();
    }

    function selectFace(faceId) {
      if (state.isServing || state.completed) return;
      state.cookieFace = faceId;
      playSfx('tap');
      syncCookieVisuals();
      bounceCookie();
      syncProgressAndTicket();
      syncServeState();
    }

    function selectOutfit(outfitId) {
      if (state.isServing || state.completed) return;
      state.cookieOutfit = outfitId;
      playSfx('tap');
      syncCookieVisuals();
      bounceCookie();
      syncProgressAndTicket();
      syncServeState();
    }

    function isPointOverMug(clientX, clientY) {
      if (typeof mugStage.getBoundingClientRect !== 'function') return true;
      var rect = mugStage.getBoundingClientRect();
      if (!rect || (!rect.width && !rect.height)) return true;
      var pad = 34;
      var visualY = clientY - 36;
      var inX = clientX >= rect.left - pad && clientX <= rect.right + pad;
      var inY =
        (visualY >= rect.top - pad && visualY <= rect.bottom + pad) ||
        (clientY >= rect.top - pad && clientY <= rect.bottom + pad);
      return inX && inY;
    }

    function handleServe() {
      if (state.isServing || state.completed) return;

      if (state.cream < 80) {
        playSfx('tap');
        nudgeStation(mugStation);
        var creamHint = '先挤上香香的奶油再端给客人哟～';
        helperTipEl.textContent = creamHint;
        showToast(creamHint);
        return;
      }

      if (totalToppings() < 1) {
        playSfx('tap');
        nudgeStation(mugStation);
        var topHint = '再给热可可加一颗棉花糖或小配料吧～';
        helperTipEl.textContent = topHint;
        showToast(topHint);
        return;
      }

      if (!hasCookieDecor()) {
        playSfx('tap');
        nudgeStation(cookieStation);
        var cookieHint = '给姜饼人画上可爱的糖霜再端给客人哟～';
        helperTipEl.textContent = cookieHint;
        showToast(cookieHint);
        return;
      }

      state.isServing = true;
      stopHoldPiping();
      hideFloatingTool();

      var guest = currentGuest();
      var matched =
        guest.checkCream(state) &&
        guest.checkTopping(state) &&
        guest.checkCookie(state);

      state.guestPose = 'happy';
      state.barnabyPose = 'happy';
      syncCastArt();

      trayEl.classList.add('is-serving');
      guestWrap.classList.add('is-cheering');
      starBurst.classList.add('is-visible');

      speechEl.className = 'xc-cocoa-speech is-served';
      speechEl.textContent = matched
        ? guest.perfectLine
        : guest.creativeLine.replace('{name}', recipientName());

      playSfx('cheer');
      syncServeState();

      if (state.guestIndex < GUESTS.length - 1) {
        later(function () {
          playSfx('bell', (state.guestIndex + 1) * 2);
          loadGuest(state.guestIndex + 1);
        }, 1150);
      } else {
        dotEls[2].classList.add('is-done');
        dotEls[2].classList.remove('is-active');
        later(function () {
          if (state.completed || isCleanedUp) return;
          state.completed = true;
          if (typeof XC.awardStamp === 'function') {
            XC.awardStamp('cocoa');
          }
        }, 1100);
      }
    }

    // Piping pointer interaction (Mug Stage & Piping Bag Button)
    function startPipingGesture(e, fromPipeBtn) {
      if (state.isServing || state.completed) return;
      if (!fromPipeBtn && e && typeof e.preventDefault === 'function') {
        e.preventDefault();
      }
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation();

      var cx = e && typeof e.clientX === 'number' ? e.clientX : 0;
      var cy = e && typeof e.clientY === 'number' ? e.clientY : 0;

      dragState = {
        mode: 'pipe',
        fromPipeBtn: Boolean(fromPipeBtn),
        lastX: cx,
        lastY: cy
      };

      if (fromPipeBtn) {
        suppressPipeClick = true;
        later(function () {
          suppressPipeClick = false;
        }, 80);
      }

      showFloatingTool(pipingBagSvg(), cx, cy, true);
      advanceCream(16);

      stopHoldPiping();
      holdIntervalId = setInterval(function () {
        if (isCleanedUp || !dragState || dragState.mode !== 'pipe') {
          stopHoldPiping();
          return;
        }
        advanceCream(3.3);
      }, 45);
    }

    mugStage.addEventListener('pointerdown', function (e) {
      startPipingGesture(e, false);
    });
    pipeBtn.addEventListener('pointerdown', function (e) {
      startPipingGesture(e, true);
    });
    pipeBtn.addEventListener('click', function () {
      if (suppressPipeClick) {
        suppressPipeClick = false;
        return;
      }
      if (!dragState) advanceCream(28);
    });

    // Toppings tap + drag-and-drop with -36px finger offset
    Object.keys(toppingBtnMap).forEach(function (type) {
      var entry = toppingBtnMap[type];
      entry.btn.addEventListener('pointerdown', function (e) {
        if (state.isServing || state.completed) return;
        var cx = typeof e.clientX === 'number' ? e.clientX : 0;
        var cy = typeof e.clientY === 'number' ? e.clientY : 0;
        dragState = {
          mode: 'topping',
          toppingType: type,
          iconSvg: entry.def.iconSvg,
          startX: cx,
          startY: cy,
          moved: false
        };
      });

      entry.btn.addEventListener('click', function () {
        if (suppressClickType === type) {
          suppressClickType = null;
          return;
        }
        addTopping(type);
      });
    });

    // Cookie toggles
    Object.keys(faceBtnMap).forEach(function (faceId) {
      faceBtnMap[faceId].addEventListener('click', function () {
        selectFace(faceId);
      });
    });

    Object.keys(outfitBtnMap).forEach(function (outfitId) {
      outfitBtnMap[outfitId].addEventListener('click', function () {
        selectOutfit(outfitId);
      });
    });

    cookieStage.addEventListener('click', function () {
      if (state.isServing || state.completed) return;
      playSfx('tap');
      bounceCookie();
    });

    resetBtn.addEventListener('click', function () {
      if (state.isServing || state.completed) return;
      playSfx('tap');
      state.cream = 0;
      state.toppings = { marshmallow: 0, star: 0, cane: 0 };
      state.cookieFace = null;
      state.cookieOutfit = null;
      state.bonusSpoken = false;
      speechEl.className = 'xc-cocoa-speech';
      speechEl.textContent = currentGuest().orderLine;
      syncAll();
    });

    serveBtn.addEventListener('click', handleServe);

    function onGlobalPointerMove(e) {
      if (!dragState || isCleanedUp) return;
      var cx = typeof e.clientX === 'number' ? e.clientX : 0;
      var cy = typeof e.clientY === 'number' ? e.clientY : 0;

      if (dragState.mode === 'pipe') {
        var dx = cx - dragState.lastX;
        var dy = cy - dragState.lastY;
        var dist = Math.sqrt(dx * dx + dy * dy);
        dragState.lastX = cx;
        dragState.lastY = cy;
        moveFloatingTool(cx, cy);
        if (dist > 0) {
          advanceCream(dist * 0.42);
        }
      } else if (dragState.mode === 'topping') {
        var mx = cx - dragState.startX;
        var my = cy - dragState.startY;
        if (!dragState.moved && Math.sqrt(mx * mx + my * my) > 9) {
          dragState.moved = true;
          showFloatingTool(dragState.iconSvg, cx, cy, false);
        }
        if (dragState.moved) {
          moveFloatingTool(cx, cy);
          mugStage.classList.toggle('is-drop-hover', isPointOverMug(cx, cy));
        }
      }
    }

    function onGlobalPointerUp(e) {
      if (!dragState || isCleanedUp) return;
      var current = dragState;
      dragState = null;
      stopHoldPiping();
      hideFloatingTool();

      if (current.mode === 'topping') {
        var cx = e && typeof e.clientX === 'number' ? e.clientX : current.startX;
        var cy = e && typeof e.clientY === 'number' ? e.clientY : current.startY;
        var entry = toppingBtnMap[current.toppingType];
        var releasedOnBtn =
          !current.moved ||
          Boolean(
            entry &&
              e &&
              e.target &&
              typeof entry.btn.contains === 'function' &&
              entry.btn.contains(e.target)
          );

        if (releasedOnBtn) {
          suppressClickType = current.toppingType;
          later(function () {
            if (suppressClickType === current.toppingType) {
              suppressClickType = null;
            }
          }, 80);
        }

        if (!current.moved || isPointOverMug(cx, cy)) {
          addTopping(current.toppingType);
        }
      }
    }

    root.addEventListener('pointermove', onGlobalPointerMove);
    root.addEventListener('pointerup', onGlobalPointerUp);
    root.addEventListener('pointercancel', onGlobalPointerUp);

    loadGuest(0);

    return function cleanup() {
      isCleanedUp = true;
      dragState = null;
      stopHoldPiping();
      hideFloatingTool();

      activeTimers.forEach(function (id) {
        clearTimeout(id);
      });
      activeTimers.clear();

      root.removeEventListener('pointermove', onGlobalPointerMove);
      root.removeEventListener('pointerup', onGlobalPointerUp);
      root.removeEventListener('pointercancel', onGlobalPointerUp);
    };
  };
})();
