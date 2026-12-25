/* global window, globalThis */
(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  var XC = (root.XC = root.XC || {});

  var _uidSeq = 0;
  function nextUid(prefix, explicitUid) {
    if (explicitUid !== undefined && explicitUid !== null && explicitUid !== '') {
      return 'xc-' + prefix + '-' + String(explicitUid).replace(/[^a-zA-Z0-9_-]/g, '');
    }
    _uidSeq = (_uidSeq + 1) % 9000000;
    return 'xc-' + prefix + '-' + _uidSeq;
  }

  function escXml(val) {
    return String(val === undefined || val === null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function num(v, fallback) {
    var n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function r2(n) {
    return Math.round(n * 100) / 100;
  }

  function starPoints(cx, cy, outerR, innerR, count, startDeg) {
    var pts = [];
    var n = count || 5;
    var base = ((startDeg === undefined ? -90 : startDeg) * Math.PI) / 180;
    var step = Math.PI / n;
    for (var i = 0; i < n * 2; i++) {
      var rad = i % 2 === 0 ? outerR : innerR;
      var ang = base + i * step;
      pts.push(r2(cx + Math.cos(ang) * rad) + ',' + r2(cy + Math.sin(ang) * rad));
    }
    return pts.join(' ');
  }

  function sparklePath(cx, cy, rx, ry) {
    var a = r2(rx);
    var b = r2(ry === undefined ? rx : ry);
    var kx = r2(rx * 0.24);
    var ky = r2((ry === undefined ? rx : ry) * 0.24);
    return (
      'M ' + r2(cx) + ' ' + r2(cy - b) +
      ' Q ' + r2(cx + kx) + ' ' + r2(cy - ky) + ' ' + r2(cx + a) + ' ' + r2(cy) +
      ' Q ' + r2(cx + kx) + ' ' + r2(cy + ky) + ' ' + r2(cx) + ' ' + r2(cy + b) +
      ' Q ' + r2(cx - kx) + ' ' + r2(cy + ky) + ' ' + r2(cx - a) + ' ' + r2(cy) +
      ' Q ' + r2(cx - kx) + ' ' + r2(cy - ky) + ' ' + r2(cx) + ' ' + r2(cy - b) + ' Z'
    );
  }

  function snowflakeGroup(cx, cy, rad, stroke, sw) {
    var d1 = r2(rad);
    var d2 = r2(rad * 0.71);
    var t = r2(rad * 0.45);
    return (
      '<g stroke="' + stroke + '" stroke-width="' + (sw || 1.5) + '" stroke-linecap="round">' +
        '<line x1="' + r2(cx - d1) + '" y1="' + r2(cy) + '" x2="' + r2(cx + d1) + '" y2="' + r2(cy) + '"/>' +
        '<line x1="' + r2(cx) + '" y1="' + r2(cy - d1) + '" x2="' + r2(cx) + '" y2="' + r2(cy + d1) + '"/>' +
        '<line x1="' + r2(cx - d2) + '" y1="' + r2(cy - d2) + '" x2="' + r2(cx + d2) + '" y2="' + r2(cy + d2) + '"/>' +
        '<line x1="' + r2(cx - d2) + '" y1="' + r2(cy + d2) + '" x2="' + r2(cx + d2) + '" y2="' + r2(cy - d2) + '"/>' +
        '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(t * 0.35) + '" fill="' + stroke + '" stroke="none"/>' +
      '</g>'
    );
  }

  function musicNoteGroup(x, y, scale, color) {
    var s = scale || 1;
    var c = color || '#e4b153';
    return (
      '<g transform="translate(' + r2(x) + ',' + r2(y) + ') scale(' + r2(s) + ')" fill="' + c + '">' +
        '<ellipse cx="0" cy="8" rx="4.2" ry="3.1" transform="rotate(-18 0 8)"/>' +
        '<rect x="2.6" y="-5" width="2" height="13" rx="1"/>' +
        '<path d="M 3.6 -5 C 8 -4 11 -1 10.5 3.5 C 9.4 0.5 6.8 -1.2 4.6 -1.4 Z"/>' +
      '</g>'
    );
  }

  function happySparkles() {
    return (
      '<g>' +
        '<path d="' + sparklePath(24, 38, 7, 9) + '" fill="#f3c567"/>' +
        '<path d="' + sparklePath(136, 34, 8, 10) + '" fill="#e4b153"/>' +
        '<path d="' + sparklePath(18, 86, 4.5, 5.5) + '" fill="#fbf4e4"/>' +
        '<path d="' + sparklePath(143, 82, 5, 6.5) + '" fill="#f3c567"/>' +
        '<polygon points="' + starPoints(34, 22, 5.5, 2.4, 5, -90) + '" fill="#e4b153"/>' +
        '<polygon points="' + starPoints(126, 20, 5, 2.2, 5, -72) + '" fill="#fbf4e4"/>' +
      '</g>'
    );
  }

  function wrapSvg(viewBox, body, opts, extraAttrs) {
    var cls = opts && opts.className ? ' class="' + escXml(opts.className) + '"' : '';
    var ext = extraAttrs ? ' ' + extraAttrs : '';
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + viewBox + '"' + cls + ext + '>' +
      body +
      '</svg>'
    );
  }

  // ============================================================================
  // 1. CHARACTERS (viewBox="0 0 160 170")
  // ============================================================================

  function renderPip(pose, uid) {
    var p = ['idle', 'happy', 'snowhat', 'shhh'].indexOf(pose) >= 0 ? pose : 'idle';
    var bodyGrad = uid + '-body';
    var bellyGrad = uid + '-belly';

    var defs =
      '<defs>' +
        '<linearGradient id="' + bodyGrad + '" x1="0.2" y1="0" x2="0.85" y2="1">' +
          '<stop offset="0%" stop-color="#2a446e"/>' +
          '<stop offset="55%" stop-color="#1d3152"/>' +
          '<stop offset="100%" stop-color="#122038"/>' +
        '</linearGradient>' +
        '<linearGradient id="' + bellyGrad + '" x1="0.3" y1="0" x2="0.7" y2="1">' +
          '<stop offset="0%" stop-color="#fffaf0"/>' +
          '<stop offset="75%" stop-color="#fbf4e4"/>' +
          '<stop offset="100%" stop-color="#eadbc0"/>' +
        '</linearGradient>' +
      '</defs>';

    var feet =
      '<g>' +
        '<ellipse cx="80" cy="157" rx="44" ry="7.5" fill="#13223b" opacity="0.2"/>' +
        '<path d="M 52 149 C 48 153 49 157 57 157 C 61 157 64 156 67 154 C 69 156 72 155 72 151 Z" fill="#e4b153" stroke="#b98529" stroke-width="1.2"/>' +
        '<path d="M 108 149 C 112 153 111 157 103 157 C 99 157 96 156 93 154 C 91 156 88 155 88 151 Z" fill="#e4b153" stroke="#b98529" stroke-width="1.2"/>' +
      '</g>';

    var leftFlipper = '';
    var rightFlipper = '';
    var overBeakFlipper = '';

    if (p === 'idle') {
      leftFlipper =
        '<path d="M 46 84 C 24 72 18 52 25 46 C 31 41 43 55 51 74 Z" fill="#1d3152" stroke="#122038" stroke-width="1.2"/>' +
        '<path d="M 27 50 C 31 49 38 58 44 70" fill="none" stroke="#39588a" stroke-width="2" stroke-linecap="round" opacity="0.6"/>';
      rightFlipper =
        '<path d="M 114 86 C 127 98 130 118 122 124 C 115 128 109 114 109 98 Z" fill="#192b48" stroke="#122038" stroke-width="1.2"/>';
    } else if (p === 'happy') {
      leftFlipper =
        '<path d="M 47 84 C 24 66 15 44 23 38 C 30 33 44 50 52 72 Z" fill="#1d3152" stroke="#122038" stroke-width="1.2"/>';
      rightFlipper =
        '<path d="M 113 84 C 136 66 145 44 137 38 C 130 33 116 50 108 72 Z" fill="#1d3152" stroke="#122038" stroke-width="1.2"/>';
    } else if (p === 'snowhat') {
      leftFlipper =
        '<path d="M 45 88 C 24 94 17 109 24 115 C 30 119 42 108 49 97 Z" fill="#1d3152" stroke="#122038" stroke-width="1.2"/>';
      rightFlipper =
        '<path d="M 115 88 C 136 94 143 109 136 115 C 130 119 118 108 111 97 Z" fill="#1d3152" stroke="#122038" stroke-width="1.2"/>';
    } else if (p === 'shhh') {
      rightFlipper =
        '<path d="M 114 86 C 127 98 129 118 121 123 C 114 127 109 113 109 98 Z" fill="#192b48" stroke="#122038" stroke-width="1.2"/>';
      overBeakFlipper =
        '<g>' +
          '<path d="M 44 96 C 34 86 48 68 75 66 C 82 65.5 85 70 81 74 C 72 82 56 98 44 96 Z" fill="#1d3152" stroke="#101b2e" stroke-width="1.5"/>' +
          '<path d="M 50 88 C 58 78 68 71 77 69" fill="none" stroke="#3c5d91" stroke-width="2" stroke-linecap="round" opacity="0.65"/>' +
          '<path d="M 94 59 C 98 57 101 60 99 63" fill="none" stroke="#e4b153" stroke-width="1.6" stroke-linecap="round"/>' +
          '<circle cx="104" cy="56" r="1.5" fill="#e4b153"/>' +
        '</g>';
    }

    var torso =
      '<g>' +
        '<path d="M 80 34 C 52 34 39 62 39 103 C 39 136 55 152 80 152 C 105 152 121 136 121 103 C 121 62 108 34 80 34 Z" fill="url(#' + bodyGrad + ')"/>' +
        '<path d="M 80 76 C 60 76 50 94 50 119 C 50 140 62 149 80 149 C 98 149 110 140 110 119 C 110 94 100 76 80 76 Z" fill="url(#' + bellyGrad + ')"/>' +
        // Mail satchel strap & bag
        '<path d="M 55 78 L 107 124" fill="none" stroke="#7a4b2e" stroke-width="4.2" stroke-linecap="round"/>' +
        '<g transform="translate(95, 114) rotate(-8)">' +
          '<rect x="0" y="0" width="26" height="20" rx="4" fill="#8b5a3c" stroke="#5c3822" stroke-width="1.3"/>' +
          '<polygon points="3,2 21,-4 23,8 5,11" fill="#fbf4e4" stroke="#decba6" stroke-width="0.9"/>' +
          '<circle cx="14" cy="3" r="2.2" fill="#c84b47"/>' +
          '<path d="M 0 3 L 13 11 L 26 3 L 26 0 L 0 0 Z" fill="#a26c4b" stroke="#5c3822" stroke-width="1.1"/>' +
          '<rect x="11" y="8" width="4" height="4" rx="1" fill="#e4b153"/>' +
        '</g>' +
        // Postman capelet with brass buttons & post-horn crest
        '<path d="M 43 76 C 41 91 47 101 60 103 L 76 84 L 84 84 L 100 103 C 113 101 119 91 117 76 C 104 71 56 71 43 76 Z" fill="#162742" stroke="#e4b153" stroke-width="1.6"/>' +
        '<circle cx="73" cy="89" r="2.5" fill="#f3c567" stroke="#b98529" stroke-width="0.9"/>' +
        '<circle cx="87" cy="89" r="2.5" fill="#f3c567" stroke="#b98529" stroke-width="0.9"/>' +
        // Miniature brass post-horn on cape
        '<g transform="translate(54, 89) scale(0.68)" fill="none" stroke="#f3c567" stroke-width="2" stroke-linecap="round">' +
          '<circle cx="6" cy="5" r="3.5"/>' +
          '<path d="M 1 5 L 13 5 L 16 2 L 16 8 L 13 5"/>' +
        '</g>' +
      '</g>';

    var scarf =
      '<g>' +
        '<path d="M 49 73 C 62 81 98 81 111 73 C 113 78 111 83 104 85 C 88 89 72 89 56 85 C 49 83 47 78 49 73 Z" fill="#c84b47" stroke="#9c3330" stroke-width="1.3"/>' +
        '<path d="M 60 76 L 59 85 M 70 78 L 69 87 M 80 78 L 80 87 M 90 78 L 91 87 M 100 76 L 101 85" stroke="#9c3330" stroke-width="1.4" opacity="0.65"/>' +
        '<path d="M 88 82 C 93 92 95 104 90 112 L 102 113 C 106 103 104 90 98 81 Z" fill="#c84b47" stroke="#9c3330" stroke-width="1.2"/>' +
        '<line x1="91" y1="107" x2="102.5" y2="108" stroke="#e4b153" stroke-width="2.2"/>' +
        '<path d="M 91 112 L 89 117 M 95 113 L 94 118 M 99 113 L 100 118 M 102 113 L 104 117" stroke="#c84b47" stroke-width="1.6" stroke-linecap="round"/>' +
      '</g>';

    // Head mask & cheeks
    var faceMask =
      '<path d="M 55 56 C 55 46 66 44 75 51 C 78 53 82 53 85 51 C 94 44 105 46 105 56 C 105 68 95 74 80 74 C 65 74 55 68 55 56 Z" fill="#fbf4e4"/>' +
      '<ellipse cx="59" cy="64" rx="6.2" ry="3.8" fill="#e58f8a" opacity="' + (p === 'happy' ? '0.8' : '0.6') + '"/>' +
      '<ellipse cx="101" cy="64" rx="6.2" ry="3.8" fill="#e58f8a" opacity="' + (p === 'happy' ? '0.8' : '0.6') + '"/>';

    var eyesAndBeak = '';
    if (p === 'happy') {
      eyesAndBeak =
        '<path d="M 62 57 Q 67 50 72 57" fill="none" stroke="#272220" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path d="M 88 57 Q 93 50 98 57" fill="none" stroke="#272220" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path d="M 72 62 Q 80 57 88 62 Q 80 73 72 62 Z" fill="#c84b47"/>' +
        '<path d="M 71 62 Q 80 56 89 62 Q 80 67 71 62 Z" fill="#e4b153" stroke="#b98529" stroke-width="1"/>';
    } else if (p === 'snowhat') {
      eyesAndBeak =
        '<circle cx="67" cy="56" r="5.3" fill="#272220"/>' +
        '<circle cx="65.3" cy="54.2" r="2" fill="#ffffff"/>' +
        '<circle cx="68.8" cy="57.8" r="0.9" fill="#ffffff"/>' +
        '<circle cx="93" cy="56" r="5.3" fill="#272220"/>' +
        '<circle cx="91.3" cy="54.2" r="2" fill="#ffffff"/>' +
        '<circle cx="94.8" cy="57.8" r="0.9" fill="#ffffff"/>' +
        '<path d="M 61 48 Q 67 45 72 48" fill="none" stroke="#272220" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M 88 48 Q 93 45 99 48" fill="none" stroke="#272220" stroke-width="1.8" stroke-linecap="round"/>' +
        '<ellipse cx="80" cy="64.5" rx="6.2" ry="4.8" fill="#e4b153" stroke="#b98529" stroke-width="1"/>' +
        '<circle cx="80" cy="65.5" r="2.1" fill="#9c3330"/>';
    } else if (p === 'shhh') {
      eyesAndBeak =
        '<circle cx="67" cy="56" r="4.3" fill="#272220"/>' +
        '<circle cx="65.6" cy="54.6" r="1.7" fill="#ffffff"/>' +
        '<circle cx="93" cy="56" r="4.3" fill="#272220"/>' +
        '<circle cx="91.6" cy="54.6" r="1.7" fill="#ffffff"/>' +
        '<path d="M 62 52 Q 67 50 72 52.5" fill="none" stroke="#1d3152" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M 88 52.5 Q 93 50 98 52" fill="none" stroke="#1d3152" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M 72 62 Q 80 57 88 62 Q 80 68 72 62 Z" fill="#e4b153" stroke="#b98529" stroke-width="1"/>';
    } else {
      eyesAndBeak =
        '<circle cx="67" cy="56" r="4.5" fill="#272220"/>' +
        '<circle cx="65.5" cy="54.4" r="1.8" fill="#ffffff"/>' +
        '<circle cx="68.5" cy="57.5" r="0.8" fill="#ffffff"/>' +
        '<circle cx="93" cy="56" r="4.5" fill="#272220"/>' +
        '<circle cx="91.5" cy="54.4" r="1.8" fill="#ffffff"/>' +
        '<circle cx="94.5" cy="57.5" r="0.8" fill="#ffffff"/>' +
        '<path d="M 71.5 62 Q 80 56.5 88.5 62 Q 80 69 71.5 62 Z" fill="#e4b153" stroke="#b98529" stroke-width="1"/>' +
        '<path d="M 74 63 Q 80 66 86 63" fill="none" stroke="#b98529" stroke-width="1.1" stroke-linecap="round"/>';
    }

    var cap =
      '<g>' +
        '<path d="M 52 38 C 51 24 64 19 80 19 C 96 19 109 24 108 38 Z" fill="#1d3152" stroke="#101b2e" stroke-width="1.4"/>' +
        '<rect x="52" y="34" width="56" height="5" rx="2" fill="#c84b47"/>' +
        '<path d="M 50 38 C 65 35 95 35 110 38 C 105 44 55 44 50 38 Z" fill="#101b2e" stroke="#e4b153" stroke-width="1"/>' +
        '<circle cx="80" cy="29" r="3.6" fill="#f3c567" stroke="#b98529" stroke-width="1"/>' +
      '</g>';

    var snowPuff = '';
    if (p === 'snowhat') {
      snowPuff =
        '<g>' +
          '<path d="M 44 33 C 38 33 35 25 41 20 C 40 12 49 7 57 10 C 62 3 77 2 84 8 C 92 3 105 7 107 15 C 115 16 119 25 113 31 C 116 36 108 39 99 37 C 87 40 66 40 44 33 Z" fill="#dcebf7"/>' +
          '<path d="M 46 31 C 41 30 40 23 45 19 C 44 12 52 8 59 11 C 64 5 77 4 83 9 C 91 5 102 9 104 16 C 111 17 114 24 109 29 C 95 34 62 34 46 31 Z" fill="#ffffff"/>' +
          '<circle cx="49" cy="40" r="3.2" fill="#ffffff"/>' +
          '<circle cx="109" cy="42" r="2.6" fill="#ffffff"/>' +
          snowflakeGroup(24, 28, 5.5, '#dcebf7', 1.5) +
          snowflakeGroup(136, 26, 6, '#fbf4e4', 1.5) +
          snowflakeGroup(20, 62, 4.5, '#dcebf7', 1.3) +
          snowflakeGroup(139, 60, 4.8, '#dcebf7', 1.3) +
          '<circle cx="34" cy="14" r="2.2" fill="#ffffff" opacity="0.85"/>' +
          '<circle cx="126" cy="13" r="2.4" fill="#ffffff" opacity="0.85"/>' +
        '</g>';
    }

    var extras = p === 'happy' ? happySparkles() : '';

    return (
      defs +
      feet +
      leftFlipper +
      rightFlipper +
      torso +
      scarf +
      faceMask +
      eyesAndBeak +
      cap +
      snowPuff +
      overBeakFlipper +
      extras
    );
  }

  function renderBarnaby(pose, uid) {
    var p = pose === 'happy' ? 'happy' : 'idle';
    var furGrad = uid + '-fur';
    var apronPat = uid + '-apron';

    var defs =
      '<defs>' +
        '<linearGradient id="' + furGrad + '" x1="0.2" y1="0" x2="0.85" y2="1">' +
          '<stop offset="0%" stop-color="#a26b48"/>' +
          '<stop offset="60%" stop-color="#865335"/>' +
          '<stop offset="100%" stop-color="#693e24"/>' +
        '</linearGradient>' +
        '<clipPath id="' + apronPat + '">' +
          '<path d="M 52 86 L 108 86 L 116 146 C 95 152 65 152 44 146 Z"/>' +
        '</clipPath>' +
      '</defs>';

    var base =
      '<ellipse cx="80" cy="158" rx="46" ry="7.5" fill="#13223b" opacity="0.2"/>' +
      '<ellipse cx="62" cy="150" rx="12" ry="7" fill="#693e24"/>' +
      '<ellipse cx="98" cy="150" rx="12" ry="7" fill="#693e24"/>';

    var ears =
      '<circle cx="51" cy="40" r="12.5" fill="#865335" stroke="#693e24" stroke-width="1.3"/>' +
      '<circle cx="51" cy="40" r="6.8" fill="#cfa382"/>' +
      '<circle cx="109" cy="40" r="12.5" fill="#865335" stroke="#693e24" stroke-width="1.3"/>' +
      '<circle cx="109" cy="40" r="6.8" fill="#cfa382"/>';

    var armsAndWhisk = '';
    if (p === 'happy') {
      armsAndWhisk =
        '<path d="M 48 92 C 26 78 21 56 30 50 C 37 46 46 60 54 78 Z" fill="#865335" stroke="#693e24" stroke-width="1.2"/>' +
        '<path d="M 112 92 C 134 76 140 54 131 48 C 124 44 114 58 106 78 Z" fill="#865335" stroke="#693e24" stroke-width="1.2"/>' +
        // Whisk held high on viewer's right
        '<g transform="translate(132, 46) rotate(18)">' +
          '<rect x="-3" y="0" width="6" height="19" rx="2.5" fill="#b98529" stroke="#7a5215" stroke-width="1"/>' +
          '<ellipse cx="0" cy="-10" rx="7" ry="11" fill="none" stroke="#dcebf7" stroke-width="1.6"/>' +
          '<ellipse cx="0" cy="-10" rx="3.8" ry="11" fill="none" stroke="#fbf4e4" stroke-width="1.5"/>' +
          '<circle cx="4" cy="-17" r="2.6" fill="#59331d"/>' +
        '</g>';
    } else {
      armsAndWhisk =
        '<path d="M 47 92 C 30 98 28 118 38 122 C 46 125 51 112 52 99 Z" fill="#865335" stroke="#693e24" stroke-width="1.2"/>' +
        '<path d="M 113 92 C 131 86 136 70 128 63 C 121 58 112 70 107 84 Z" fill="#865335" stroke="#693e24" stroke-width="1.2"/>' +
        '<g transform="translate(128, 60) rotate(14)">' +
          '<rect x="-3" y="0" width="6" height="20" rx="2.5" fill="#b98529" stroke="#7a5215" stroke-width="1"/>' +
          '<ellipse cx="0" cy="-10" rx="7" ry="11" fill="none" stroke="#dcebf7" stroke-width="1.6"/>' +
          '<ellipse cx="0" cy="-10" rx="3.8" ry="11" fill="none" stroke="#fbf4e4" stroke-width="1.5"/>' +
          '<path d="M -2 -16 C 1 -20 5 -18 4 -14 C 3 -11 -3 -12 -2 -16 Z" fill="#59331d"/>' +
        '</g>';
    }

    var bodyAndApron =
      '<path d="M 80 68 C 50 68 40 96 42 132 C 43 148 58 152 80 152 C 102 152 117 148 118 132 C 120 96 110 68 80 68 Z" fill="url(#' + furGrad + ')"/>' +
      // Apron neck strap & pine-striped apron
      '<path d="M 62 74 L 56 88 M 98 74 L 104 88" stroke="#1f4c3b" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M 52 86 L 108 86 L 116 146 C 95 152 65 152 44 146 Z" fill="#2e6a54"/>' +
      '<g clip-path="url(#' + apronPat + ')" stroke="#fbf4e4" stroke-width="2.6" opacity="0.72">' +
        '<line x1="56" y1="84" x2="52" y2="152"/>' +
        '<line x1="68" y1="84" x2="66" y2="152"/>' +
        '<line x1="80" y1="84" x2="80" y2="152"/>' +
        '<line x1="92" y1="84" x2="94" y2="152"/>' +
        '<line x1="104" y1="84" x2="108" y2="152"/>' +
      '</g>' +
      '<path d="M 52 86 L 108 86 L 116 146 C 95 152 65 152 44 146 Z" fill="none" stroke="#1f4c3b" stroke-width="1.5"/>' +
      '<path d="M 48 112 L 112 112" stroke="#1f4c3b" stroke-width="3"/>' +
      // Apron pocket with tiny candy cane
      '<rect x="66" y="118" width="28" height="19" rx="5" fill="#1f4c3b" stroke="#fbf4e4" stroke-width="1.2"/>' +
      '<path d="M 86 118 L 86 110 A 4 4 0 0 1 94 110 L 94 112" fill="none" stroke="#fbf4e4" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M 86 115 L 86 113 M 89 107 L 91 107" stroke="#c84b47" stroke-width="3" stroke-linecap="round"/>' +
      // Berry bow tie at collar
      '<g transform="translate(80, 81)">' +
        '<polygon points="0,0 -11,-5 -11,5" fill="#c84b47" stroke="#9c3330" stroke-width="1"/>' +
        '<polygon points="0,0 11,-5 11,5" fill="#c84b47" stroke="#9c3330" stroke-width="1"/>' +
        '<circle cx="0" cy="0" r="3" fill="#e4b153"/>' +
      '</g>';

    var head =
      '<ellipse cx="80" cy="56" rx="31" ry="26" fill="url(#' + furGrad + ')" stroke="#693e24" stroke-width="1.2"/>' +
      '<ellipse cx="80" cy="63" rx="14.5" ry="11" fill="#dfb694"/>' +
      '<ellipse cx="58" cy="62" rx="5.8" ry="3.6" fill="#e58f8a" opacity="0.65"/>' +
      '<ellipse cx="102" cy="62" rx="5.8" ry="3.6" fill="#e58f8a" opacity="0.65"/>' +
      '<ellipse cx="80" cy="58.5" rx="5.2" ry="3.7" fill="#272220"/>' +
      '<ellipse cx="78.5" cy="57.4" rx="1.6" ry="0.9" fill="#fbf4e4" opacity="0.7"/>';

    var expression = '';
    if (p === 'happy') {
      expression =
        '<path d="M 62 52 Q 67 46 72 52" fill="none" stroke="#272220" stroke-width="2.7" stroke-linecap="round"/>' +
        '<path d="M 88 52 Q 93 46 98 52" fill="none" stroke="#272220" stroke-width="2.7" stroke-linecap="round"/>' +
        '<path d="M 73 64 Q 80 73 87 64 Z" fill="#c84b47" stroke="#272220" stroke-width="1.4"/>' +
        '<line x1="80" y1="62" x2="80" y2="65" stroke="#272220" stroke-width="1.5"/>';
    } else {
      expression =
        '<circle cx="66.5" cy="52" r="4" fill="#272220"/>' +
        '<circle cx="65.2" cy="50.6" r="1.5" fill="#ffffff"/>' +
        '<circle cx="93.5" cy="52" r="4" fill="#272220"/>' +
        '<circle cx="92.2" cy="50.6" r="1.5" fill="#ffffff"/>' +
        '<path d="M 80 62 L 80 66 M 74 65.5 Q 80 70 86 65.5" fill="none" stroke="#272220" stroke-width="1.7" stroke-linecap="round"/>';
    }

    // Cream baker's beret tilted cozily
    var beret =
      '<g transform="translate(80, 31) rotate(-7)">' +
        '<path d="M -26 6 C -33 -4 -20 -16 2 -16 C 24 -16 35 -3 25 6 Z" fill="#fbf4e4" stroke="#decba6" stroke-width="1.5"/>' +
        '<path d="M -14 -12 C -8 -8 -6 -2 -7 3 M 8 -13 C 12 -8 13 -2 11 3" fill="none" stroke="#decba6" stroke-width="1.3" stroke-linecap="round"/>' +
        '<rect x="-24" y="4" width="48" height="5" rx="2" fill="#2e6a54"/>' +
        '<path d="M -1 -16 C 0 -20 4 -20 3 -16" fill="none" stroke="#e4b153" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g>';

    var steamAndSparkles =
      p === 'happy'
        ? happySparkles() +
          '<path d="M 32 48 C 28 42 36 37 32 30" fill="none" stroke="#fbf4e4" stroke-width="2" stroke-linecap="round" opacity="0.7"/>'
        : '';

    return defs + base + ears + armsAndWhisk + bodyAndApron + head + expression + beret + steamAndSparkles;
  }

  function renderSam(pose, uid) {
    var p = ['idle', 'drumming', 'happy'].indexOf(pose) >= 0 ? pose : 'idle';
    var coatGrad = uid + '-shiba';

    var defs =
      '<defs>' +
        '<linearGradient id="' + coatGrad + '" x1="0.2" y1="0" x2="0.85" y2="1">' +
          '<stop offset="0%" stop-color="#eab260"/>' +
          '<stop offset="65%" stop-color="#d8973f"/>' +
          '<stop offset="100%" stop-color="#b87828"/>' +
        '</linearGradient>' +
      '</defs>';

    var groundAndTail =
      '<ellipse cx="80" cy="159" rx="48" ry="7.5" fill="#13223b" opacity="0.2"/>' +
      // Curled Shiba Inu tail
      '<g transform="translate(112, 122)' + (p !== 'idle' ? ' rotate(8)' : '') + '">' +
        '<path d="M 0 10 C 16 8 25 -4 19 -15 C 14 -23 2 -20 2 -11 C 2 -5 8 -3 10 -7" fill="url(#' + coatGrad + ')" stroke="#b87828" stroke-width="1.3"/>' +
        '<path d="M 18 -14 C 14 -22 3 -19 3 -11 C 3 -6 8 -5 10 -8 Z" fill="#fbf4e4"/>' +
        (p !== 'idle'
          ? '<path d="M 24 -12 Q 29 -6 26 2 M 28 -16 Q 34 -9 31 0" fill="none" stroke="#f3c567" stroke-width="1.6" stroke-linecap="round"/>'
          : '') +
      '</g>';

    var bodyAndScarf =
      '<path d="M 80 74 C 55 74 47 96 49 128 C 50 142 62 147 80 147 C 98 147 110 142 111 128 C 113 96 105 74 80 74 Z" fill="url(#' + coatGrad + ')"/>' +
      '<path d="M 80 84 C 66 84 60 98 61 122 C 62 136 70 142 80 142 C 90 142 98 136 99 122 C 100 98 94 84 80 84 Z" fill="#fbf4e4"/>' +
      // Pine knit scarf
      '<path d="M 52 77 C 64 85 96 85 108 77 C 110 82 107 87 101 89 C 87 93 73 93 59 89 C 53 87 50 82 52 77 Z" fill="#2e6a54" stroke="#1f4c3b" stroke-width="1.3"/>' +
      '<line x1="62" y1="81" x2="62" y2="89" stroke="#e4b153" stroke-width="2"/>' +
      '<line x1="80" y1="83" x2="80" y2="91" stroke="#e4b153" stroke-width="2"/>' +
      '<line x1="98" y1="81" x2="98" y2="89" stroke="#e4b153" stroke-width="2"/>' +
      '<path d="M 90 87 L 99 112 L 110 109 L 100 85 Z" fill="#2e6a54" stroke="#1f4c3b" stroke-width="1.2"/>' +
      '<line x1="97" y1="106" x2="108" y2="103" stroke="#e4b153" stroke-width="2.2"/>';

    var headRot = p === 'drumming' ? ' transform="rotate(-5 80 54)"' : '';
    var head =
      '<g' + headRot + '>' +
        // Pointed Shiba ears
        '<polygon points="50,45 43,17 67,31" fill="url(#' + coatGrad + ')" stroke="#b87828" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<polygon points="52,42 47,23 63,33" fill="#fbf4e4"/>' +
        '<polygon points="110,45 117,17 93,31" fill="url(#' + coatGrad + ')" stroke="#b87828" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<polygon points="108,42 113,23 97,33" fill="#fbf4e4"/>' +
        // Earmuff headband
        '<path d="M 43 52 C 44 22 116 22 117 52" fill="none" stroke="#6d6157" stroke-width="3.6" stroke-linecap="round"/>' +
        // Shiba head & cream urajiro cheeks
        '<ellipse cx="80" cy="54" rx="30" ry="25" fill="url(#' + coatGrad + ')" stroke="#b87828" stroke-width="1.2"/>' +
        '<path d="M 52 57 C 52 49 63 48 72 55 C 76 52 84 52 88 55 C 97 48 108 49 108 57 C 108 71 96 78 80 78 C 64 78 52 71 52 57 Z" fill="#fbf4e4"/>' +
        // Shiba cream eyebrow spots
        '<ellipse cx="69" cy="43" rx="3.4" ry="2" fill="#fbf4e4"/>' +
        '<ellipse cx="91" cy="43" rx="3.4" ry="2" fill="#fbf4e4"/>' +
        // Rosy cheeks
        '<ellipse cx="59" cy="63" rx="5.5" ry="3.4" fill="#e58f8a" opacity="0.7"/>' +
        '<ellipse cx="101" cy="63" rx="5.5" ry="3.4" fill="#e58f8a" opacity="0.7"/>' +
        // Cozy berry earmuffs
        '<ellipse cx="45" cy="55" rx="7.5" ry="10.5" fill="#fbf4e4"/>' +
        '<ellipse cx="43.5" cy="55" rx="6.2" ry="9" fill="#c84b47" stroke="#9c3330" stroke-width="1.2"/>' +
        '<ellipse cx="115" cy="55" rx="7.5" ry="10.5" fill="#fbf4e4"/>' +
        '<ellipse cx="116.5" cy="55" rx="6.2" ry="9" fill="#c84b47" stroke="#9c3330" stroke-width="1.2"/>' +
        // Eyes, nose, mouth
        (p === 'happy'
          ? '<path d="M 62 52 Q 67 46 72 52" fill="none" stroke="#272220" stroke-width="2.7" stroke-linecap="round"/>' +
            '<path d="M 88 52 Q 93 46 98 52" fill="none" stroke="#272220" stroke-width="2.7" stroke-linecap="round"/>'
          : '<circle cx="67" cy="51.5" r="4.1" fill="#272220"/>' +
            '<circle cx="65.6" cy="50.1" r="1.6" fill="#ffffff"/>' +
            '<circle cx="93" cy="51.5" r="4.1" fill="#272220"/>' +
            '<circle cx="91.6" cy="50.1" r="1.6" fill="#ffffff"/>') +
        '<ellipse cx="80" cy="58.5" rx="4.4" ry="3.1" fill="#272220"/>' +
        (p === 'idle'
          ? '<path d="M 80 61.5 L 80 64.5 M 74 64 Q 80 68.5 86 64" fill="none" stroke="#272220" stroke-width="1.7" stroke-linecap="round"/>'
          : '<path d="M 73 63.5 Q 80 73 87 63.5 Z" fill="#c84b47" stroke="#272220" stroke-width="1.4"/>' +
            '<ellipse cx="80" cy="67.5" rx="3.5" ry="2.5" fill="#e58f8a"/>') +
      '</g>';

    // Festive berry & brass snare drum at Sam's feet
    var drum =
      '<g transform="translate(80, 141)">' +
        '<path d="M -30 -5 L -30 13 C -30 19 30 19 30 13 L 30 -5 Z" fill="#c84b47" stroke="#9c3330" stroke-width="1.3"/>' +
        '<polyline points="-28,0 -19,13 -9,1 0,14 9,1 19,13 28,0" fill="none" stroke="#e4b153" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M -31 12 C -31 18 31 18 31 12" fill="none" stroke="#e4b153" stroke-width="2.8"/>' +
        '<ellipse cx="0" cy="-5" rx="31" ry="7.5" fill="#fbf4e4" stroke="#e4b153" stroke-width="2.6"/>' +
        '<ellipse cx="0" cy="-5" rx="23" ry="4.5" fill="none" stroke="#decba6" stroke-width="1" stroke-dasharray="3 3"/>' +
      '</g>';

    var pawsAndSticks = '';
    if (p === 'happy') {
      pawsAndSticks =
        // Drumsticks crossed/raised high in celebration
        '<line x1="36" y1="68" x2="62" y2="24" stroke="#deb368" stroke-width="3.4" stroke-linecap="round"/>' +
        '<circle cx="63" cy="22.5" r="2.8" fill="#fbf4e4" stroke="#b98529" stroke-width="0.9"/>' +
        '<line x1="124" y1="68" x2="98" y2="24" stroke="#deb368" stroke-width="3.4" stroke-linecap="round"/>' +
        '<circle cx="97" cy="22.5" r="2.8" fill="#fbf4e4" stroke="#b98529" stroke-width="0.9"/>' +
        '<path d="M 50 92 C 34 84 28 70 36 64 C 42 60 50 72 56 84 Z" fill="url(#' + coatGrad + ')"/>' +
        '<circle cx="37" cy="67" r="6" fill="#fbf4e4"/>' +
        '<path d="M 110 92 C 126 84 132 70 124 64 C 118 60 110 72 104 84 Z" fill="url(#' + coatGrad + ')"/>' +
        '<circle cx="123" cy="67" r="6" fill="#fbf4e4"/>' +
        happySparkles();
    } else if (p === 'drumming') {
      pawsAndSticks =
        '<path d="M 50 94 C 34 96 31 110 40 115 C 47 118 54 108 56 98 Z" fill="url(#' + coatGrad + ')"/>' +
        '<circle cx="42" cy="112" r="6" fill="#fbf4e4"/>' +
        '<path d="M 110 90 C 127 84 131 96 122 104 C 115 108 107 101 104 94 Z" fill="url(#' + coatGrad + ')"/>' +
        '<circle cx="121" cy="100" r="6" fill="#fbf4e4"/>' +
        // Left stick striking drumhead + right stick rebounding with action arcs!
        '<line x1="42" y1="112" x2="73" y2="134" stroke="#deb368" stroke-width="3.4" stroke-linecap="round"/>' +
        '<circle cx="74.5" cy="135" r="2.8" fill="#fbf4e4" stroke="#b98529" stroke-width="0.9"/>' +
        '<line x1="121" y1="100" x2="90" y2="118" stroke="#deb368" stroke-width="3.4" stroke-linecap="round"/>' +
        '<circle cx="88.5" cy="119" r="2.8" fill="#fbf4e4" stroke="#b98529" stroke-width="0.9"/>' +
        // Dynamic action arcs & snare impact burst
        '<polygon points="' + starPoints(75, 134, 9, 4, 6, -15) + '" fill="#f3c567" opacity="0.88"/>' +
        '<path d="M 48 94 C 58 84 74 88 77 104" fill="none" stroke="#f3c567" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 3"/>' +
        '<path d="M 42 88 C 54 76 72 80 78 96" fill="none" stroke="#dcebf7" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 3"/>' +
        '<path d="M 116 78 C 102 70 86 78 85 98" fill="none" stroke="#e4b153" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 3"/>' +
        '<path d="M 124 73 C 108 63 90 71 87 91" fill="none" stroke="#fbf4e4" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="3 3"/>' +
        musicNoteGroup(24, 50, 1.05, '#f3c567') +
        musicNoteGroup(134, 40, 1.15, '#e4b153');
    } else {
      pawsAndSticks =
        '<path d="M 50 94 C 36 100 35 114 44 118 C 51 120 56 110 56 100 Z" fill="url(#' + coatGrad + ')"/>' +
        '<circle cx="46" cy="115" r="5.8" fill="#fbf4e4"/>' +
        '<path d="M 110 94 C 124 100 125 114 116 118 C 109 120 104 110 104 100 Z" fill="url(#' + coatGrad + ')"/>' +
        '<circle cx="114" cy="115" r="5.8" fill="#fbf4e4"/>' +
        '<line x1="46" y1="115" x2="72" y2="128" stroke="#deb368" stroke-width="3.3" stroke-linecap="round"/>' +
        '<circle cx="73.5" cy="128.8" r="2.7" fill="#fbf4e4" stroke="#b98529" stroke-width="0.9"/>' +
        '<line x1="114" y1="115" x2="88" y2="128" stroke="#deb368" stroke-width="3.3" stroke-linecap="round"/>' +
        '<circle cx="86.5" cy="128.8" r="2.7" fill="#fbf4e4" stroke="#b98529" stroke-width="0.9"/>';
    }

    return defs + groundAndTail + bodyAndScarf + drum + pawsAndSticks + head;
  }

  function renderOllie(pose, uid) {
    var p = ['idle', 'flying', 'happy'].indexOf(pose) >= 0 ? pose : 'idle';
    var owlGrad = uid + '-owl';

    var defs =
      '<defs>' +
        '<linearGradient id="' + owlGrad + '" x1="0.2" y1="0" x2="0.8" y2="1">' +
          '<stop offset="0%" stop-color="#ffffff"/>' +
          '<stop offset="65%" stop-color="#fbf4e4"/>' +
          '<stop offset="100%" stop-color="#dfd4be"/>' +
        '</linearGradient>' +
      '</defs>';

    var perchOrShadow =
      p === 'flying'
        ? '<ellipse cx="80" cy="158" rx="34" ry="5" fill="#13223b" opacity="0.13"/>' +
          '<path d="M 20 132 C 48 144 112 144 140 128" fill="none" stroke="#f3c567" stroke-width="1.8" stroke-dasharray="5 5" opacity="0.65"/>'
        : '<ellipse cx="80" cy="158" rx="44" ry="7" fill="#13223b" opacity="0.2"/>' +
          '<path d="M 34 150 C 64 146 98 147 126 151" fill="none" stroke="#6b4228" stroke-width="6.5" stroke-linecap="round"/>' +
          '<path d="M 38 148 C 62 145 94 145 120 149" fill="none" stroke="#dcebf7" stroke-width="2.2" stroke-linecap="round"/>';

    var wings = '';
    if (p === 'flying') {
      wings =
        // Wide majestic spread snowy wings
        '<g>' +
          '<path d="M 52 84 C 30 62 11 58 6 70 C 4 77 12 84 18 85 C 11 90 12 98 22 98 C 19 104 25 109 35 106 C 42 104 49 101 55 98 Z" fill="url(#' + owlGrad + ')" stroke="#c7bba4" stroke-width="1.3"/>' +
          '<path d="M 108 84 C 130 62 149 58 154 70 C 156 77 148 84 142 85 C 149 90 148 98 138 98 C 141 104 135 109 125 106 C 118 104 111 101 105 98 Z" fill="url(#' + owlGrad + ')" stroke="#c7bba4" stroke-width="1.3"/>' +
          // Slate wing speckles
          '<path d="M 22 75 Q 26 72 29 76 M 34 83 Q 38 80 41 84 M 27 92 Q 31 89 34 93" fill="none" stroke="#536884" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M 138 75 Q 134 72 131 76 M 126 83 Q 122 80 119 84 M 133 92 Q 129 89 126 93" fill="none" stroke="#536884" stroke-width="2" stroke-linecap="round"/>' +
        '</g>';
    } else if (p === 'happy') {
      wings =
        '<path d="M 48 84 C 24 72 17 55 25 49 C 33 44 45 60 53 78 Z" fill="url(#' + owlGrad + ')" stroke="#c7bba4" stroke-width="1.3"/>' +
        '<path d="M 112 84 C 136 72 143 55 135 49 C 127 44 115 60 107 78 Z" fill="url(#' + owlGrad + ')" stroke="#c7bba4" stroke-width="1.3"/>' +
        '<path d="M 29 59 Q 33 57 35 61 M 131 59 Q 127 57 125 61" fill="none" stroke="#536884" stroke-width="2" stroke-linecap="round"/>';
    } else {
      wings =
        '<path d="M 47 82 C 36 96 37 124 47 132 C 52 135 55 122 54 102 Z" fill="url(#' + owlGrad + ')" stroke="#c7bba4" stroke-width="1.3"/>' +
        '<path d="M 113 82 C 124 96 123 124 113 132 C 108 135 105 122 106 102 Z" fill="url(#' + owlGrad + ')" stroke="#c7bba4" stroke-width="1.3"/>' +
        '<path d="M 42 102 Q 45 99 48 103 M 42 114 Q 45 111 48 115 M 118 102 Q 115 99 112 103 M 118 114 Q 115 111 112 115" fill="none" stroke="#536884" stroke-width="1.9" stroke-linecap="round"/>';
    }

    var bodyYShift = p === 'flying' ? -8 : 0;
    var torsoAndHead =
      '<g transform="translate(0,' + bodyYShift + ')">' +
        // Talons
        '<g fill="#d9a145" stroke="#9e6d1c" stroke-width="1">' +
          '<ellipse cx="68" cy="147" rx="3.2" ry="5"/>' +
          '<ellipse cx="73" cy="147" rx="3.2" ry="5"/>' +
          '<ellipse cx="87" cy="147" rx="3.2" ry="5"/>' +
          '<ellipse cx="92" cy="147" rx="3.2" ry="5"/>' +
        '</g>' +
        // Plump snowy body + slate chest speckles
        '<path d="M 80 66 C 52 66 46 92 48 122 C 49 139 62 146 80 146 C 98 146 111 139 112 122 C 114 92 108 66 80 66 Z" fill="url(#' + owlGrad + ')" stroke="#cfc2aa" stroke-width="1.3"/>' +
        '<g fill="none" stroke="#536884" stroke-width="2" stroke-linecap="round" opacity="0.78">' +
          '<path d="M 63 96 Q 67 99 71 96"/>' +
          '<path d="M 89 96 Q 93 99 97 96"/>' +
          '<path d="M 74 106 Q 78 109 82 106"/>' +
          '<path d="M 59 114 Q 63 117 67 114"/>' +
          '<path d="M 91 115 Q 95 118 99 115"/>' +
          '<path d="M 72 124 Q 76 127 80 124"/>' +
        '</g>' +
        // Leather postman satchel & wax-sealed letter
        '<path d="M 54 78 L 105 121" fill="none" stroke="#7a4b2e" stroke-width="4.2" stroke-linecap="round"/>' +
        '<circle cx="76" cy="97" r="3" fill="none" stroke="#e4b153" stroke-width="1.8"/>' +
        '<g transform="translate(91, 110) rotate(-7)">' +
          '<rect x="0" y="2" width="28" height="21" rx="4" fill="#8b5a3c" stroke="#5c3822" stroke-width="1.3"/>' +
          '<rect x="3" y="-4" width="21" height="14" rx="1.5" fill="#fbf4e4" stroke="#decba6" stroke-width="1"/>' +
          '<path d="M 3 -4 L 13.5 4 L 24 -4" fill="none" stroke="#decba6" stroke-width="1"/>' +
          '<circle cx="13.5" cy="3.5" r="3" fill="#c84b47"/>' +
          '<path d="M 0 6 L 14 13 L 28 6" fill="none" stroke="#5c3822" stroke-width="1.2"/>' +
        '</g>' +
        // Owl head & heart-shaped facial disc
        '<ellipse cx="80" cy="54" rx="31" ry="26" fill="url(#' + owlGrad + ')" stroke="#cfc2aa" stroke-width="1.3"/>' +
        '<path d="M 55 55 C 55 43 69 41 80 50 C 91 41 105 43 105 55 C 105 68 94 74 80 74 C 66 74 55 68 55 55 Z" fill="#fffdf7" stroke="#decba6" stroke-width="1.3"/>' +
        '<ellipse cx="60" cy="63" rx="5.2" ry="3.2" fill="#e58f8a" opacity="0.6"/>' +
        '<ellipse cx="100" cy="63" rx="5.2" ry="3.2" fill="#e58f8a" opacity="0.6"/>' +
        // Owl eyes & beak
        (p === 'happy'
          ? '<path d="M 61 55 Q 67 48 73 55" fill="none" stroke="#272220" stroke-width="2.7" stroke-linecap="round"/>' +
            '<path d="M 87 55 Q 93 48 99 55" fill="none" stroke="#272220" stroke-width="2.7" stroke-linecap="round"/>'
          : '<circle cx="67" cy="55" r="6.8" fill="#e4b153" stroke="#8b6928" stroke-width="1"/>' +
            '<circle cx="67" cy="55" r="4.3" fill="#272220"/>' +
            '<circle cx="65.3" cy="53.3" r="1.8" fill="#ffffff"/>' +
            '<circle cx="93" cy="55" r="6.8" fill="#e4b153" stroke="#8b6928" stroke-width="1"/>' +
            '<circle cx="93" cy="55" r="4.3" fill="#272220"/>' +
            '<circle cx="91.3" cy="53.3" r="1.8" fill="#ffffff"/>') +
        '<path d="M 76.5 60 Q 80 57.5 83.5 60 L 80 67.5 Z" fill="#3b4859"/>' +
        // Vintage brass aviator goggles on forehead
        '<path d="M 50 39 C 62 35 98 35 110 39" fill="none" stroke="#6b4228" stroke-width="4"/>' +
        '<rect x="76" y="35" width="8" height="4" rx="1" fill="#b98529"/>' +
        '<circle cx="67" cy="36" r="8.5" fill="#b98529" stroke="#7a5215" stroke-width="1.2"/>' +
        '<circle cx="67" cy="36" r="6.2" fill="#8ac4e6"/>' +
        '<line x1="63" y1="39" x2="70" y2="32" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>' +
        '<circle cx="93" cy="36" r="8.5" fill="#b98529" stroke="#7a5215" stroke-width="1.2"/>' +
        '<circle cx="93" cy="36" r="6.2" fill="#8ac4e6"/>' +
        '<line x1="89" y1="39" x2="96" y2="32" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>' +
      '</g>';

    var extras = '';
    if (p === 'happy') {
      extras = happySparkles();
    } else if (p === 'flying') {
      extras =
        '<polygon points="' + starPoints(24, 34, 5.5, 2.3, 5, -90) + '" fill="#f3c567"/>' +
        '<polygon points="' + starPoints(138, 30, 5, 2.1, 5, -75) + '" fill="#fbf4e4"/>';
    }

    return defs + perchOrShadow + wings + torsoAndHead + extras;
  }

  function renderOctopusKid(pose, uid) {
    var p = pose === 'happy' ? 'happy' : 'idle';
    var octGrad = uid + '-oct';

    var defs =
      '<defs>' +
        '<linearGradient id="' + octGrad + '" x1="0.2" y1="0" x2="0.85" y2="1">' +
          '<stop offset="0%" stop-color="#7ec0e6"/>' +
          '<stop offset="55%" stop-color="#5da3cc"/>' +
          '<stop offset="100%" stop-color="#3f7fa6"/>' +
        '</linearGradient>' +
      '</defs>';

    var shadowAndBoots =
      '<ellipse cx="80" cy="158" rx="54" ry="7.5" fill="#13223b" opacity="0.2"/>' +
      '<rect x="65" y="140" width="11" height="14" rx="5" fill="#6b4228"/>' +
      '<rect x="84" y="140" width="11" height="14" rx="5" fill="#6b4228"/>';

    // 8 distinct curling sky-blue tentacles with suction-cup dots!
    var bounceY = p === 'happy' ? -3 : 0;
    var tentacles =
      '<g transform="translate(0,' + bounceY + ')">' +
        // Back-outer tentacles (#1 left-far, #8 right-far)
        '<path d="M 52 114 C 31 112 14 119 15 130 C 16 138 26 139 30 133" fill="none" stroke="#4485ad" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M 108 114 C 129 112 146 119 145 130 C 144 138 134 139 130 133" fill="none" stroke="#4485ad" stroke-width="11" stroke-linecap="round"/>' +
        // Mid-outer tentacles (#2, #7)
        '<path d="M 55 120 C 34 123 21 134 25 144 C 28 150 38 148 40 141" fill="none" stroke="#5da3cc" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M 105 120 C 126 123 139 134 135 144 C 132 150 122 148 120 141" fill="none" stroke="#5da3cc" stroke-width="11" stroke-linecap="round"/>' +
        // Mid-inner tentacles (#3, #6)
        '<path d="M 63 124 C 48 134 40 146 47 152 C 53 156 60 150 59 144" fill="none" stroke="#6db2da" stroke-width="11" stroke-linecap="round"/>' +
        '<path d="M 97 124 C 112 134 120 146 113 152 C 107 156 100 150 101 144" fill="none" stroke="#6db2da" stroke-width="11" stroke-linecap="round"/>' +
        // Front-center tentacles (#4, #5)
        '<path d="M 73 125 C 67 137 64 148 70 153 C 75 156 80 151 78 145" fill="none" stroke="#5da3cc" stroke-width="10.5" stroke-linecap="round"/>' +
        '<path d="M 87 125 C 93 137 96 148 90 153 C 85 156 80 151 82 145" fill="none" stroke="#5da3cc" stroke-width="10.5" stroke-linecap="round"/>' +
        // Cute suction-cup dots along all 8 tentacles
        '<g fill="#f5d9d6">' +
          '<circle cx="25" cy="121" r="2.1"/><circle cx="19" cy="129" r="2"/>' +
          '<circle cx="135" cy="121" r="2.1"/><circle cx="141" cy="129" r="2"/>' +
          '<circle cx="34" cy="133" r="2.1"/><circle cx="29" cy="143" r="2"/>' +
          '<circle cx="126" cy="133" r="2.1"/><circle cx="131" cy="143" r="2"/>' +
          '<circle cx="51" cy="141" r="2.1"/><circle cx="49" cy="150" r="2"/>' +
          '<circle cx="109" cy="141" r="2.1"/><circle cx="111" cy="150" r="2"/>' +
          '<circle cx="69" cy="143" r="2"/><circle cx="71" cy="151" r="1.9"/>' +
          '<circle cx="91" cy="143" r="2"/><circle cx="89" cy="151" r="1.9"/>' +
        '</g>' +
      '</g>';

    var childArms =
      p === 'happy'
        ? '<path d="M 52 98 C 34 86 27 68 35 63 C 42 59 50 72 56 87 Z" fill="#5da3cc" stroke="#3f7fa6" stroke-width="1.2"/>' +
          '<circle cx="35" cy="65" r="5.5" fill="#3f7fa6"/>' +
          '<path d="M 108 98 C 126 86 133 68 125 63 C 118 59 110 72 104 87 Z" fill="#5da3cc" stroke="#3f7fa6" stroke-width="1.2"/>' +
          '<circle cx="125" cy="65" r="5.5" fill="#3f7fa6"/>'
        : '<path d="M 51 98 C 37 102 35 113 43 116 C 49 118 54 109 55 102 Z" fill="#5da3cc" stroke="#3f7fa6" stroke-width="1.2"/>' +
          '<circle cx="43" cy="113" r="5" fill="#3f7fa6"/>' +
          '<path d="M 109 98 C 123 102 125 113 117 116 C 111 118 106 109 105 102 Z" fill="#5da3cc" stroke="#3f7fa6" stroke-width="1.2"/>' +
          '<circle cx="117" cy="113" r="5" fill="#3f7fa6"/>';

    var tunicAndHood =
      // Quilted octopus tunic
      '<path d="M 54 88 C 50 105 51 124 58 128 C 72 132 88 132 102 128 C 109 124 110 105 106 88 Z" fill="url(#' + octGrad + ')" stroke="#3f7fa6" stroke-width="1.3"/>' +
      // Bulbous sky-blue octopus hood
      '<path d="M 80 18 C 46 18 35 44 41 72 C 44 86 57 95 80 95 C 103 95 116 86 119 72 C 125 44 114 18 80 18 Z" fill="url(#' + octGrad + ')" stroke="#3f7fa6" stroke-width="1.4"/>' +
      // Soft fabric seam lines & highlight on hood
      '<path d="M 56 26 C 49 38 47 54 50 68 M 104 26 C 111 38 113 54 110 68" fill="none" stroke="#8ac4e6" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.7"/>' +
      '<ellipse cx="64" cy="30" rx="10" ry="4.5" transform="rotate(-22 64 30)" fill="#b2ddf5" opacity="0.45"/>' +
      // Big goofy friendly sewn-on plush octopus eyes on top of hood!
      '<circle cx="65" cy="34" r="9.5" fill="#fbf4e4" stroke="#3f7fa6" stroke-width="1.6"/>' +
      '<circle cx="66.5" cy="35" r="4.2" fill="#272220"/>' +
      '<circle cx="65" cy="33.5" r="1.4" fill="#ffffff"/>' +
      '<circle cx="95" cy="34" r="9.5" fill="#fbf4e4" stroke="#3f7fa6" stroke-width="1.6"/>' +
      '<circle cx="93.5" cy="33.5" r="4.2" fill="#272220"/>' +
      '<circle cx="92" cy="32" r="1.4" fill="#ffffff"/>';

    // Smiling rosy-cheeked kid face peeking out of the hood opening!
    var kidFace =
      '<ellipse cx="80" cy="68" rx="23" ry="20" fill="#366f94"/>' +
      '<ellipse cx="80" cy="69" rx="20.5" ry="18" fill="#fce3cc"/>' +
      // Chestnut bangs peeking under hood rim
      '<path d="M 60 63 C 64 51 74 50 78 57 C 82 50 94 51 100 63 C 95 55 87 54 81 59 C 75 54 66 55 60 63 Z" fill="#5c3c28"/>' +
      // Rosy cheeks
      '<ellipse cx="66" cy="74" rx="4.8" ry="3" fill="#e58f8a" opacity="0.78"/>' +
      '<ellipse cx="94" cy="74" rx="4.8" ry="3" fill="#e58f8a" opacity="0.78"/>' +
      (p === 'happy'
        ? '<path d="M 67 68 Q 71 63 75 68" fill="none" stroke="#272220" stroke-width="2.4" stroke-linecap="round"/>' +
          '<path d="M 85 68 Q 89 63 93 68" fill="none" stroke="#272220" stroke-width="2.4" stroke-linecap="round"/>' +
          '<path d="M 74 75 Q 80 83 86 75 Z" fill="#c84b47" stroke="#272220" stroke-width="1.2"/>'
        : '<circle cx="71" cy="68" r="3.2" fill="#272220"/>' +
          '<circle cx="70" cy="66.8" r="1.2" fill="#ffffff"/>' +
          '<circle cx="89" cy="68" r="3.2" fill="#272220"/>' +
          '<circle cx="88" cy="66.8" r="1.2" fill="#ffffff"/>' +
          '<path d="M 75 76 Q 80 80 85 76" fill="none" stroke="#272220" stroke-width="1.8" stroke-linecap="round"/>') +
      '<path d="M 79 71.5 Q 80 73 81 71.5" fill="none" stroke="#c99675" stroke-width="1.4" stroke-linecap="round"/>';

    var extras = p === 'happy' ? happySparkles() : '';

    return defs + shadowAndBoots + tentacles + childArms + tunicAndHood + kidFace + extras;
  }

  function renderReindeer(pose, uid) {
    var p = pose === 'happy' ? 'happy' : 'idle';
    var fawnGrad = uid + '-fawn';
    var sweaterClip = uid + '-swclip';

    var defs =
      '<defs>' +
        '<linearGradient id="' + fawnGrad + '" x1="0.2" y1="0" x2="0.85" y2="1">' +
          '<stop offset="0%" stop-color="#b48764"/>' +
          '<stop offset="60%" stop-color="#986c4a"/>' +
          '<stop offset="100%" stop-color="#785236"/>' +
        '</linearGradient>' +
        '<clipPath id="' + sweaterClip + '">' +
          '<path d="M 52 84 C 52 76 108 76 108 84 L 112 132 C 94 138 66 138 48 132 Z"/>' +
        '</clipPath>' +
      '</defs>';

    var groundAndLegs =
      '<ellipse cx="80" cy="159" rx="46" ry="7" fill="#13223b" opacity="0.2"/>' +
      // Little cream-tipped tail
      '<path d="M 108 122 C 120 116 123 125 113 131 Z" fill="#986c4a"/>' +
      '<circle cx="117" cy="122" r="3.2" fill="#fbf4e4"/>' +
      // Legs & hooves
      (p === 'happy'
        ? // Prancing lifted front hoof!
          '<rect x="57" y="128" width="9" height="19" rx="4" transform="rotate(24 61 128)" fill="#986c4a"/>' +
          '<rect x="50" y="141" width="9" height="6" rx="2" transform="rotate(24 54 143)" fill="#3d2e26"/>'
        : '<rect x="60" y="130" width="9" height="23" rx="4" fill="#986c4a"/>' +
          '<rect x="60" y="148" width="9" height="6" rx="2" fill="#3d2e26"/>') +
      '<rect x="74" y="131" width="8.5" height="21" rx="4" fill="#785236"/>' +
      '<rect x="74" y="147" width="8.5" height="6" rx="2" fill="#3d2e26"/>' +
      '<rect x="91" y="130" width="9" height="23" rx="4" fill="#986c4a"/>' +
      '<rect x="91" y="148" width="9" height="6" rx="2" fill="#3d2e26"/>';

    // Sage-green Fair Isle knit sweater
    var sweater =
      '<path d="M 52 84 C 52 76 108 76 108 84 L 112 132 C 94 138 66 138 48 132 Z" fill="#4b7b65"/>' +
      '<g clip-path="url(#' + sweaterClip + ')">' +
        '<rect x="44" y="96" width="72" height="22" fill="#2e6a54"/>' +
        '<polyline points="46,101 54,97 62,101 70,97 78,101 86,97 94,101 102,97 110,101" fill="none" stroke="#fbf4e4" stroke-width="1.8"/>' +
        '<polyline points="46,113 54,117 62,113 70,117 78,113 86,117 94,113 102,117 110,113" fill="none" stroke="#fbf4e4" stroke-width="1.8"/>' +
        // Fair Isle diamond & berry/gold stitch band
        '<polygon points="62,103 66,107 62,111 58,107" fill="#fbf4e4"/>' +
        '<polygon points="80,103 84,107 80,111 76,107" fill="#fbf4e4"/>' +
        '<polygon points="98,103 102,107 98,111 94,107" fill="#fbf4e4"/>' +
        '<circle cx="71" cy="107" r="2.1" fill="#c84b47"/>' +
        '<circle cx="89" cy="107" r="2.1" fill="#c84b47"/>' +
        '<circle cx="53" cy="107" r="2" fill="#e4b153"/>' +
        '<circle cx="107" cy="107" r="2" fill="#e4b153"/>' +
        '<rect x="44" y="127" width="72" height="10" fill="#2e6a54"/>' +
      '</g>' +
      '<path d="M 52 84 C 52 76 108 76 108 84 L 112 132 C 94 138 66 138 48 132 Z" fill="none" stroke="#1f4c3b" stroke-width="1.4"/>' +
      // Ribbed turtleneck collar
      '<rect x="61" y="73" width="38" height="11" rx="5" fill="#2e6a54" stroke="#1f4c3b" stroke-width="1.3"/>' +
      '<line x1="70" y1="74" x2="70" y2="83" stroke="#4b7b65" stroke-width="1.6"/>' +
      '<line x1="80" y1="74" x2="80" y2="83" stroke="#4b7b65" stroke-width="1.6"/>' +
      '<line x1="90" y1="74" x2="90" y2="83" stroke="#4b7b65" stroke-width="1.6"/>';

    var headTilt = p === 'happy' ? ' transform="rotate(-4 80 54)"' : '';
    var antlersAndHead =
      '<g' + headTilt + '>' +
        // Curved velvet antlers
        '<g fill="none" stroke="#6b4833" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M 65 38 C 52 32 43 21 46 10"/>' +
          '<path d="M 53 29 C 44 29 37 25 36 18"/>' +
          '<path d="M 58 22 C 57 14 60 10 64 9"/>' +
          '<path d="M 95 38 C 108 32 117 21 114 10"/>' +
          '<path d="M 107 29 C 116 29 123 25 124 18"/>' +
          '<path d="M 102 22 C 103 14 100 10 96 9"/>' +
        '</g>' +
        // Tiny brass sleigh bell hanging from right antler!
        '<g transform="translate(118, 25)' + (p === 'happy' ? ' rotate(-14)' : '') + '">' +
          '<line x1="0" y1="0" x2="0" y2="8" stroke="#c84b47" stroke-width="2"/>' +
          '<polygon points="0,2 -5,-1 -4,4" fill="#c84b47"/>' +
          '<polygon points="0,2 5,-1 4,4" fill="#c84b47"/>' +
          '<circle cx="0" cy="12" r="5.5" fill="#f3c567" stroke="#b98529" stroke-width="1.1"/>' +
          '<circle cx="0" cy="13.2" r="1.4" fill="#6b4833"/>' +
          '<line x1="-4" y1="10.5" x2="4" y2="10.5" stroke="#b98529" stroke-width="1"/>' +
          (p === 'happy'
            ? '<path d="M 8 8 Q 12 12 8 16 M -8 8 Q -12 12 -8 16" fill="none" stroke="#f3c567" stroke-width="1.5" stroke-linecap="round"/>'
            : '') +
        '</g>' +
        // Fawn ears
        '<path d="M 55 44 C 40 38 35 46 46 53 Z" fill="url(#' + fawnGrad + ')" stroke="#785236" stroke-width="1.2"/>' +
        '<path d="M 53 45 C 43 41 40 46 47 51 Z" fill="#ead7be"/>' +
        '<path d="M 105 44 C 120 38 125 46 114 53 Z" fill="url(#' + fawnGrad + ')" stroke="#785236" stroke-width="1.2"/>' +
        '<path d="M 107 45 C 117 41 120 46 113 51 Z" fill="#ead7be"/>' +
        // Head & cream muzzle
        '<ellipse cx="80" cy="54" rx="25" ry="22" fill="url(#' + fawnGrad + ')" stroke="#785236" stroke-width="1.2"/>' +
        '<ellipse cx="80" cy="63" rx="14.5" ry="10.5" fill="#efe0cb"/>' +
        '<ellipse cx="60" cy="60" rx="4.8" ry="3" fill="#e58f8a" opacity="0.65"/>' +
        '<ellipse cx="100" cy="60" rx="4.8" ry="3" fill="#e58f8a" opacity="0.65"/>' +
        // Gentle eyes & warm muted-berry reindeer nose
        (p === 'happy'
          ? '<path d="M 63 52 Q 68 46 73 52" fill="none" stroke="#272220" stroke-width="2.5" stroke-linecap="round"/>' +
            '<path d="M 87 52 Q 92 46 97 52" fill="none" stroke="#272220" stroke-width="2.5" stroke-linecap="round"/>'
          : '<circle cx="67.5" cy="51.5" r="3.9" fill="#272220"/>' +
            '<circle cx="66.2" cy="50.1" r="1.5" fill="#ffffff"/>' +
            '<path d="M 63.5 49 L 61.5 47.5 M 96.5 49 L 98.5 47.5" stroke="#272220" stroke-width="1.4" stroke-linecap="round"/>' +
            '<circle cx="92.5" cy="51.5" r="3.9" fill="#272220"/>' +
            '<circle cx="91.2" cy="50.1" r="1.5" fill="#ffffff"/>') +
        '<ellipse cx="80" cy="59" rx="5.4" ry="4" fill="#c84b47" stroke="#9c3330" stroke-width="1"/>' +
        '<ellipse cx="78.3" cy="57.6" rx="1.8" ry="1" fill="#f7d888" opacity="0.75"/>' +
        '<path d="M 74 66 Q 80 ' + (p === 'happy' ? '72' : '70') + ' 86 66" fill="none" stroke="#5c3822" stroke-width="1.7" stroke-linecap="round"/>' +
      '</g>';

    var extras = p === 'happy' ? happySparkles() : '';

    return defs + groundAndLegs + sweater + antlersAndHead + extras;
  }

  function character(name, pose, opts) {
    var o = opts || {};
    var p = pose || 'idle';
    var key = typeof name === 'string' ? name : 'pip';
    var uid = nextUid('char-' + key, o.uid);
    var inner = '';

    switch (key) {
      case 'barnaby':
        inner = renderBarnaby(p, uid);
        break;
      case 'sam':
        inner = renderSam(p, uid);
        break;
      case 'ollie':
        inner = renderOllie(p, uid);
        break;
      case 'octopusKid':
        inner = renderOctopusKid(p, uid);
        break;
      case 'reindeer':
        inner = renderReindeer(p, uid);
        break;
      case 'pip':
      default:
        inner = renderPip(p, uid);
        break;
    }

    return wrapSvg('0 0 160 170', inner, o);
  }

  // ============================================================================
  // 2. POSTAGE STAMPS (viewBox="0 0 140 160")
  // ============================================================================

  function stampPerforatedPath(x, y, w, h, countX, countY, notchR) {
    var parts = ['M ' + r2(x) + ' ' + r2(y)];
    var stepX = w / countX;
    var stepY = h / countY;
    var i, cx, cy;

    // Top edge (left -> right)
    for (i = 0; i < countX; i++) {
      cx = x + (i + 0.5) * stepX;
      parts.push('L ' + r2(cx - notchR) + ' ' + r2(y));
      parts.push('A ' + r2(notchR) + ' ' + r2(notchR) + ' 0 0 0 ' + r2(cx + notchR) + ' ' + r2(y));
    }
    parts.push('L ' + r2(x + w) + ' ' + r2(y));

    // Right edge (top -> bottom)
    for (i = 0; i < countY; i++) {
      cy = y + (i + 0.5) * stepY;
      parts.push('L ' + r2(x + w) + ' ' + r2(cy - notchR));
      parts.push('A ' + r2(notchR) + ' ' + r2(notchR) + ' 0 0 0 ' + r2(x + w) + ' ' + r2(cy + notchR));
    }
    parts.push('L ' + r2(x + w) + ' ' + r2(y + h));

    // Bottom edge (right -> left)
    for (i = countX - 1; i >= 0; i--) {
      cx = x + (i + 0.5) * stepX;
      parts.push('L ' + r2(cx + notchR) + ' ' + r2(y + h));
      parts.push('A ' + r2(notchR) + ' ' + r2(notchR) + ' 0 0 0 ' + r2(cx - notchR) + ' ' + r2(y + h));
    }
    parts.push('L ' + r2(x) + ' ' + r2(y + h));

    // Left edge (bottom -> top)
    for (i = countY - 1; i >= 0; i--) {
      cy = y + (i + 0.5) * stepY;
      parts.push('L ' + r2(x) + ' ' + r2(cy + notchR));
      parts.push('A ' + r2(notchR) + ' ' + r2(notchR) + ' 0 0 0 ' + r2(x) + ' ' + r2(cy - notchR));
    }
    parts.push('Z');
    return parts.join(' ');
  }

  var STAMP_META = {
    cocoa: {
      accent: '#c84b47',
      accentDark: '#8e2c29',
      bg: '#2b1c22',
      label: 'WARM COCOA · 暖冬可可',
      denom: '1ST'
    },
    concert: {
      accent: '#1d3152',
      accentDark: '#122038',
      bg: '#162744',
      label: 'STAR CONCERT · 星光鼓点',
      denom: '2ND'
    },
    globe: {
      accent: '#2e6a54',
      accentDark: '#1d4737',
      bg: '#18353c',
      label: 'SNOW GLOBE · 魔法雪球',
      denom: '3RD'
    }
  };

  function stampArtwork(key, unlocked) {
    if (!unlocked) {
      // Muted monochrome collector-album line-art silhouettes
      var s = '#a5957b';
      if (key === 'concert') {
        return (
          '<g fill="none" stroke="' + s + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.68">' +
            '<ellipse cx="70" cy="84" rx="22" ry="6"/>' +
            '<path d="M 48 84 L 48 99 C 48 105 92 105 92 99 L 92 84"/>' +
            '<polyline points="50,89 60,100 70,89 80,100 90,89"/>' +
            '<line x1="50" y1="68" x2="68" y2="82"/>' +
            '<line x1="90" y1="68" x2="72" y2="82"/>' +
            '<polygon points="' + starPoints(70, 56, 8, 3.6, 5, -90) + '"/>' +
          '</g>'
        );
      }
      if (key === 'globe') {
        return (
          '<g fill="none" stroke="' + s + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.68">' +
            '<circle cx="70" cy="76" r="24"/>' +
            '<polygon points="70,56 57,75 83,75"/>' +
            '<polygon points="70,66 53,88 87,88"/>' +
            '<path d="M 52 96 L 88 96 L 92 106 L 48 106 Z"/>' +
          '</g>'
        );
      }
      return (
        '<g fill="none" stroke="' + s + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="0.68">' +
          '<path d="M 49 74 L 85 74 L 82 101 C 81 105 53 105 52 101 Z"/>' +
          '<path d="M 85 79 C 94 79 94 94 83 94"/>' +
          '<path d="M 60 66 C 58 60 64 57 61 52 M 72 65 C 70 59 76 56 73 51"/>' +
        '</g>'
      );
    }

    if (key === 'concert') {
      return (
        '<g>' +
          '<polygon points="' + starPoints(48, 53, 4.5, 2, 5, -90) + '" fill="#f3c567"/>' +
          '<polygon points="' + starPoints(92, 51, 5.5, 2.4, 5, -75) + '" fill="#fbf4e4"/>' +
          '<circle cx="57" cy="63" r="1.5" fill="#dcebf7"/>' +
          '<circle cx="84" cy="62" r="1.6" fill="#f3c567"/>' +
          // Crossed drumsticks
          '<line x1="46" y1="64" x2="73" y2="83" stroke="#deb368" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="74" cy="83.6" r="2.3" fill="#fbf4e4"/>' +
          '<line x1="94" y1="64" x2="67" y2="83" stroke="#deb368" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="66" cy="83.6" r="2.3" fill="#fbf4e4"/>' +
          // Festive concert drum
          '<path d="M 46 84 L 46 101 C 46 107 94 107 94 101 L 94 84 Z" fill="#c84b47" stroke="#9c3330" stroke-width="1.2"/>' +
          '<polyline points="48,89 58,102 70,89 82,102 92,89" fill="none" stroke="#f3c567" stroke-width="2" stroke-linejoin="round"/>' +
          '<ellipse cx="70" cy="84" rx="24" ry="6.2" fill="#fbf4e4" stroke="#e4b153" stroke-width="2.2"/>' +
          // Golden eighth-note crest floating above drum
          musicNoteGroup(68, 56, 1.15, '#f3c567') +
        '</g>'
      );
    }

    if (key === 'globe') {
      return (
        '<g>' +
          '<circle cx="70" cy="76" r="25" fill="#213b61" stroke="#dcebf7" stroke-width="2"/>' +
          '<path d="M 49 89 Q 70 83 91 89 A 24 24 0 0 1 49 89 Z" fill="#eef6fc"/>' +
          '<rect x="67.5" y="83" width="5" height="7" fill="#6b4228"/>' +
          '<polygon points="70,55 57,71 83,71" fill="#397e64"/>' +
          '<polygon points="70,64 53,82 87,82" fill="#2e6a54"/>' +
          '<polygon points="70,73 50,88 90,88" fill="#1f4c3b"/>' +
          '<polygon points="' + starPoints(70, 53, 5.2, 2.3, 5, -90) + '" fill="#f3c567"/>' +
          '<circle cx="64" cy="72" r="2" fill="#c84b47"/>' +
          '<circle cx="76" cy="77" r="2" fill="#e4b153"/>' +
          '<circle cx="67" cy="82" r="1.9" fill="#e58f8a"/>' +
          '<circle cx="56" cy="64" r="1.4" fill="#ffffff" opacity="0.85"/>' +
          '<circle cx="83" cy="66" r="1.5" fill="#ffffff" opacity="0.85"/>' +
          '<path d="M 54 66 A 18 18 0 0 1 66 55" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.45"/>' +
          '<path d="M 51 96 L 89 96 L 93 106 L 47 106 Z" fill="#e4b153" stroke="#b98529" stroke-width="1.3"/>' +
          '<rect x="58" y="99" width="24" height="4.5" rx="1.5" fill="#fbf4e4"/>' +
        '</g>'
      );
    }

    // Default: 'cocoa'
    return (
      '<g>' +
        // Rising warm steam ribbons
        '<path d="M 58 63 C 55 57 62 53 59 47" fill="none" stroke="#fbf4e4" stroke-width="2" stroke-linecap="round" opacity="0.82"/>' +
        '<path d="M 69 61 C 66 55 73 51 70 45" fill="none" stroke="#f3c567" stroke-width="2" stroke-linecap="round" opacity="0.85"/>' +
        '<path d="M 80 64 C 78 58 84 54 81 49" fill="none" stroke="#fbf4e4" stroke-width="1.8" stroke-linecap="round" opacity="0.75"/>' +
        // Cinnamon stick & whipped cream
        '<line x1="76" y1="73" x2="84" y2="59" stroke="#8b5a3c" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M 51 74 C 52 67 60 66 64 68 C 67 63 75 64 77 69 C 82 68 86 71 86 75 Z" fill="#fbf4e4"/>' +
        // Marshmallows
        '<rect x="56" y="67" width="7" height="5" rx="2" transform="rotate(-10 59 69)" fill="#fce3e1"/>' +
        '<rect x="69" y="66" width="7" height="5" rx="2" transform="rotate(8 72 68)" fill="#ffffff"/>' +
        // Berry ceramic mug & handle
        '<path d="M 85 78 C 96 78 96 95 84 95" fill="none" stroke="#e4b153" stroke-width="3.6" stroke-linecap="round"/>' +
        '<path d="M 48 73 L 88 73 L 85 101 C 84 106 52 106 51 101 Z" fill="#c84b47" stroke="#8e2c29" stroke-width="1.3"/>' +
        '<polyline points="50,86 57,82 64,86 71,82 78,86 86,82" fill="none" stroke="#fbf4e4" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse cx="68" cy="105" rx="24" ry="3.5" fill="#e4b153" opacity="0.55"/>' +
      '</g>'
    );
  }

  function stamp(key, unlocked) {
    var k = Object.prototype.hasOwnProperty.call(STAMP_META, key) ? key : 'cocoa';
    var isUnlocked = unlocked === undefined ? true : Boolean(unlocked);
    var meta = STAMP_META[k];
    var perfPath = stampPerforatedPath(10, 10, 120, 140, 9, 11, 3.3);

    if (!isUnlocked) {
      var lockedBody =
        '<path d="' + perfPath + '" fill="#f3e6cb" fill-opacity="0.48" stroke="#c7b596" stroke-width="1.6" stroke-dasharray="4 3"/>' +
        '<rect x="20" y="21" width="100" height="118" rx="4" fill="none" stroke="#c7b596" stroke-width="1.2" stroke-dasharray="3 3"/>' +
        '<text x="70" y="33" text-anchor="middle" font-family="Georgia, serif" font-size="7.4" letter-spacing="0.8" fill="#9c8c73">XIAOYU POST · 2026</text>' +
        stampArtwork(k, false) +
        '<text x="70" y="128" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="7.2" font-weight="600" fill="#9c8c73">' + escXml(meta.label) + '</text>';
      return wrapSvg('0 0 140 160', lockedBody);
    }

    var unlockedBody =
      // Soft drop shadow
      '<path d="' + stampPerforatedPath(12, 13, 120, 140, 9, 11, 3.3) + '" fill="#101b2e" opacity="0.18"/>' +
      // Warm parchment stamp paper
      '<path d="' + perfPath + '" fill="#fbf4e4" stroke="#decba6" stroke-width="1.4"/>' +
      // Colored stamp border & inner vignette
      '<rect x="19" y="19" width="102" height="122" rx="3" fill="none" stroke="' + meta.accent + '" stroke-width="1.8"/>' +
      '<rect x="22" y="22" width="96" height="116" rx="2" fill="none" stroke="' + meta.accent + '" stroke-width="0.7" stroke-dasharray="2 2"/>' +
      '<text x="64" y="32.5" text-anchor="middle" font-family="Georgia, serif" font-size="7.2" font-weight="700" letter-spacing="0.7" fill="' + meta.accentDark + '">XIAOYU POST · 2026</text>' +
      '<text x="111" y="32.5" text-anchor="end" font-family="Georgia, serif" font-size="7.2" font-weight="700" fill="#b98529">' + escXml(meta.denom) + '</text>' +
      // Vignette window
      '<rect x="26" y="38" width="88" height="75" rx="6" fill="' + meta.bg + '" stroke="#e4b153" stroke-width="1.2"/>' +
      stampArtwork(k, true) +
      // Caption banner
      '<rect x="25" y="118" width="90" height="16" rx="3" fill="' + meta.accent + '"/>' +
      '<text x="70" y="128.5" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="7.1" font-weight="700" fill="#fbf4e4">' + escXml(meta.label) + '</text>' +
      // Vintage brass postmark cancellation seal & wavy lines
      '<g transform="translate(96, 38) rotate(-14)" opacity="0.78">' +
        '<circle cx="0" cy="0" r="17" fill="none" stroke="#b98529" stroke-width="1.5"/>' +
        '<circle cx="0" cy="0" r="13.5" fill="none" stroke="#b98529" stroke-width="0.9" stroke-dasharray="2.5 2"/>' +
        '<text x="0" y="-2" text-anchor="middle" font-family="Georgia, serif" font-size="4.8" font-weight="700" fill="#b98529">XMAS POST</text>' +
        '<text x="0" y="5" text-anchor="middle" font-family="Georgia, serif" font-size="5" font-weight="700" fill="#b98529">25 DEC</text>' +
        '<path d="M -46 -5 Q -38 -9 -30 -5 T -14 -5" fill="none" stroke="#b98529" stroke-width="1.4" stroke-linecap="round"/>' +
        '<path d="M -48 0 Q -40 -4 -32 0 T -16 0" fill="none" stroke="#b98529" stroke-width="1.4" stroke-linecap="round"/>' +
        '<path d="M -46 5 Q -38 1 -30 5 T -14 5" fill="none" stroke="#b98529" stroke-width="1.4" stroke-linecap="round"/>' +
      '</g>';

    return wrapSvg('0 0 140 160', unlockedBody);
  }

  // ============================================================================
  // 3. ORNAMENTS (viewBox="0 0 64 64") & ORNAMENT_LIST (10 items)
  // ============================================================================

  var ORNAMENT_LIST = [
    { type: 'skiPenguin', label: '滑雪小企鹅' },
    { type: 'vinyl', label: '真爱黑胶碟' },
    { type: 'gingerAstro', label: '宇航姜饼人' },
    { type: 'frenchHorn', label: '金色圆号' },
    { type: 'crane', label: '折纸千纸鹤' },
    { type: 'lantern', label: '星光小提灯' },
    { type: 'berryWreath', label: '冬青浆果环' },
    { type: 'moonStar', label: '新月伴星辰' },
    { type: 'octopusMini', label: '章鱼小玩偶' },
    { type: 'cocoaMug', label: '棉花糖可可' }
  ];

  function brassHook() {
    return (
      '<circle cx="32" cy="6" r="3.4" fill="none" stroke="#e4b153" stroke-width="2.2"/>' +
      '<rect x="28.5" y="9" width="7" height="4" rx="1.5" fill="#e4b153" stroke="#b98529" stroke-width="0.9"/>'
    );
  }

  function ornamentInner(type) {
    var hook = brassHook();
    switch (type) {
      case 'vinyl':
        return (
          hook +
          '<circle cx="32" cy="36" r="22" fill="#181b24" stroke="#363e52" stroke-width="1.4"/>' +
          '<path d="M 16 28 A 18 18 0 0 1 28 18" fill="none" stroke="#5a6882" stroke-width="1.6" stroke-linecap="round"/>' +
          '<path d="M 48 44 A 18 18 0 0 1 36 54" fill="none" stroke="#5a6882" stroke-width="1.6" stroke-linecap="round"/>' +
          '<circle cx="32" cy="36" r="14" fill="none" stroke="#2d3445" stroke-width="1.1"/>' +
          '<circle cx="32" cy="36" r="8.5" fill="#c84b47" stroke="#f3c567" stroke-width="1.4"/>' +
          '<circle cx="32" cy="36" r="2.2" fill="#fbf4e4"/>'
        );

      case 'gingerAstro':
        return (
          hook +
          // Frost bubble space helmet
          '<circle cx="32" cy="24" r="12" fill="#dcebf7" fill-opacity="0.38" stroke="#dcebf7" stroke-width="2"/>' +
          // Spiced gingerbread cookie body
          '<circle cx="32" cy="24" r="8.2" fill="#b8733c"/>' +
          '<path d="M 21 34 L 43 34 C 47 34 47 40 43 40 L 38 40 L 41 53 C 42 57 35 58 34 54 L 32 46 L 30 54 C 29 58 22 57 23 53 L 26 40 L 21 40 C 17 40 17 34 21 34 Z" fill="#b8733c" stroke="#8c5226" stroke-width="1.1"/>' +
          // Icing cuffs, smile, helmet ring & gumdrop buttons
          '<rect x="23" y="31.5" width="18" height="3.2" rx="1.6" fill="#e4b153"/>' +
          '<circle cx="29.3" cy="23" r="1.3" fill="#272220"/>' +
          '<circle cx="34.7" cy="23" r="1.3" fill="#272220"/>' +
          '<path d="M 29 26.8 Q 32 29.2 35 26.8" fill="none" stroke="#fbf4e4" stroke-width="1.6" stroke-linecap="round"/>' +
          '<circle cx="32" cy="38.5" r="2" fill="#c84b47"/>' +
          '<circle cx="32" cy="43.5" r="2" fill="#2e6a54"/>' +
          '<path d="M 24 17 A 9 9 0 0 1 31 14.5" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>'
        );

      case 'frenchHorn':
        return (
          hook +
          // Berry ribbon bow at top
          '<polygon points="32,14 23,10 25,18" fill="#c84b47"/>' +
          '<polygon points="32,14 41,10 39,18" fill="#c84b47"/>' +
          // Coiled brass French horn tubing & flared bell
          '<circle cx="30" cy="35" r="14" fill="none" stroke="#e4b153" stroke-width="4.5"/>' +
          '<circle cx="30" cy="35" r="9" fill="none" stroke="#f3c567" stroke-width="3"/>' +
          '<path d="M 16 32 L 12 24 M 15 24 L 10 25" stroke="#e4b153" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path d="M 41 27 C 46 34 48 42 54 46 L 44 55 C 40 48 34 46 28 48 Z" fill="#e4b153" stroke="#b98529" stroke-width="1.3"/>' +
          '<ellipse cx="49" cy="50.5" rx="6.5" ry="3.2" transform="rotate(-43 49 50.5)" fill="#b98529"/>' +
          '<line x1="27" y1="31" x2="27" y2="39" stroke="#b98529" stroke-width="1.8" stroke-linecap="round"/>' +
          '<line x1="30" y1="31" x2="30" y2="39" stroke="#b98529" stroke-width="1.8" stroke-linecap="round"/>' +
          '<line x1="33" y1="31" x2="33" y2="39" stroke="#b98529" stroke-width="1.8" stroke-linecap="round"/>'
        );

      case 'crane':
        return (
          hook +
          '<line x1="32" y1="13" x2="32" y2="25" stroke="#e4b153" stroke-width="1.4"/>' +
          // Geometric folded paper crane facets
          '<polygon points="32,27 10,18 25,38" fill="#fbf4e4" stroke="#decba6" stroke-width="1.1"/>' +
          '<polygon points="32,27 53,19 39,38" fill="#f3e6cb" stroke="#decba6" stroke-width="1.1"/>' +
          '<polygon points="25,38 39,38 32,27" fill="#fffdf7" stroke="#decba6" stroke-width="1.1"/>' +
          '<polygon points="25,38 14,50 28,43" fill="#eadbc0" stroke="#decba6" stroke-width="1.1"/>' +
          '<polygon points="39,38 49,25 55,26 43,43" fill="#fbf4e4" stroke="#decba6" stroke-width="1.1"/>' +
          '<polygon points="49,25 58,28 52,29" fill="#c84b47"/>' +
          '<line x1="14" y1="21" x2="28" y2="33" stroke="#e4b153" stroke-width="1.4"/>'
        );

      case 'lantern':
        return (
          hook +
          '<circle cx="32" cy="37" r="18" fill="#f8d486" opacity="0.28"/>' +
          '<polygon points="32,13 18,22 46,22" fill="#1d3152" stroke="#e4b153" stroke-width="1.2"/>' +
          '<path d="M 21 22 L 43 22 L 40 49 L 24 49 Z" fill="#f6ca69" stroke="#1d3152" stroke-width="2"/>' +
          '<line x1="32" y1="22" x2="32" y2="49" stroke="#1d3152" stroke-width="1.8"/>' +
          '<path d="' + sparklePath(32, 35, 5.5, 7.5) + '" fill="#fffdf7"/>' +
          '<rect x="20" y="49" width="24" height="5" rx="2" fill="#1d3152" stroke="#e4b153" stroke-width="1.1"/>'
        );

      case 'berryWreath':
        return (
          hook +
          // Scalloped pine & holly foliage ring
          '<circle cx="32" cy="37" r="17" fill="none" stroke="#2e6a54" stroke-width="9"/>' +
          '<circle cx="32" cy="37" r="17" fill="none" stroke="#3c8569" stroke-width="5" stroke-dasharray="5 4"/>' +
          // Muted winterberry clusters
          '<circle cx="17" cy="33" r="2.8" fill="#c84b47"/><circle cx="19" cy="37" r="2.4" fill="#e4b153"/>' +
          '<circle cx="47" cy="35" r="2.8" fill="#c84b47"/><circle cx="45" cy="39" r="2.4" fill="#e4b153"/>' +
          '<circle cx="25" cy="51" r="2.7" fill="#c84b47"/><circle cx="39" cy="51" r="2.7" fill="#c84b47"/>' +
          // Top berry velvet bow
          '<polygon points="32,19 20,13 22,24" fill="#c84b47" stroke="#9c3330" stroke-width="1"/>' +
          '<polygon points="32,19 44,13 42,24" fill="#c84b47" stroke="#9c3330" stroke-width="1"/>' +
          '<path d="M 30 20 L 25 30 L 29 31 L 32 22 L 35 31 L 39 30 L 34 20 Z" fill="#9c3330"/>' +
          '<circle cx="32" cy="19" r="3" fill="#f3c567"/>'
        );

      case 'moonStar':
        return (
          hook +
          '<path d="M 39 14 C 23 14 14 27 16 42 C 18 54 31 60 45 54 C 33 54 26 45 27 34 C 28 24 34 17 44 16 C 42 14.5 40.5 14 39 14 Z" fill="#e4b153" stroke="#b98529" stroke-width="1.3"/>' +
          '<path d="M 21 33 Q 24 35 26 33" fill="none" stroke="#7a5215" stroke-width="1.5" stroke-linecap="round"/>' +
          '<circle cx="22" cy="37" r="2.2" fill="#e58f8a" opacity="0.7"/>' +
          '<line x1="41" y1="16" x2="41" y2="29" stroke="#f3c567" stroke-width="1.3"/>' +
          '<polygon points="' + starPoints(41, 35, 8.5, 3.8, 5, -90) + '" fill="#fbf4e4" stroke="#e4b153" stroke-width="1.2"/>'
        );

      case 'octopusMini':
        return (
          hook +
          // 8 cute curling mini tentacles around hem
          '<g fill="none" stroke="#4485ad" stroke-width="4.2" stroke-linecap="round">' +
            '<path d="M 22 41 C 14 42 11 47 15 51"/>' +
            '<path d="M 42 41 C 50 42 53 47 49 51"/>' +
            '<path d="M 24 44 C 17 48 16 54 21 56"/>' +
            '<path d="M 40 44 C 47 48 48 54 43 56"/>' +
          '</g>' +
          '<g fill="none" stroke="#5da3cc" stroke-width="4.2" stroke-linecap="round">' +
            '<path d="M 27 45 C 23 51 23 57 27 58"/>' +
            '<path d="M 37 45 C 41 51 41 57 37 58"/>' +
            '<path d="M 30.5 46 C 29.5 52 30 57 31.5 58"/>' +
            '<path d="M 33.5 46 C 34.5 52 34 57 32.5 58"/>' +
          '</g>' +
          '<ellipse cx="32" cy="31" rx="14" ry="15" fill="#5da3cc" stroke="#3f7fa6" stroke-width="1.3"/>' +
          '<circle cx="26.5" cy="26" r="4.5" fill="#fbf4e4"/><circle cx="27.2" cy="26.4" r="2.1" fill="#272220"/>' +
          '<circle cx="37.5" cy="26" r="4.5" fill="#fbf4e4"/><circle cx="36.8" cy="25.8" r="2.1" fill="#272220"/>' +
          '<circle cx="23.5" cy="34" r="2.3" fill="#e58f8a" opacity="0.75"/>' +
          '<circle cx="40.5" cy="34" r="2.3" fill="#e58f8a" opacity="0.75"/>' +
          '<path d="M 28.5 34.5 Q 32 38 35.5 34.5" fill="none" stroke="#1d3152" stroke-width="1.8" stroke-linecap="round"/>'
        );

      case 'cocoaMug':
        return (
          hook +
          '<line x1="37" y1="27" x2="43" y2="17" stroke="#8b5a3c" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M 19 28 C 20 22 26 21 29 23 C 32 18 39 19 41 24 C 44 23 46 26 45 29 Z" fill="#fbf4e4"/>' +
          '<rect x="23" y="22" width="5.5" height="4" rx="1.5" fill="#fce3e1"/>' +
          '<rect x="33" y="21" width="5.5" height="4" rx="1.5" fill="#ffffff"/>' +
          '<path d="M 44 33 C 53 33 53 47 43 47" fill="none" stroke="#c84b47" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path d="M 17 28 L 46 28 L 43 52 C 42 56 21 56 20 52 Z" fill="#c84b47" stroke="#9c3330" stroke-width="1.3"/>' +
          '<polyline points="19,39 25,35 31.5,39 38,35 44,39" fill="none" stroke="#fbf4e4" stroke-width="2" stroke-linejoin="round"/>'
        );

      case 'skiPenguin':
      default:
        return (
          hook +
          // Crossed berry skis at bottom
          '<path d="M 13 52 L 47 57 C 51 57.5 53 55 52 52" fill="none" stroke="#c84b47" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M 17 57 L 50 51 C 54 50 55 47 53 45" fill="none" stroke="#e4b153" stroke-width="2.6" stroke-linecap="round"/>' +
          // Plump mini penguin
          '<ellipse cx="32" cy="36" rx="12.5" ry="16.5" fill="#1d3152"/>' +
          '<ellipse cx="32" cy="40" rx="8" ry="11" fill="#fbf4e4"/>' +
          '<circle cx="28" cy="26.5" r="1.9" fill="#fbf4e4"/><circle cx="28" cy="26.5" r="1.1" fill="#272220"/>' +
          '<circle cx="36" cy="26.5" r="1.9" fill="#fbf4e4"/><circle cx="36" cy="26.5" r="1.1" fill="#272220"/>' +
          '<polygon points="29.5,29.5 34.5,29.5 32,33" fill="#e4b153"/>' +
          '<rect x="22" y="32" width="20" height="4" rx="2" fill="#c84b47"/>' +
          '<path d="M 35 34 L 39 43 L 43 41 L 38 33 Z" fill="#c84b47"/>' +
          '<path d="M 21 19 C 24 14 40 14 43 19 Z" fill="#c84b47"/>' +
          '<circle cx="32" cy="14" r="2.4" fill="#fbf4e4"/>'
        );
    }
  }

  function ornament(type) {
    return wrapSvg('0 0 64 64', ornamentInner(type));
  }

  // ============================================================================
  // 4. TREE TOPPERS (viewBox="0 0 80 80") & TOPPER_LIST (4 items)
  // ============================================================================

  var TOPPER_LIST = [
    { type: 'star', label: '伯利恒金星' },
    { type: 'owl', label: '雪鸮小信使' },
    { type: 'vinyl', label: '真爱金唱片' },
    { type: 'crown', label: '童话纸皇冠' }
  ];

  function topperSocket() {
    return (
      '<path d="M 35 62 L 45 62 L 47 73 L 33 73 Z" fill="#b98529" stroke="#8a5f14" stroke-width="1.2"/>' +
      '<line x1="34" y1="66" x2="46" y2="66" stroke="#f3c567" stroke-width="1.4"/>' +
      '<line x1="33.5" y1="70" x2="46.5" y2="70" stroke="#f3c567" stroke-width="1.4"/>'
    );
  }

  function topperInner(type) {
    var sock = topperSocket();
    switch (type) {
      case 'owl':
        return (
          sock +
          '<circle cx="40" cy="40" r="28" fill="#f8d486" opacity="0.22"/>' +
          // Spread mini snowy wings
          '<path d="M 26 42 C 11 33 7 37 12 46 C 16 51 23 51 28 49 Z" fill="#fbf4e4" stroke="#cfc2aa" stroke-width="1.2"/>' +
          '<path d="M 54 42 C 69 33 73 37 68 46 C 64 51 57 51 52 49 Z" fill="#fbf4e4" stroke="#cfc2aa" stroke-width="1.2"/>' +
          '<ellipse cx="40" cy="46" rx="14" ry="17" fill="#fbf4e4" stroke="#cfc2aa" stroke-width="1.3"/>' +
          '<ellipse cx="40" cy="29" rx="14" ry="12" fill="#fffdf7" stroke="#cfc2aa" stroke-width="1.3"/>' +
          '<circle cx="35" cy="29" r="3.4" fill="#e4b153"/><circle cx="35" cy="29" r="2" fill="#272220"/>' +
          '<circle cx="45" cy="29" r="3.4" fill="#e4b153"/><circle cx="45" cy="29" r="2" fill="#272220"/>' +
          '<polygon points="38,32 42,32 40,36" fill="#3b4859"/>' +
          // Tiny brass goggles on forehead
          '<circle cx="35.5" cy="20.5" r="3.8" fill="#8ac4e6" stroke="#b98529" stroke-width="1.4"/>' +
          '<circle cx="44.5" cy="20.5" r="3.8" fill="#8ac4e6" stroke="#b98529" stroke-width="1.4"/>' +
          '<polygon points="' + starPoints(40, 47, 7.5, 3.3, 5, -90) + '" fill="#f3c567" stroke="#b98529" stroke-width="1"/>'
        );

      case 'vinyl':
        return (
          sock +
          '<circle cx="40" cy="38" r="29" fill="#f8d486" opacity="0.24"/>' +
          '<polygon points="' + starPoints(40, 38, 29, 17, 8, -90) + '" fill="#f3c567" opacity="0.55"/>' +
          '<circle cx="40" cy="38" r="21" fill="#e4b153" stroke="#9e6d1c" stroke-width="1.5"/>' +
          '<circle cx="40" cy="38" r="16.5" fill="none" stroke="#fbf4e4" stroke-width="1.1" stroke-dasharray="7 5" opacity="0.75"/>' +
          '<circle cx="40" cy="38" r="12.5" fill="none" stroke="#b98529" stroke-width="1.1"/>' +
          '<circle cx="40" cy="38" r="8" fill="#c84b47" stroke="#fbf4e4" stroke-width="1.3"/>' +
          '<circle cx="40" cy="38" r="2.2" fill="#101b2e"/>'
        );

      case 'crown':
        return (
          sock +
          '<circle cx="40" cy="40" r="28" fill="#f8d486" opacity="0.22"/>' +
          '<path d="M 16 56 L 13 28 L 26 40 L 40 20 L 54 40 L 67 28 L 64 56 Z" fill="#f3c567" stroke="#b98529" stroke-width="1.5" stroke-linejoin="round"/>' +
          '<path d="M 40 20 L 40 56 L 64 56 L 67 28 L 54 40 Z" fill="#e4b153" opacity="0.65"/>' +
          '<rect x="15" y="53" width="50" height="7" rx="3" fill="#fbf4e4" stroke="#decba6" stroke-width="1.2"/>' +
          '<circle cx="13" cy="26.5" r="2.6" fill="#fbf4e4" stroke="#b98529" stroke-width="1"/>' +
          '<circle cx="40" cy="18" r="3.2" fill="#fbf4e4" stroke="#b98529" stroke-width="1"/>' +
          '<circle cx="67" cy="26.5" r="2.6" fill="#fbf4e4" stroke="#b98529" stroke-width="1"/>' +
          '<polygon points="40,39 44,44 40,49 36,44" fill="#c84b47"/>' +
          '<circle cx="25" cy="46" r="2.6" fill="#2e6a54"/>' +
          '<circle cx="55" cy="46" r="2.6" fill="#2e6a54"/>'
        );

      case 'star':
      default:
        return (
          sock +
          '<circle cx="40" cy="37" r="30" fill="#f8d486" opacity="0.28"/>' +
          '<polygon points="' + starPoints(40, 37, 23, 9, 4, -45) + '" fill="#b98529"/>' +
          '<polygon points="' + starPoints(40, 37, 30, 10.5, 4, -90) + '" fill="#f3c567" stroke="#b98529" stroke-width="1.3"/>' +
          '<polygon points="' + starPoints(40, 37, 15, 6, 4, -90) + '" fill="#fffdf7"/>' +
          '<circle cx="40" cy="37" r="3.5" fill="#e4b153"/>' +
          '<circle cx="22" cy="19" r="2" fill="#fbf4e4"/>' +
          '<circle cx="58" cy="19" r="2" fill="#fbf4e4"/>'
        );
    }
  }

  function topper(type) {
    return wrapSvg('0 0 80 80', topperInner(type));
  }

  // ============================================================================
  // 5. LONDON SKYLINE (viewBox="0 0 900 220", 12 distinct window groups 0..11)
  // ============================================================================

  var SKYLINE_WINDOWS = [
    { x: 40, y: 118, w: 22, h: 28 },
    { x: 116, y: 102, w: 22, h: 30 },
    { x: 162, y: 102, w: 22, h: 30 },
    { x: 244, y: 114, w: 24, h: 28 },
    { x: 322, y: 96, w: 22, h: 30 },
    { x: 366, y: 96, w: 22, h: 30 },
    { x: 510, y: 108, w: 22, h: 28 },
    { x: 584, y: 96, w: 22, h: 30 },
    { x: 630, y: 96, w: 22, h: 30 },
    { x: 708, y: 112, w: 24, h: 28 },
    { x: 786, y: 100, w: 22, h: 30 },
    { x: 832, y: 100, w: 22, h: 30 }
  ];

  function renderTownhouseWindow(idx, win, isLit) {
    var cx = r2(win.x + win.w / 2);
    var cy = r2(win.y + win.h / 2);
    var halo = isLit
      ? '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r2(win.w * 0.95) + '" ry="' + r2(win.h * 0.85) + '" fill="#f8d486" opacity="0.28"/>'
      : '';
    var paneFill = isLit ? '#f6ca69' : '#16263d';
    var innerGlow = isLit
      ? '<rect x="' + r2(win.x + 3) + '" y="' + r2(win.y + 3) + '" width="' + r2(win.w - 6) + '" height="' + r2(win.h - 6) + '" rx="2" fill="#fbf4e4" opacity="0.58"/>'
      : '<line x1="' + r2(win.x + 4) + '" y1="' + r2(win.y + win.h - 5) + '" x2="' + r2(win.x + win.w - 5) + '" y2="' + r2(win.y + 5) + '" stroke="#294366" stroke-width="1.6" opacity="0.55"/>';
    var mullion = isLit ? '#6b4228' : '#0f1a2c';

    return (
      '<g class="xc-skyline-window" data-window-index="' + idx + '" data-lit="' + (isLit ? '1' : '0') + '">' +
        halo +
        '<rect x="' + win.x + '" y="' + win.y + '" width="' + win.w + '" height="' + win.h + '" rx="3" fill="' + paneFill + '" stroke="' + mullion + '" stroke-width="1.8"/>' +
        innerGlow +
        '<line x1="' + cx + '" y1="' + win.y + '" x2="' + cx + '" y2="' + (win.y + win.h) + '" stroke="' + mullion + '" stroke-width="1.6"/>' +
        '<line x1="' + win.x + '" y1="' + cy + '" x2="' + (win.x + win.w) + '" y2="' + cy + '" stroke="' + mullion + '" stroke-width="1.6"/>' +
        '<rect x="' + (win.x - 2) + '" y="' + (win.y + win.h - 1) + '" width="' + (win.w + 4) + '" height="4" rx="2" fill="#eef6fc"/>' +
      '</g>'
    );
  }

  function streetLamp(x, y) {
    return (
      '<g transform="translate(' + x + ',' + y + ')">' +
        '<circle cx="0" cy="-38" r="15" fill="#f8d486" opacity="0.24"/>' +
        '<ellipse cx="0" cy="2" rx="14" ry="3.5" fill="#f8d486" opacity="0.22"/>' +
        '<line x1="0" y1="0" x2="0" y2="-32" stroke="#142033" stroke-width="3" stroke-linecap="round"/>' +
        '<line x1="-5" y1="-28" x2="5" y2="-28" stroke="#142033" stroke-width="2" stroke-linecap="round"/>' +
        '<polygon points="-5,-32 5,-32 7,-41 -7,-41" fill="#f7d37c" stroke="#142033" stroke-width="1.4"/>' +
        '<polygon points="0,-46 -8,-41 8,-41" fill="#142033"/>' +
      '</g>'
    );
  }

  function londonSkyline(litCount) {
    var lit = Math.max(0, Math.min(12, Math.floor(num(litCount, 6))));

    var distantSilhouettes =
      // Distant St. Paul's dome & Westminster horizon
      '<path d="M 0 185 L 0 138 L 95 138 L 120 118 L 145 138 L 280 138 C 284 114 318 114 322 138 L 900 138 L 900 185 Z" fill="#162843" opacity="0.72"/>' +
      // Distant Big Ben / Elizabeth Tower silhouette in center gap (x ~ 424..482)
      '<g fill="#182c49" stroke="#243d63" stroke-width="1">' +
        '<rect x="434" y="64" width="38" height="134"/>' +
        '<rect x="431" y="56" width="44" height="12"/>' +
        '<polygon points="453,12 436,56 470,56"/>' +
        '<line x1="453" y1="4" x2="453" y2="14" stroke="#e4b153" stroke-width="1.8"/>' +
        '<circle cx="453" cy="82" r="11" fill="#fbf4e4" stroke="#e4b153" stroke-width="1.8" opacity="0.9"/>' +
        '<line x1="453" y1="82" x2="453" y2="74" stroke="#1d3152" stroke-width="1.6" stroke-linecap="round"/>' +
        '<line x1="453" y1="82" x2="459" y2="82" stroke="#1d3152" stroke-width="1.5" stroke-linecap="round"/>' +
      '</g>';

    // Snowy Georgian & Victorian terraced townhouses
    var houses =
      '<g>' +
        // House 1 (x=12..94)
        '<rect x="20" y="96" width="22" height="14" fill="#3a2c39"/><rect x="23" y="80" width="6" height="10" fill="#8b5a3c"/><rect x="32" y="82" width="6" height="8" fill="#8b5a3c"/>' +
        '<rect x="12" y="96" width="80" height="102" fill="#233754"/>' +
        '<polygon points="8,98 52,64 96,98" fill="#1b2b42"/>' +
        '<path d="M 8 98 L 52 64 L 96 98" fill="none" stroke="#eef6fc" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        // House 2 (x=94..208)
        '<rect x="180" y="58" width="12" height="18" fill="#2f232c"/>' +
        '<rect x="94" y="78" width="114" height="120" fill="#362938"/>' +
        '<polygon points="90,80 151,46 212,80" fill="#261c28"/>' +
        '<path d="M 90 80 L 151 46 L 212 80" fill="none" stroke="#fbf4e4" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        // House 3 (x=208..300)
        '<rect x="208" y="94" width="92" height="104" fill="#203b42"/>' +
        '<rect x="204" y="88" width="100" height="8" rx="3" fill="#eef6fc"/>' +
        // House 4 (x=300..414)
        '<rect x="316" y="52" width="14" height="20" fill="#293954"/>' +
        '<rect x="300" y="74" width="114" height="124" fill="#283a59"/>' +
        '<polygon points="296,76 357,42 418,76" fill="#1c2a42"/>' +
        '<path d="M 296 76 L 357 42 L 418 76" fill="none" stroke="#eef6fc" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        // House 5 (x=486..560)
        '<rect x="486" y="88" width="74" height="110" fill="#3a2b37"/>' +
        '<polygon points="482,90 523,60 564,90" fill="#281d26"/>' +
        '<path d="M 482 90 L 523 60 L 564 90" fill="none" stroke="#eef6fc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
        // House 6 (x=560..676)
        '<rect x="646" y="50" width="14" height="22" fill="#1e314d"/>' +
        '<rect x="560" y="74" width="116" height="124" fill="#233959"/>' +
        '<polygon points="556,76 618,42 680,76" fill="#182840"/>' +
        '<path d="M 556 76 L 618 42 L 680 76" fill="none" stroke="#fbf4e4" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        // House 7 (x=676..764)
        '<rect x="676" y="92" width="88" height="106" fill="#223c42"/>' +
        '<rect x="672" y="86" width="96" height="8" rx="3" fill="#eef6fc"/>' +
        // House 8 (x=764..888)
        '<rect x="782" y="54" width="13" height="20" fill="#2b2333"/>' +
        '<rect x="764" y="78" width="124" height="120" fill="#32283a"/>' +
        '<polygon points="760,80 826,45 892,80" fill="#231b29"/>' +
        '<path d="M 760 80 L 826 45 L 892 80" fill="none" stroke="#eef6fc" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        // Chimney smoke wisps
        '<path d="M 26 76 C 22 68 30 63 26 55 M 186 54 C 182 46 190 40 186 33 M 653 46 C 649 38 657 32 653 25" fill="none" stroke="#dcebf7" stroke-width="2.2" stroke-linecap="round" opacity="0.22"/>' +
        // Georgian doors with tiny holly wreaths
        '<rect x="141" y="160" width="20" height="36" rx="9" fill="#6b302d" stroke="#decba6" stroke-width="1.3"/>' +
        '<circle cx="151" cy="172" r="4" fill="none" stroke="#2e6a54" stroke-width="2.4"/>' +
        '<rect x="347" y="160" width="20" height="36" rx="9" fill="#1f4c3b" stroke="#decba6" stroke-width="1.3"/>' +
        '<circle cx="357" cy="172" r="4" fill="none" stroke="#c84b47" stroke-width="2.2"/>' +
        '<rect x="608" y="160" width="20" height="36" rx="9" fill="#6b302d" stroke="#decba6" stroke-width="1.3"/>' +
        '<circle cx="618" cy="172" r="4" fill="none" stroke="#2e6a54" stroke-width="2.4"/>' +
        '<rect x="816" y="160" width="20" height="36" rx="9" fill="#1d3152" stroke="#decba6" stroke-width="1.3"/>' +
      '</g>';

    var winGroups = [];
    for (var i = 0; i < 12; i++) {
      winGroups.push(renderTownhouseWindow(i, SKYLINE_WINDOWS[i], i < lit));
    }

    var street =
      '<path d="M 0 196 Q 220 191 450 196 T 900 195 L 900 220 L 0 220 Z" fill="#dcebf7"/>' +
      '<path d="M 0 200 Q 240 195 460 200 T 900 199 L 900 220 L 0 220 Z" fill="#eef6fc"/>' +
      streetLamp(94, 196) +
      streetLamp(298, 196) +
      streetLamp(482, 196) +
      streetLamp(762, 196);

    return wrapSvg('0 0 900 220', distantSilhouettes + houses + winGroups.join('') + street);
  }

  // ============================================================================
  // 6. WAX SEAL (viewBox="0 0 120 120")
  // ============================================================================

  function waxSeal() {
    var uid = nextUid('wax');
    var outerGrad = uid + '-outer';
    var innerGrad = uid + '-inner';

    var body =
      '<defs>' +
        '<radialGradient id="' + outerGrad + '" cx="36%" cy="32%" r="68%">' +
          '<stop offset="0%" stop-color="#df625d"/>' +
          '<stop offset="58%" stop-color="#c84b47"/>' +
          '<stop offset="100%" stop-color="#872623"/>' +
        '</radialGradient>' +
        '<radialGradient id="' + innerGrad + '" cx="62%" cy="65%" r="65%">' +
          '<stop offset="0%" stop-color="#c84b47"/>' +
          '<stop offset="100%" stop-color="#932b28"/>' +
        '</radialGradient>' +
      '</defs>' +
      // Shadow beneath wax puddle
      '<path d="M 60 11 C 74 9 87 16 96 25 C 107 35 113 48 110 63 C 108 77 104 92 92 101 C 80 110 66 113 51 110 C 36 107 21 101 14 87 C 7 74 9 58 13 44 C 17 29 28 17 43 13 C 49 11 55 12 60 11 Z" transform="translate(1.5, 3)" fill="#3b1010" opacity="0.28"/>' +
      // Organic wavy embossed berry-crimson wax puddle
      '<path d="M 60 11 C 74 9 87 16 96 25 C 107 35 113 48 110 63 C 108 77 104 92 92 101 C 80 110 66 113 51 110 C 36 107 21 101 14 87 C 7 74 9 58 13 44 C 17 29 28 17 43 13 C 49 11 55 12 60 11 Z" fill="url(#' + outerGrad + ')" stroke="#7f2320" stroke-width="1.4"/>' +
      // Recessed wax stamp well
      '<circle cx="60" cy="60" r="37" fill="url(#' + innerGrad + ')" stroke="#7a201e" stroke-width="2"/>' +
      // Inner beaded antique-gold ring
      '<circle cx="60" cy="60" r="33" fill="none" stroke="#f3c567" stroke-width="2.1" stroke-dasharray="2.4 3.8" stroke-linecap="round"/>' +
      '<circle cx="60" cy="60" r="29.5" fill="none" stroke="#e4b153" stroke-width="1" opacity="0.85"/>' +
      // Raised relief snowy-owl wings + eighth-note crest (shadow + gold relief)
      '<g transform="translate(1, 1.4)" fill="#721d1b" opacity="0.65">' +
        '<path d="M 48 59 C 38 52 34 55 37 63 C 39 67 44 68 49 66 Z"/>' +
        '<path d="M 72 59 C 82 52 86 55 83 63 C 81 67 76 68 71 66 Z"/>' +
        '<ellipse cx="57" cy="70" rx="6.5" ry="4.8" transform="rotate(-18 57 70)"/>' +
        '<rect x="61" y="46" width="3.2" height="23" rx="1.5"/>' +
        '<path d="M 62.5 46 C 70 48 75 52 74 59 C 71.5 54 67.5 52 64 51.5 Z"/>' +
      '</g>' +
      '<g fill="#f3c567">' +
        '<path d="M 48 59 C 38 52 34 55 37 63 C 39 67 44 68 49 66 Z"/>' +
        '<path d="M 72 59 C 82 52 86 55 83 63 C 81 67 76 68 71 66 Z"/>' +
        '<ellipse cx="57" cy="70" rx="6.5" ry="4.8" transform="rotate(-18 57 70)"/>' +
        '<rect x="61" y="46" width="3.2" height="23" rx="1.5"/>' +
        '<path d="M 62.5 46 C 70 48 75 52 74 59 C 71.5 54 67.5 52 64 51.5 Z"/>' +
        '<path d="' + sparklePath(60, 38, 4.2, 5.4) + '"/>' +
      '</g>' +
      // Specular wax highlight along upper-left rim
      '<path d="M 24 44 C 28 29 40 20 55 18" fill="none" stroke="#fbf4e4" stroke-width="3.6" stroke-linecap="round" opacity="0.34"/>' +
      '<circle cx="22" cy="52" r="2" fill="#fbf4e4" opacity="0.32"/>';

    return wrapSvg('0 0 120 120', body);
  }

  // ============================================================================
  // 7. VINYL DISC (viewBox="0 0 100 100")
  // ============================================================================

  var VINYL_LABELS = {
    christmas_all_around: {
      outer: '#c84b47',
      inner: '#9c3330',
      ring: '#f3c567',
      text: '#fbf4e4',
      topTitle: 'LOVE ACTUALLY',
      subTitle: 'ALL AROUND'
    },
    all_i_want: {
      outer: '#e4b153',
      inner: '#f3c567',
      ring: '#9c3330',
      text: '#272220',
      topTitle: 'STAR CONCERT',
      subTitle: 'ALL I WANT'
    },
    glasgow_love: {
      outer: '#2e6a54',
      inner: '#fbf4e4',
      ring: '#e4b153',
      text: '#1f4c3b',
      topTitle: 'GLASGOW',
      subTitle: 'LOVE THEME'
    }
  };

  function vinylDisc(trackId) {
    var cfg = Object.prototype.hasOwnProperty.call(VINYL_LABELS, trackId)
      ? VINYL_LABELS[trackId]
      : VINYL_LABELS.christmas_all_around;

    var body =
      '<circle cx="50" cy="50" r="46" fill="#151821" stroke="#2d3446" stroke-width="1.6"/>' +
      // Satin diagonal light sheen wedges across LP
      '<path d="M 50 50 L 17 20 A 45 45 0 0 1 31 10 Z" fill="#dcebf7" opacity="0.13"/>' +
      '<path d="M 50 50 L 83 80 A 45 45 0 0 1 69 90 Z" fill="#dcebf7" opacity="0.13"/>' +
      // Concentric groove sheen arcs
      '<path d="M 14 40 A 38 38 0 0 1 42 13" fill="none" stroke="#4b566e" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M 86 60 A 38 38 0 0 1 58 87" fill="none" stroke="#4b566e" stroke-width="1.2" stroke-linecap="round"/>' +
      '<path d="M 20 35 A 33 33 0 0 1 45 18" fill="none" stroke="#394256" stroke-width="1.1" stroke-linecap="round"/>' +
      '<path d="M 80 65 A 33 33 0 0 1 55 82" fill="none" stroke="#394256" stroke-width="1.1" stroke-linecap="round"/>' +
      '<circle cx="50" cy="50" r="27" fill="none" stroke="#272e3d" stroke-width="1"/>' +
      // Center record label
      '<circle cx="50" cy="50" r="19.5" fill="' + cfg.outer + '" stroke="' + cfg.ring + '" stroke-width="1.4"/>' +
      '<circle cx="50" cy="50" r="15" fill="' + cfg.inner + '" stroke="' + cfg.ring + '" stroke-width="0.9"/>' +
      '<text x="50" y="43.5" text-anchor="middle" font-family="Georgia, serif" font-size="4.1" font-weight="700" letter-spacing="0.4" fill="' + cfg.text + '">' + escXml(cfg.topTitle) + '</text>' +
      '<text x="50" y="59.5" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="4.2" font-weight="700" fill="' + cfg.text + '">' + escXml(cfg.subTitle) + '</text>' +
      '<polygon points="' + starPoints(39, 50, 2.4, 1, 5, -90) + '" fill="' + cfg.ring + '"/>' +
      '<polygon points="' + starPoints(61, 50, 2.4, 1, 5, -90) + '" fill="' + cfg.ring + '"/>' +
      // Center spindle hole
      '<circle cx="50" cy="50" r="3.4" fill="#101b2e" stroke="#decba6" stroke-width="0.9"/>';

    return wrapSvg('0 0 100 100', body);
  }

  // ============================================================================
  // 8. KEEPSAKE SNOW GLOBE (viewBox="0 0 320 360")
  // ============================================================================

  var BULB_COLORS = ['#f6ca69', '#e58f8a', '#fbf4e4', '#86cdb0'];

  function renderGarlands(garlandPoints) {
    if (!Array.isArray(garlandPoints) || garlandPoints.length === 0) {
      return '';
    }
    var out = [];
    var bulbIdx = 0;

    for (var g = 0; g < garlandPoints.length; g++) {
      var rawPts = garlandPoints[g];
      if (!Array.isArray(rawPts) || rawPts.length === 0) continue;

      var pts = [];
      for (var k = 0; k < rawPts.length; k++) {
        var pt = rawPts[k];
        if (!pt || typeof pt !== 'object') continue;
        var px = num(pt.x, NaN);
        var py = num(pt.y, NaN);
        if (Number.isFinite(px) && Number.isFinite(py)) {
          pts.push({ x: px, y: py });
        }
      }
      if (pts.length === 0) continue;

      if (pts.length === 1) {
        var c0 = BULB_COLORS[bulbIdx++ % BULB_COLORS.length];
        out.push(
          '<circle cx="' + r2(pts[0].x) + '" cy="' + r2(pts[0].y) + '" r="6" fill="' + c0 + '" opacity="0.3"/>' +
          '<circle cx="' + r2(pts[0].x) + '" cy="' + r2(pts[0].y) + '" r="3.1" fill="' + c0 + '"/>'
        );
        continue;
      }

      // Build smooth catenary quadratic Bezier cord & sample fairy-light bulb locations
      var dParts = ['M ' + r2(pts[0].x) + ' ' + r2(pts[0].y)];
      var bulbs = [{ x: pts[0].x, y: pts[0].y }];
      var accum = 0;

      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i];
        var b = pts[i + 1];
        var dx = b.x - a.x;
        var dy = b.y - a.y;
        var segLen = Math.hypot(dx, dy);
        var sag = Math.min(8, segLen * 0.14);
        var cx = (a.x + b.x) / 2;
        var cy = (a.y + b.y) / 2 + sag;

        dParts.push('Q ' + r2(cx) + ' ' + r2(cy) + ' ' + r2(b.x) + ' ' + r2(b.y));

        var steps = Math.max(1, Math.round(segLen / 18));
        for (var s = 1; s <= steps; s++) {
          var t = s / steps;
          var mt = 1 - t;
          var bx = mt * mt * a.x + 2 * mt * t * cx + t * t * b.x;
          var by = mt * mt * a.y + 2 * mt * t * cy + t * t * b.y;
          accum += segLen / steps;
          if (accum >= 15 || (i === pts.length - 2 && s === steps)) {
            bulbs.push({ x: bx, y: by });
            accum = 0;
          }
        }
      }

      var pathStr = dParts.join(' ');
      out.push('<path d="' + pathStr + '" fill="none" stroke="#f8d486" stroke-width="5.2" stroke-linecap="round" opacity="0.22"/>');
      out.push('<path d="' + pathStr + '" fill="none" stroke="#e4b153" stroke-width="2" stroke-linecap="round"/>');

      for (var m = 0; m < bulbs.length; m++) {
        var bp = bulbs[m];
        var col = BULB_COLORS[bulbIdx++ % BULB_COLORS.length];
        out.push(
          '<g>' +
            '<circle cx="' + r2(bp.x) + '" cy="' + r2(bp.y + 1.5) + '" r="6.5" fill="' + col + '" opacity="0.28"/>' +
            '<rect x="' + r2(bp.x - 1.3) + '" y="' + r2(bp.y - 1.6) + '" width="2.6" height="2.2" rx="0.6" fill="#b98529"/>' +
            '<circle cx="' + r2(bp.x) + '" cy="' + r2(bp.y + 1.8) + '" r="3.1" fill="' + col + '"/>' +
            '<circle cx="' + r2(bp.x - 0.8) + '" cy="' + r2(bp.y + 1) + '" r="1" fill="#ffffff" opacity="0.85"/>' +
          '</g>'
        );
      }
    }

    return '<g class="xc-globe-garlands">' + out.join('') + '</g>';
  }

  var PEDESTAL_THEMES = {
    brass: {
      top: '#f4ce7a',
      mid: '#e4b153',
      dark: '#98691a',
      trim: '#b98529',
      plaqueBg: '#fbf4e4',
      plaqueStroke: '#8f6216',
      textFill: '#3b2b1a'
    },
    berry: {
      top: '#dd6762',
      mid: '#c84b47',
      dark: '#7d2422',
      trim: '#e4b153',
      plaqueBg: '#fbf4e4',
      plaqueStroke: '#e4b153',
      textFill: '#3c1f1e'
    },
    pine: {
      top: '#448a70',
      mid: '#2e6a54',
      dark: '#17382b',
      trim: '#e4b153',
      plaqueBg: '#fbf4e4',
      plaqueStroke: '#e4b153',
      textFill: '#1a362b'
    }
  };

  function renderGlobeSVG(globeDesign, opts) {
    var d = globeDesign && typeof globeDesign === 'object' ? globeDesign : {};
    var o = opts || {};
    var uid = nextUid('globe', o.uid);

    var domeClipId = uid + '-dome-clip';
    var skyGradId = uid + '-sky';
    var treeGlowId = uid + '-glow';
    var baseGradId = uid + '-base';

    var baseKey = Object.prototype.hasOwnProperty.call(PEDESTAL_THEMES, d.baseColor)
      ? d.baseColor
      : 'brass';
    var ped = PEDESTAL_THEMES[baseKey];

    var topperKey = typeof d.topper === 'string' && d.topper ? d.topper : 'star';
    var rawWish =
      typeof d.wishTag === 'string'
        ? d.wishTag
        : '愿小羽新的一年勇敢、快乐、闪闪发光';
    var displayWish = rawWish.length > 34 ? rawWish.slice(0, 33) + '…' : rawWish;
    var wishFontSize = displayWish.length <= 14 ? 12.2 : displayWish.length <= 20 ? 10.6 : 9.1;

    var defs =
      '<defs>' +
        '<clipPath id="' + domeClipId + '">' +
          '<circle cx="160" cy="156" r="133"/>' +
        '</clipPath>' +
        '<linearGradient id="' + skyGradId + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#13233d"/>' +
          '<stop offset="58%" stop-color="#1e365c"/>' +
          '<stop offset="100%" stop-color="#2d4f7c"/>' +
        '</linearGradient>' +
        '<radialGradient id="' + treeGlowId + '" cx="50%" cy="46%" r="50%">' +
          '<stop offset="0%" stop-color="#f8d486" stop-opacity="0.34"/>' +
          '<stop offset="100%" stop-color="#f8d486" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<linearGradient id="' + baseGradId + '" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0%" stop-color="' + ped.dark + '"/>' +
          '<stop offset="28%" stop-color="' + ped.top + '"/>' +
          '<stop offset="55%" stop-color="' + ped.mid + '"/>' +
          '<stop offset="100%" stop-color="' + ped.dark + '"/>' +
        '</linearGradient>' +
      '</defs>';

    // 4-tier layered Nordic fir tree with soft snow caps on branches
    var firTree =
      '<g class="xc-globe-tree">' +
        '<ellipse cx="160" cy="240" rx="52" ry="9" fill="#172c48" opacity="0.22"/>' +
        '<rect x="150" y="216" width="20" height="26" rx="3" fill="#6b4228"/>' +
        '<rect x="150" y="216" width="7" height="26" rx="2" fill="#8b5a3c"/>' +
        // Tier 4 (bottom widest boughs)
        '<path d="M 160 144 L 74 222 C 94 232 114 224 128 229 C 146 234 174 234 192 229 C 206 224 226 232 246 222 Z" fill="#1f4c3b"/>' +
        '<path d="M 160 140 L 78 218 C 98 227 116 219 132 224 C 150 229 170 229 188 224 C 204 219 222 227 242 218 Z" fill="#2e6a54"/>' +
        '<path d="M 78 218 C 92 225 104 221 112 216 C 100 218 89 214 83 209 Z" fill="#eef6fc"/>' +
        '<path d="M 242 218 C 228 225 216 221 208 216 C 220 218 231 214 237 209 Z" fill="#eef6fc"/>' +
        // Tier 3
        '<path d="M 160 108 L 90 180 C 108 189 124 182 140 186 C 154 190 166 190 180 186 C 196 182 212 189 230 180 Z" fill="#1f4c3b"/>' +
        '<path d="M 160 104 L 94 176 C 110 184 126 177 142 181 C 154 185 166 185 178 181 C 194 177 210 184 226 176 Z" fill="#35775e"/>' +
        '<path d="M 94 176 C 106 182 118 179 124 174 C 112 175 103 172 98 167 Z" fill="#fbf4e4"/>' +
        '<path d="M 226 176 C 214 182 202 179 196 174 C 208 175 217 172 222 167 Z" fill="#fbf4e4"/>' +
        // Tier 2
        '<path d="M 160 76 L 106 138 C 122 146 135 140 148 143 C 156 145 164 145 172 143 C 185 140 198 146 214 138 Z" fill="#235744"/>' +
        '<path d="M 160 73 L 109 134 C 124 141 136 136 149 139 C 156 141 164 141 171 139 C 184 136 196 141 211 134 Z" fill="#3c8368"/>' +
        '<path d="M 109 134 C 120 139 130 137 135 133 C 125 134 117 131 113 127 Z" fill="#fbf4e4"/>' +
        '<path d="M 211 134 C 200 139 190 137 185 133 C 195 134 203 131 207 127 Z" fill="#fbf4e4"/>' +
        // Tier 1 (crown rising to pinnacle at 160, 50)
        '<path d="M 160 50 L 122 99 C 134 105 146 101 160 104 C 174 101 186 105 198 99 Z" fill="#2e6a54"/>' +
        '<path d="M 160 50 L 126 95 C 138 100 149 97 160 99 C 171 97 182 100 194 95 Z" fill="#438f72"/>' +
        '<path d="M 126 95 C 135 99 143 97 147 94 C 139 94 133 92 129 89 Z" fill="#fbf4e4"/>' +
        '<path d="M 194 95 C 185 99 177 97 173 94 C 181 94 187 92 191 89 Z" fill="#fbf4e4"/>' +
      '</g>';

    var garlandsSvg = renderGarlands(d.garlandPoints);

    var ornamentsArr = Array.isArray(d.ornaments) ? d.ornaments : [];
    var ornPieces = [];
    for (var i = 0; i < ornamentsArr.length; i++) {
      var item = ornamentsArr[i];
      if (!item || typeof item !== 'object') continue;
      var oid = item.id !== undefined && item.id !== null ? String(item.id) : 'orn-' + i;
      var ox = r2(num(item.x, 160));
      var oy = r2(num(item.y, 150));
      var orot = r2(num(item.rot, 0));
      var otype = typeof item.type === 'string' ? item.type : 'skiPenguin';

      ornPieces.push(
        '<g class="xc-globe-ornament" data-ornament-id="' + escXml(oid) + '" transform="translate(' + ox + ',' + oy + ') rotate(' + orot + ') scale(0.54) translate(-32,-34)">' +
          ornamentInner(otype) +
        '</g>'
      );
    }

    // Topper positioned atop the tree pinnacle (x ~ 160, y ~ 46)
    var topperSvg =
      '<g class="xc-globe-topper" data-topper="' + escXml(topperKey) + '" transform="translate(160,46) scale(0.52) translate(-40,-50)">' +
        topperInner(topperKey) +
      '</g>';

    var domeInterior =
      '<g clip-path="url(#' + domeClipId + ')">' +
        '<circle cx="160" cy="156" r="134" fill="url(#' + skyGradId + ')" pointer-events="none"/>' +
        '<circle cx="160" cy="144" r="120" fill="url(#' + treeGlowId + ')" pointer-events="none"/>' +
        // Ambient distant starry sky dots inside dome
        '<g fill="#fbf4e4" opacity="0.72" pointer-events="none">' +
          '<circle cx="74" cy="84" r="1.5"/><circle cx="98" cy="56" r="1.8"/><circle cx="128" cy="42" r="1.3"/>' +
          '<circle cx="196" cy="44" r="1.6"/><circle cx="228" cy="62" r="1.9"/><circle cx="252" cy="94" r="1.4"/>' +
          '<circle cx="56" cy="134" r="1.5"/><circle cx="264" cy="142" r="1.6"/><circle cx="72" cy="184" r="1.3"/>' +
          '<circle cx="248" cy="186" r="1.4"/>' +
        '</g>' +
        // Snowy inner hills at base of dome
        '<path d="M 24 238 Q 95 216 168 232 T 296 234 L 296 294 L 24 294 Z" fill="#cfe2f2" pointer-events="none"/>' +
        '<path d="M 24 246 Q 112 228 188 242 T 296 242 L 296 296 L 24 296 Z" fill="#eef6fc" pointer-events="none"/>' +
        '<path d="M 42 252 Q 156 238 278 252 L 278 296 L 42 296 Z" fill="#fbf4e4" opacity="0.85" pointer-events="none"/>' +
        firTree +
        garlandsSvg +
        '<g class="xc-globe-ornaments">' + ornPieces.join('') + '</g>' +
        topperSvg +
      '</g>';

    // Glass dome rim & curved specular reflection highlights
    var glassOverlay =
      '<g class="xc-globe-glass" pointer-events="none">' +
        '<circle cx="160" cy="156" r="134" fill="none" stroke="#dcebf7" stroke-opacity="0.62" stroke-width="2.6"/>' +
        '<circle cx="160" cy="156" r="131" fill="none" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1.4"/>' +
        '<path d="M 52 126 A 114 114 0 0 1 130 45" fill="none" stroke="#ffffff" stroke-opacity="0.3" stroke-width="7.5" stroke-linecap="round"/>' +
        '<circle cx="47" cy="144" r="3.6" fill="#ffffff" opacity="0.28"/>' +
        '<path d="M 258 198 A 116 116 0 0 1 214 252" fill="none" stroke="#dcebf7" stroke-opacity="0.24" stroke-width="4" stroke-linecap="round"/>' +
      '</g>';

    // Sculpted pedestal base ('brass' | 'berry' | 'pine') + engraved ivory/brass nameplate
    var pedestal =
      '<g class="xc-globe-pedestal">' +
        '<ellipse cx="160" cy="343" rx="116" ry="9.5" fill="#0b1322" opacity="0.34"/>' +
        // Brass collar gasket cradling the glass sphere base
        '<path d="M 70 256 Q 160 272 250 256 L 256 266 Q 160 282 64 266 Z" fill="' + ped.trim + '" stroke="#7a5215" stroke-width="1.3"/>' +
        // Turned sculpted pedestal body
        '<path d="M 64 266 Q 160 280 256 266 C 263 288 269 310 276 330 L 44 330 C 51 310 57 288 64 266 Z" fill="url(#' + baseGradId + ')" stroke="' + ped.dark + '" stroke-width="1.5"/>' +
        // Molded plinth foot
        '<rect x="38" y="328" width="244" height="13" rx="6.5" fill="' + ped.trim + '" stroke="' + ped.dark + '" stroke-width="1.4"/>' +
        '<line x1="50" y1="332" x2="270" y2="332" stroke="#fbf4e4" stroke-width="1.2" opacity="0.45"/>' +
        // Engraved ivory/brass nameplate
        '<rect x="64" y="282" width="192" height="38" rx="9" fill="' + ped.plaqueBg + '" stroke="' + ped.plaqueStroke + '" stroke-width="2.2"/>' +
        '<rect x="68" y="286" width="184" height="30" rx="6.5" fill="none" stroke="#decba6" stroke-width="1"/>' +
        '<circle cx="74" cy="301" r="2.1" fill="' + ped.trim + '"/>' +
        '<circle cx="246" cy="301" r="2.1" fill="' + ped.trim + '"/>' +
        '<text x="160" y="305" text-anchor="middle" font-family="system-ui, -apple-system, Georgia, serif" font-size="' + wishFontSize + '" font-weight="700" fill="' + ped.textFill + '">' +
          escXml(displayWish) +
        '</text>' +
      '</g>';

    return wrapSvg('0 0 320 360', defs + domeInterior + glassOverlay + pedestal, o);
  }

  XC.art = {
    ORNAMENT_LIST: ORNAMENT_LIST,
    TOPPER_LIST: TOPPER_LIST,
    character: character,
    stamp: stamp,
    ornament: ornament,
    topper: topper,
    londonSkyline: londonSkyline,
    waxSeal: waxSeal,
    vinylDisc: vinylDisc,
    renderGlobeSVG: renderGlobeSVG
  };
})();
