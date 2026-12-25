/* ==========================================================================
 * 《小羽的圣诞夜奇遇邮差 · Love Actually 音乐贺卡》
 * Slice 2: Studio Picture-Book BGM & Tactile SFX Engine (js/audio.js)
 *
 * iPadOS Safari Silent-Mode Immunity Architecture:
 *   OfflineAudioContext (32kHz stereo) -> Tail-Wrapped Seamless Loop ->
 *   16-bit PCM RIFF WAV Blob -> Dual <audio playsinline loop> Crossfade Decks
 *   (+ Automatic Web Audio AudioBufferSourceNode fallback for restricted hosts)
 * ========================================================================== */
(function () {
  'use strict';

  var root = typeof window !== 'undefined' ? window : globalThis;
  root.XC = root.XC || {};

  var SAMPLE_RATE = 32000;
  var TAIL_SEC = 1.6;
  var BGM_VOLUME = 0.88;

  var TRACKS = [
    {
      id: 'christmas_all_around',
      title: 'Christmas Is All Around',
      cnTitle: '圣诞无处不在',
      sceneNote: '《真爱至上》开场主题曲',
      bpm: 94,
      bars: 16,
      key: 'F Major'
    },
    {
      id: 'all_i_want',
      title: 'All I Want for Christmas Is You',
      cnTitle: '圣诞星光晚会',
      sceneNote: '《真爱至上》学校音乐会终曲',
      bpm: 142,
      bars: 20,
      key: 'G Major'
    },
    {
      id: 'glasgow_love',
      title: 'Glasgow Love Theme',
      cnTitle: '格拉斯哥爱之曲',
      sceneNote: '《真爱至上》雪夜纸牌告白配乐',
      bpm: 68,
      bars: 16,
      key: 'F Major'
    }
  ];

  // Fallback internal state when XC.state has not been initialized yet by core.js
  var localState = {
    muted: false,
    currentTrack: 'christmas_all_around'
  };

  function getMuted() {
    if (root.XC && root.XC.state && typeof root.XC.state.muted === 'boolean') {
      return root.XC.state.muted;
    }
    return localState.muted;
  }

  function setMuted(val) {
    var m = !!val;
    localState.muted = m;
    if (root.XC && root.XC.state) {
      root.XC.state.muted = m;
    }
    if (root.XC && typeof root.XC.saveState === 'function') {
      try {
        root.XC.saveState();
      } catch (e) {}
    }
  }

  function getCurrentTrackId() {
    if (root.XC && root.XC.state && typeof root.XC.state.currentTrack === 'string') {
      if (findTrack(root.XC.state.currentTrack)) {
        return root.XC.state.currentTrack;
      }
    }
    return localState.currentTrack;
  }

  function setCurrentTrackId(trackId) {
    localState.currentTrack = trackId;
    if (root.XC && root.XC.state) {
      root.XC.state.currentTrack = trackId;
    }
    if (root.XC && typeof root.XC.saveState === 'function') {
      try {
        root.XC.saveState();
      } catch (e) {}
    }
  }

  function findTrack(trackId) {
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id === trackId) return TRACKS[i];
    }
    return null;
  }

  /* ------------------------------------------------------------------------
   * Pitch & Musical Timing Utilities
   * ------------------------------------------------------------------------ */
  var NOTE_OFFSETS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function noteToMidi(note) {
    if (typeof note === 'number') return note;
    var m = /^([A-Ga-g])([#b]?)(-?\d+)$/.exec(String(note).trim());
    if (!m) return 69;
    var semi = NOTE_OFFSETS[m[1].toUpperCase()];
    if (m[2] === '#') semi += 1;
    else if (m[2] === 'b') semi -= 1;
    var oct = parseInt(m[3], 10);
    return (oct + 1) * 12 + semi;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function noteToFreq(note) {
    return midiToFreq(noteToMidi(note));
  }

  function swBeat(b, ratio) {
    var fl = Math.floor(b);
    var fr = b - fl;
    if (Math.abs(fr - 0.5) < 0.02) {
      return fl + (ratio || 0.57);
    }
    return b;
  }

  /* ------------------------------------------------------------------------
   * Stereo 16-bit PCM RIFF WAV Encoder
   * Accepts a Web Audio AudioBuffer or { sampleRate, numberOfChannels, length, getChannelData }
   * Returns an ArrayBuffer containing a valid RIFF/WAVE PCM stream.
   * ------------------------------------------------------------------------ */
  function encodeWAV(audioBuffer) {
    var numChannels = Math.min(2, Math.max(1, audioBuffer.numberOfChannels || 2));
    var sampleRate = audioBuffer.sampleRate || SAMPLE_RATE;
    var numFrames = audioBuffer.length || 0;
    var ch0 = audioBuffer.getChannelData(0);
    var ch1 = numChannels > 1 ? audioBuffer.getChannelData(1) : ch0;

    var bytesPerSample = 2;
    var blockAlign = numChannels * bytesPerSample;
    var byteRate = sampleRate * blockAlign;
    var dataSize = numFrames * blockAlign;
    var arrayBuffer = new ArrayBuffer(44 + dataSize);
    var view = new DataView(arrayBuffer);

    function writeAscii(offset, str) {
      for (var i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }

    writeAscii(0, 'RIFF');
    view.setUint32(4, 36 + dataSize, true);
    writeAscii(8, 'WAVE');
    writeAscii(12, 'fmt ');
    view.setUint32(16, 16, true);           // Subchunk1Size (16 for PCM)
    view.setUint16(20, 1, true);            // AudioFormat (1 = Linear PCM)
    view.setUint16(22, numChannels, true);  // NumChannels
    view.setUint32(24, sampleRate, true);   // SampleRate
    view.setUint32(28, byteRate, true);     // ByteRate
    view.setUint16(32, blockAlign, true);   // BlockAlign
    view.setUint16(34, 16, true);           // BitsPerSample
    writeAscii(36, 'data');
    view.setUint32(40, dataSize, true);

    var ptr = 44;
    for (var i = 0; i < numFrames; i++) {
      var sL = ch0[i];
      if (sL > 1) sL = 1;
      else if (sL < -1) sL = -1;
      view.setInt16(ptr, sL < 0 ? Math.round(sL * 32768) : Math.round(sL * 32767), true);
      ptr += 2;

      if (numChannels > 1) {
        var sR = ch1[i];
        if (sR > 1) sR = 1;
        else if (sR < -1) sR = -1;
        view.setInt16(ptr, sR < 0 ? Math.round(sR * 32768) : Math.round(sR * 32767), true);
        ptr += 2;
      }
    }

    return arrayBuffer;
  }

  function makeSilentWavUrl() {
    try {
      var frames = 64;
      var silentCh = new Float32Array(frames);
      var wavBuf = encodeWAV({
        numberOfChannels: 2,
        sampleRate: SAMPLE_RATE,
        length: frames,
        getChannelData: function () { return silentCh; }
      });
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
        return URL.createObjectURL(new Blob([wavBuf], { type: 'audio/wav' }));
      }
    } catch (e) {}
    return '';
  }

  /* ------------------------------------------------------------------------
   * Tail-Wrapping & Gentle Studio Mastering
   * Wraps [loopSamples .. totalSamples) reverb/release tail onto [0 .. tailSamples)
   * so loop point L-1 -> 0 is mathematically continuous with zero seam click.
   * ------------------------------------------------------------------------ */
  function wrapLoopBuffer(ctxForBuffer, rawBuffer, loopSamples) {
    var sr = rawBuffer.sampleRate;
    var totalSamples = rawBuffer.length;
    var tailSamples = Math.max(0, Math.min(loopSamples, totalSamples - loopSamples));

    var rawL = rawBuffer.getChannelData(0);
    var rawR = rawBuffer.numberOfChannels > 1 ? rawBuffer.getChannelData(1) : rawL;

    var outL = new Float32Array(loopSamples);
    var outR = new Float32Array(loopSamples);

    for (var i = 0; i < loopSamples; i++) {
      outL[i] = rawL[i];
      outR[i] = rawR[i];
    }

    // Wrap the post-loop reverb & release tail onto the start of the loop
    for (var t = 0; t < tailSamples; t++) {
      var fade = 1;
      var fadeZone = Math.floor(tailSamples * 0.25);
      if (fadeZone > 0 && t >= tailSamples - fadeZone) {
        var u = (tailSamples - t) / fadeZone;
        fade = 0.5 - 0.5 * Math.cos(Math.PI * u);
      }
      outL[t] += rawL[loopSamples + t] * fade;
      outR[t] += rawR[loopSamples + t] * fade;
    }

    // Micro 3ms cross-blend at seam boundary just in case of sub-sample DC drift
    var seam = Math.min(96, Math.floor(loopSamples * 0.01));
    if (seam > 1) {
      var diffL = outL[0] - outL[loopSamples - 1];
      var diffR = outR[0] - outR[loopSamples - 1];
      for (var k = 0; k < seam; k++) {
        var w = (k + 1) / seam;
        outL[loopSamples - seam + k] += diffL * (w * 0.5);
        outR[loopSamples - seam + k] += diffR * (w * 0.5);
        outL[k] -= diffL * ((1 - (k / seam)) * 0.5);
        outR[k] -= diffR * ((1 - (k / seam)) * 0.5);
      }
    }

    // Find peak & apply gentle warm mastering curve (target peak ~0.82)
    var peak = 0.001;
    for (var j = 0; j < loopSamples; j++) {
      var aL = Math.abs(outL[j]);
      var aR = Math.abs(outR[j]);
      if (aL > peak) peak = aL;
      if (aR > peak) peak = aR;
    }

    var gain = peak > 0.84 ? (0.82 / peak) : Math.min(1.35, 0.78 / peak);
    for (var n = 0; n < loopSamples; n++) {
      var vL = outL[n] * gain;
      var vR = outR[n] * gain;
      // Soft knee saturation above 0.75 for warm tape polish
      if (Math.abs(vL) > 0.75) vL = Math.tanh(vL * 1.04) * 0.92;
      if (Math.abs(vR) > 0.75) vR = Math.tanh(vR * 1.04) * 0.92;
      outL[n] = vL;
      outR[n] = vR;
    }

    var finalBuf = null;
    if (ctxForBuffer && typeof ctxForBuffer.createBuffer === 'function') {
      try {
        finalBuf = ctxForBuffer.createBuffer(2, loopSamples, sr);
        finalBuf.getChannelData(0).set(outL);
        finalBuf.getChannelData(1).set(outR);
      } catch (e) {}
    }

    if (!finalBuf) {
      finalBuf = {
        numberOfChannels: 2,
        sampleRate: sr,
        length: loopSamples,
        duration: loopSamples / sr,
        getChannelData: function (ch) { return ch === 0 ? outL : outR; }
      };
    }

    return finalBuf;
  }

  /* ------------------------------------------------------------------------
   * Studio Instrument Rig inside OfflineAudioContext
   * - 1.3s Stereo Hall Convolution Reverb (~22% wet mix)
   * - Felt Piano (1.0 sin + 0.34 2nd + 0.11 3rd + soft hammer + 1900->750Hz LP + stereo pitch pan)
   * - Celesta / Music Box (pure sine + 3x bell overtone @ 0.14 gain, 0.09s decay)
   * - Warm String Section (-7/+7 cents dual detuned bowed oscs through 950Hz LP, 0.35s swell)
   * - Plucked Upright Bass (triangle + sub-sine through 380Hz LP)
   * - Sleigh Bells (5800Hz highpass/bandpass metallic shimmer w/ 3 micro-taps: 0ms, 22ms, 45ms)
   * - Brushed Percussion (silky brushed snare sweep & soft warm acoustic pulse)
   * ------------------------------------------------------------------------ */
  function createPannerNode(ctx, panValue) {
    if (typeof ctx.createStereoPanner === 'function') {
      var sp = ctx.createStereoPanner();
      sp.pan.value = Math.max(-1, Math.min(1, panValue));
      return { input: sp, output: sp };
    }
    // Equal-power stereo fallback for older WebKit implementations
    var splitter = ctx.createGain();
    var merger = ctx.createChannelMerger(2);
    var leftG = ctx.createGain();
    var rightG = ctx.createGain();
    var angle = (Math.max(-1, Math.min(1, panValue)) + 1) * (Math.PI / 4);
    leftG.gain.value = Math.cos(angle);
    rightG.gain.value = Math.sin(angle);
    splitter.connect(leftG);
    splitter.connect(rightG);
    leftG.connect(merger, 0, 0);
    rightG.connect(merger, 0, 1);
    return { input: splitter, output: merger };
  }

  function buildHallImpulseBuffer(ctx, durationSec) {
    var sr = ctx.sampleRate;
    var len = Math.floor(sr * durationSec);
    var ir = ctx.createBuffer(2, len, sr);
    var L = ir.getChannelData(0);
    var R = ir.getChannelData(1);

    // Deterministic PRNG so offline renders are reproducible and crisp
    var seed = 20261225;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed / 2147483648) - 1;
    }

    var preDelaySamples = Math.floor(sr * 0.014);
    var lpL = 0;
    var lpR = 0;

    // Warm early wooden studio reflections
    var earlyTaps = [
      { ms: 17, gL: 0.42, gR: 0.28 },
      { ms: 28, gL: 0.24, gR: 0.39 },
      { ms: 43, gL: 0.31, gR: 0.22 },
      { ms: 61, gL: 0.19, gR: 0.27 }
    ];
    for (var e = 0; e < earlyTaps.length; e++) {
      var idx = Math.floor(sr * (earlyTaps[e].ms / 1000));
      if (idx < len) {
        L[idx] += earlyTaps[e].gL * 0.35;
        R[idx] += earlyTaps[e].gR * 0.35;
      }
    }

    for (var i = preDelaySamples; i < len; i++) {
      var t = (i - preDelaySamples) / (len - preDelaySamples);
      var attack = Math.min(1, (i - preDelaySamples) / (sr * 0.008));
      var env = attack * Math.pow(1 - t, 2.2) * Math.exp(-3.1 * t);

      // Progressive high-frequency air absorption (4600Hz -> 1300Hz)
      var cutoff = 4600 - 3300 * t;
      var alpha = Math.min(0.85, (2 * Math.PI * cutoff) / (sr + 2 * Math.PI * cutoff));
      lpL = lpL + alpha * (rand() - lpL);
      lpR = lpR + alpha * (rand() - lpR);

      L[i] += lpL * env * 0.52;
      R[i] += lpR * env * 0.52;
    }

    return ir;
  }

  function createStudioRig(ctx) {
    var sr = ctx.sampleRate;

    // Master Dry + 1.3s Hall Convolution Reverb (~22% wet ratio: 0.245 / (0.86 + 0.245) = 22.2%)
    var dryBus = ctx.createGain();
    dryBus.gain.value = 0.86;
    dryBus.connect(ctx.destination);

    var convolver = ctx.createConvolver();
    convolver.buffer = buildHallImpulseBuffer(ctx, 1.3);

    var wetBus = ctx.createGain();
    wetBus.gain.value = 0.245;
    convolver.connect(wetBus);
    wetBus.connect(ctx.destination);

    function connectToMix(node, dryLevel, wetLevel) {
      if (dryLevel > 0) {
        var dg = ctx.createGain();
        dg.gain.value = dryLevel;
        node.connect(dg);
        dg.connect(dryBus);
      }
      if (wetLevel > 0) {
        var wg = ctx.createGain();
        wg.gain.value = wetLevel;
        node.connect(wg);
        wg.connect(convolver);
      }
    }

    // 1. Felt Piano PeriodicWave (1.0 fundamental + 0.34 2nd + 0.11 3rd + subtle 4th warmth)
    var pianoReal = new Float32Array([0, 0, 0, 0, 0]);
    var pianoImag = new Float32Array([0, 1.0, 0.34, 0.11, 0.025]);
    var pianoWave = ctx.createPeriodicWave(pianoReal, pianoImag);

    // Pre-baked 24ms soft felt-hammer thump buffer
    var hammerLen = Math.floor(sr * 0.024);
    var hammerBuf = ctx.createBuffer(1, hammerLen, sr);
    var hData = hammerBuf.getChannelData(0);
    var hSeed = 918273;
    var hLp = 0;
    for (var hi = 0; hi < hammerLen; hi++) {
      hSeed = (hSeed * 1664525 + 1013904223) >>> 0;
      var wn = (hSeed / 2147483648) - 1;
      hLp += 0.28 * (wn - hLp);
      var ht = hi / hammerLen;
      var hEnv = Math.sin(Math.PI * Math.min(1, ht * 4)) * Math.exp(-5.5 * ht);
      hData[hi] = (hLp * 0.7 + Math.sin(2 * Math.PI * 240 * (hi / sr)) * 0.3) * hEnv;
    }

    // 5 stereo pitch-spread lanes for Felt Piano (-0.36 bass left to +0.36 treble right)
    var pianoPans = [-0.36, -0.18, 0.0, 0.18, 0.36];
    var pianoLanes = [];
    for (var pl = 0; pl < pianoPans.length; pl++) {
      var pNode = createPannerNode(ctx, pianoPans[pl]);
      connectToMix(pNode.output, 1.0, 0.95);
      pianoLanes.push(pNode.input);
    }

    // 2. Celesta / Music Box Bus
    var celestaPan = createPannerNode(ctx, 0.16);
    connectToMix(celestaPan.output, 0.92, 1.32);

    // 3. Warm String Section (Dual L/R buses w/ smooth 950Hz lowpass + 230Hz warm wooden body)
    var stringWaveReal = new Float32Array(10);
    var stringWaveImag = new Float32Array(10);
    // Bowed sawtooth/triangle hybrid spectrum for lush studio strings without harsh buzz
    for (var sh = 1; sh < 10; sh++) {
      var sawPart = 1 / sh;
      var triPart = (sh % 2 === 1) ? ((((sh - 1) / 2) % 2 === 0 ? 1 : -1) / (sh * sh)) : 0;
      stringWaveImag[sh] = sawPart * 0.62 + triPart * 0.38;
    }
    var stringWave = ctx.createPeriodicWave(stringWaveReal, stringWaveImag);

    function makeStringSideBus(pan) {
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 950;
      lp.Q.value = 0.65;

      var body = ctx.createBiquadFilter();
      body.type = 'peaking';
      body.frequency.value = 240;
      body.Q.value = 0.9;
      body.gain.value = 2.4;

      var panN = createPannerNode(ctx, pan);
      lp.connect(body);
      body.connect(panN.input);
      connectToMix(panN.output, 0.85, 1.42);
      return lp;
    }
    var stringBusL = makeStringSideBus(-0.26);
    var stringBusR = makeStringSideBus(0.26);

    // 4. Warm French Horn / Brass Bus (for joyful chorus climax counter-lines)
    var hornLp = ctx.createBiquadFilter();
    hornLp.type = 'lowpass';
    hornLp.frequency.value = 1150;
    hornLp.Q.value = 1.1;
    var hornPan = createPannerNode(ctx, -0.14);
    hornLp.connect(hornPan.input);
    connectToMix(hornPan.output, 0.88, 1.25);

    // 5. Plucked Upright Bass Bus (380Hz warm lowpass)
    var bassLp = ctx.createBiquadFilter();
    bassLp.type = 'lowpass';
    bassLp.frequency.value = 380;
    bassLp.Q.value = 0.78;
    var bassPan = createPannerNode(ctx, -0.05);
    bassLp.connect(bassPan.input);
    connectToMix(bassPan.output, 0.98, 0.25);

    // 6. Pre-rendered Sleigh Bells Buffer (5800Hz highpass/bandpass metallic shimmer + 3 micro-taps: 0ms, 22ms, 45ms)
    var sleighLen = Math.floor(sr * 0.21);
    var sleighBuf = ctx.createBuffer(2, sleighLen, sr);
    (function buildSleighBuffer() {
      var sL = sleighBuf.getChannelData(0);
      var sR = sleighBuf.getChannelData(1);
      var taps = [
        { start: 0.000, gain: 1.00 },
        { start: 0.022, gain: 0.64 },
        { start: 0.045, gain: 0.38 }
      ];
      // High brass jingle partials + airy 5800Hz+ metallic noise
      var bellFreqs = [4210, 5860, 6740, 7920, 9380];
      var sSeed = 445566;
      var prevL = 0, prevR = 0, prev2L = 0, prev2R = 0;

      for (var i = 0; i < sleighLen; i++) {
        var t = i / sr;
        sSeed = (sSeed * 1664525 + 1013904223) >>> 0;
        var n1 = (sSeed / 2147483648) - 1;
        sSeed = (sSeed * 1664525 + 1013904223) >>> 0;
        var n2 = (sSeed / 2147483648) - 1;

        // 2nd-order highpass difference (>5800Hz metallic air)
        var hpL = n1 - 1.35 * prevL + 0.52 * prev2L;
        var hpR = n2 - 1.35 * prevR + 0.52 * prev2R;
        prev2L = prevL; prevL = n1;
        prev2R = prevR; prevR = n2;

        var env = 0;
        for (var k = 0; k < taps.length; k++) {
          var dt = t - taps[k].start;
          if (dt >= 0) {
            var a = Math.min(1, dt / 0.0025);
            env += taps[k].gain * a * Math.exp(-dt / 0.036);
          }
        }

        var ring = 0;
        for (var bf = 0; bf < bellFreqs.length; bf++) {
          ring += Math.sin(2 * Math.PI * bellFreqs[bf] * t + bf * 0.7) * (0.22 / (1 + bf * 0.25));
        }

        sL[i] = (hpL * 0.34 + ring * 0.58) * env;
        sR[i] = (hpR * 0.34 + ring * 0.54) * env;
      }
    })();

    var sleighFilter = ctx.createBiquadFilter();
    sleighFilter.type = 'highpass';
    sleighFilter.frequency.value = 5800;
    sleighFilter.Q.value = 0.85;
    var sleighPan = createPannerNode(ctx, 0.22);
    sleighFilter.connect(sleighPan.input);
    connectToMix(sleighPan.output, 0.9, 0.85);

    // 7. Brushed Snare & Soft Acoustic Pulse Buffers
    var brushLen = Math.floor(sr * 0.19);
    var brushBuf = ctx.createBuffer(1, brushLen, sr);
    (function buildBrushBuffer() {
      var bD = brushBuf.getChannelData(0);
      var bSeed = 771234;
      var bp = 0;
      for (var i = 0; i < brushLen; i++) {
        var t = i / sr;
        bSeed = (bSeed * 1664525 + 1013904223) >>> 0;
        var wn = (bSeed / 2147483648) - 1;
        bp += 0.36 * (wn - bp);
        var hp = wn - bp;
        var attack = Math.min(1, t / 0.022);
        var env = attack * Math.exp(-t / 0.058);
        bD[i] = (hp * 0.65 + bp * 0.35) * env;
      }
    })();

    var brushFilter = ctx.createBiquadFilter();
    brushFilter.type = 'bandpass';
    brushFilter.frequency.value = 2100;
    brushFilter.Q.value = 0.72;
    var brushPan = createPannerNode(ctx, -0.12);
    brushFilter.connect(brushPan.input);
    connectToMix(brushPan.output, 0.9, 0.55);

    var percBus = ctx.createGain();
    percBus.gain.value = 1.0;
    connectToMix(percBus, 0.95, 0.22);

    // --- Instrument Play Methods ---

    function playFeltPiano(note, startSec, durSec, vel, withHammer) {
      if (startSec < 0) return;
      var midi = noteToMidi(note);
      var freq = midiToFreq(midi);
      var v = (vel == null ? 0.42 : vel) * 0.32;
      var laneIdx = Math.max(0, Math.min(4, Math.floor((midi - 43) / 9)));

      var osc = ctx.createOscillator();
      osc.setPeriodicWave(pianoWave);
      osc.frequency.setValueAtTime(freq, startSec);

      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      var topCutoff = Math.min(3400, 1900 + Math.max(0, (midi - 60) * 28));
      var endCutoff = Math.max(620, 750 + Math.max(-100, (midi - 60) * 10));
      lp.frequency.setValueAtTime(topCutoff, startSec);
      lp.frequency.exponentialRampToValueAtTime(endCutoff, startSec + Math.min(0.45, Math.max(0.14, durSec * 0.65)));
      lp.Q.value = 0.6;

      var g = ctx.createGain();
      var attackEnd = startSec + 0.007;
      var sustainLevel = v * 0.52;
      var decayTime = Math.min(startSec + durSec, startSec + 0.28);
      var releaseEnd = startSec + durSec + 0.16;

      g.gain.setValueAtTime(0.0001, startSec);
      g.gain.linearRampToValueAtTime(v, attackEnd);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, sustainLevel), decayTime);
      g.gain.setValueAtTime(Math.max(0.0002, sustainLevel * 0.85), startSec + durSec);
      g.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

      osc.connect(lp);

      if (withHammer !== false && v > 0.065) {
        var hSrc = ctx.createBufferSource();
        hSrc.buffer = hammerBuf;
        hSrc.playbackRate.value = 0.85 + Math.max(0, (midi - 48) * 0.012);
        var hG = ctx.createGain();
        hG.gain.value = v * 0.26;
        hSrc.connect(hG);
        hG.connect(lp);
        hSrc.start(startSec);
      }

      lp.connect(g);
      g.connect(pianoLanes[laneIdx]);

      osc.start(startSec);
      osc.stop(releaseEnd + 0.02);
    }

    function playPianoChord(notes, startSec, durSec, vel, rollSec) {
      var roll = rollSec == null ? 0.014 : rollSec;
      for (var i = 0; i < notes.length; i++) {
        playFeltPiano(
          notes[i],
          startSec + i * roll,
          Math.max(0.12, durSec - i * roll * 0.5),
          vel * (i === notes.length - 1 ? 1.04 : 0.92),
          i === 0
        );
      }
    }

    function playCelesta(note, startSec, durSec, vel) {
      if (startSec < 0) return;
      var freq = noteToFreq(note);
      var v = (vel == null ? 0.35 : vel) * 0.22;
      var endSec = startSec + Math.max(0.38, Math.min(1.25, durSec + 0.28));

      // Fundamental pure sine
      var osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startSec);

      var g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.0001, startSec);
      g1.gain.linearRampToValueAtTime(v, startSec + 0.004);
      g1.gain.exponentialRampToValueAtTime(0.0001, endSec);

      osc1.connect(g1);
      g1.connect(celestaPan.input);
      osc1.start(startSec);
      osc1.stop(endSec + 0.02);

      // Soft bell overtone (3x frequency at 0.14 relative gain, fast 0.09s decay)
      var overFreq = freq * 3;
      if (overFreq < sr * 0.47) {
        var osc2 = ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(overFreq, startSec);

        var g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.0001, startSec);
        g2.gain.linearRampToValueAtTime(v * 0.14, startSec + 0.002);
        g2.gain.exponentialRampToValueAtTime(0.0001, startSec + 0.092);

        osc2.connect(g2);
        g2.connect(celestaPan.input);
        osc2.start(startSec);
        osc2.stop(startSec + 0.11);
      }
    }

    function playStrings(notes, startSec, durSec, vel, attackSec) {
      var list = Array.isArray(notes) ? notes : [notes];
      var att = attackSec == null ? 0.35 : attackSec;
      var rel = 0.45;
      var perVoiceVel = ((vel == null ? 0.32 : vel) * 0.155) / Math.sqrt(Math.max(1, list.length));

      for (var i = 0; i < list.length; i++) {
        var freq = noteToFreq(list[i]);

        // Left detuned oscillator (-7 cents)
        var oscL = ctx.createOscillator();
        oscL.setPeriodicWave(stringWave);
        oscL.frequency.setValueAtTime(freq, startSec);
        oscL.detune.setValueAtTime(-7, startSec);

        // Right detuned oscillator (+7 cents)
        var oscR = ctx.createOscillator();
        oscR.setPeriodicWave(stringWave);
        oscR.frequency.setValueAtTime(freq, startSec);
        oscR.detune.setValueAtTime(7, startSec);

        var gL = ctx.createGain();
        var gR = ctx.createGain();
        var peakT = startSec + Math.min(att, durSec * 0.6);
        var relStart = startSec + durSec;
        var stopT = relStart + rel;

        gL.gain.setValueAtTime(0.0001, startSec);
        gL.gain.linearRampToValueAtTime(perVoiceVel, peakT);
        gL.gain.setValueAtTime(perVoiceVel * 0.92, relStart);
        gL.gain.exponentialRampToValueAtTime(0.0001, stopT);

        gR.gain.setValueAtTime(0.0001, startSec);
        gR.gain.linearRampToValueAtTime(perVoiceVel, peakT + 0.018);
        gR.gain.setValueAtTime(perVoiceVel * 0.92, relStart);
        gR.gain.exponentialRampToValueAtTime(0.0001, stopT);

        oscL.connect(gL);
        gL.connect(stringBusL);
        oscR.connect(gR);
        gR.connect(stringBusR);

        oscL.start(startSec);
        oscR.start(startSec);
        oscL.stop(stopT + 0.02);
        oscR.stop(stopT + 0.02);
      }
    }

    function playWarmHorn(note, startSec, durSec, vel) {
      var freq = noteToFreq(note);
      var v = (vel == null ? 0.3 : vel) * 0.16;
      var osc = ctx.createOscillator();
      osc.setPeriodicWave(stringWave);
      osc.frequency.setValueAtTime(freq * 0.985, startSec);
      osc.frequency.exponentialRampToValueAtTime(freq, startSec + 0.045);

      var g = ctx.createGain();
      var stopT = startSec + durSec + 0.18;
      g.gain.setValueAtTime(0.0001, startSec);
      g.gain.linearRampToValueAtTime(v, startSec + 0.06);
      g.gain.setValueAtTime(v * 0.85, startSec + durSec);
      g.gain.exponentialRampToValueAtTime(0.0001, stopT);

      osc.connect(g);
      g.connect(hornLp);
      osc.start(startSec);
      osc.stop(stopT + 0.02);
    }

    function playUprightBass(note, startSec, durSec, vel) {
      if (startSec < 0) return;
      var freq = noteToFreq(note);
      var v = (vel == null ? 0.48 : vel) * 0.34;
      var stopT = startSec + durSec + 0.12;

      var tri = ctx.createOscillator();
      tri.type = 'triangle';
      tri.frequency.setValueAtTime(freq, startSec);

      var sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq, startSec);

      var gTri = ctx.createGain();
      gTri.gain.setValueAtTime(0.0001, startSec);
      gTri.gain.linearRampToValueAtTime(v * 0.72, startSec + 0.01);
      gTri.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * 0.24), startSec + Math.min(0.24, durSec * 0.7));
      gTri.gain.exponentialRampToValueAtTime(0.0001, stopT);

      var gSub = ctx.createGain();
      gSub.gain.setValueAtTime(0.0001, startSec);
      gSub.gain.linearRampToValueAtTime(v * 0.62, startSec + 0.012);
      gSub.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * 0.28), startSec + Math.min(0.3, durSec * 0.75));
      gSub.gain.exponentialRampToValueAtTime(0.0001, stopT);

      tri.connect(gTri);
      sub.connect(gSub);
      gTri.connect(bassLp);
      gSub.connect(bassLp);

      tri.start(startSec);
      sub.start(startSec);
      tri.stop(stopT + 0.02);
      sub.stop(stopT + 0.02);
    }

    function playSleighBell(startSec, vel, rate) {
      if (startSec < 0) return;
      var src = ctx.createBufferSource();
      src.buffer = sleighBuf;
      src.playbackRate.value = rate || 1.0;

      var g = ctx.createGain();
      g.gain.value = (vel == null ? 0.35 : vel) * 0.42;

      src.connect(g);
      g.connect(sleighFilter);
      src.start(startSec);
    }

    function playBrushedSnare(startSec, vel, rate) {
      if (startSec < 0) return;
      var src = ctx.createBufferSource();
      src.buffer = brushBuf;
      src.playbackRate.value = rate || 1.0;

      var g = ctx.createGain();
      g.gain.value = (vel == null ? 0.32 : vel) * 0.36;

      src.connect(g);
      g.connect(brushFilter);
      src.start(startSec);
    }

    function playSoftKick(startSec, vel) {
      if (startSec < 0) return;
      var v = (vel == null ? 0.35 : vel) * 0.26;
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(102, startSec);
      osc.frequency.exponentialRampToValueAtTime(46, startSec + 0.085);

      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, startSec);
      g.gain.linearRampToValueAtTime(v, startSec + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, startSec + 0.13);

      osc.connect(g);
      g.connect(percBus);
      osc.start(startSec);
      osc.stop(startSec + 0.15);
    }

    return {
      playFeltPiano: playFeltPiano,
      playPianoChord: playPianoChord,
      playCelesta: playCelesta,
      playStrings: playStrings,
      playWarmHorn: playWarmHorn,
      playUprightBass: playUprightBass,
      playSleighBell: playSleighBell,
      playBrushedSnare: playBrushedSnare,
      playSoftKick: playSoftKick
    };
  }

  /* ------------------------------------------------------------------------
   * Track 1: 'christmas_all_around' — "Christmas Is All Around"
   * Billy Mack's opening theme in Love Actually (F Major, 94 BPM, 16 bars ~40.85s)
   * ------------------------------------------------------------------------ */
  function scoreChristmasAllAround(rig, beatSec) {
    function bt(b) { return b * beatSec; }
    function lead(note, startBeat, durBeats, vel, sparkleOct) {
      var t = bt(startBeat);
      var d = durBeats * beatSec;
      rig.playFeltPiano(note, t, d, vel, true);
      rig.playCelesta(note, t, d, vel * 0.76);
      if (sparkleOct) {
        rig.playCelesta(noteToMidi(note) + 12, t + 0.006, d * 0.85, vel * 0.34);
      }
    }

    // Verse Bars 1-8: F | Gm7 | Bb | C | F | Gm7 | Bb | C
    var verseChords = [
      { bar: 0, bass: ['F2', 'F2', 'C3', 'F2'], comp: ['F3', 'A3', 'C4'] },
      { bar: 1, bass: ['G2', 'G2', 'D3', 'F2'], comp: ['G3', 'Bb3', 'D4', 'F4'] },
      { bar: 2, bass: ['Bb2', 'Bb2', 'F2', 'Bb2'], comp: ['F3', 'Bb3', 'D4'] },
      { bar: 3, bass: ['C2', 'C2', 'G2', 'C3'], comp: ['G3', 'Bb3', 'C4', 'F4'], comp2: ['G3', 'Bb3', 'C4', 'E4'] },
      { bar: 4, bass: ['F2', 'F2', 'C3', 'F2'], comp: ['F3', 'A3', 'C4'] },
      { bar: 5, bass: ['G2', 'G2', 'D3', 'F2'], comp: ['G3', 'Bb3', 'D4', 'F4'] },
      { bar: 6, bass: ['Bb2', 'Bb2', 'F2', 'Bb2'], comp: ['F3', 'Bb3', 'D4'] },
      { bar: 7, bass: ['C2', 'G2', 'A2', 'C3'], comp: ['G3', 'Bb3', 'C4', 'F4'], comp2: ['G3', 'Bb3', 'C4', 'E4'] }
    ];

    for (var vb = 0; vb < verseChords.length; vb++) {
      var vc = verseChords[vb];
      var b0 = vc.bar * 4;

      // Upright bass soul-pop groove
      rig.playUprightBass(vc.bass[0], bt(b0 + 0.0), beatSec * 1.4, 0.50);
      rig.playUprightBass(vc.bass[1], bt(b0 + 1.5), beatSec * 0.48, 0.38);
      rig.playUprightBass(vc.bass[2], bt(b0 + 2.0), beatSec * 0.95, 0.44);
      rig.playUprightBass(vc.bass[3], bt(b0 + 3.0), beatSec * 0.95, 0.42);

      // Rhythmic felt-piano comping (resolving Csus4 -> C7 in bars 4 & 8)
      var secondHalf = vc.comp2 || vc.comp;
      rig.playPianoChord(vc.comp, bt(b0 + 0.0), beatSec * 1.35, 0.27);
      rig.playPianoChord(vc.comp, bt(b0 + 1.5), beatSec * 0.85, 0.22);
      rig.playPianoChord(secondHalf, bt(b0 + 2.5), beatSec * 0.5, 0.23);
      rig.playPianoChord(secondHalf, bt(b0 + 3.0), beatSec * 0.9, 0.26);

      // Festive sleigh bells & light brushed groove building from Bar 5
      if (vc.bar < 4) {
        rig.playSleighBell(bt(b0 + 0.0), 0.26, 1.0);
        rig.playSleighBell(bt(b0 + 2.0), 0.24, 0.98);
        rig.playBrushedSnare(bt(b0 + 1.0), 0.22, 1.0);
        rig.playBrushedSnare(bt(b0 + 3.0), 0.24, 1.02);
      } else {
        for (var q = 0; q < 4; q++) {
          rig.playSleighBell(bt(b0 + q), q % 2 === 1 ? 0.34 : 0.25, q % 2 === 1 ? 1.02 : 0.98);
        }
        rig.playSoftKick(bt(b0 + 0.0), 0.30);
        rig.playSoftKick(bt(b0 + 2.0), 0.26);
        rig.playBrushedSnare(bt(b0 + 1.0), 0.30, 1.0);
        rig.playBrushedSnare(bt(b0 + 3.0), 0.32, 1.03);
      }
    }

    // Subtle warm strings entering in second half of verse (Bars 5-8)
    rig.playStrings(['F3', 'A3', 'C4'], bt(16), beatSec * 4, 0.22, 0.45);
    rig.playStrings(['G3', 'Bb3', 'D4'], bt(20), beatSec * 4, 0.23, 0.45);
    rig.playStrings(['F3', 'Bb3', 'D4'], bt(24), beatSec * 4, 0.25, 0.45);
    rig.playStrings(['G3', 'Bb3', 'C4', 'E4'], bt(28), beatSec * 4, 0.27, 0.45);

    // Verse Vocal Melody:
    // 1) "I feel it in my fingers" (C4 F4 G4 | A4 A4 A4 G4 Bb4)
    // 2) "I feel it in my toes" (D4 G4 A4 | Bb4 A4 G4 A4 F4)
    // 3) "Christmas is all around me" (C4 F4 G4 | A4 A4 A4 G4 Bb4)
    // 4) "And so the feeling grows" (G4 Bb4 A4 G4 F4 G4 | F4)
    var verseMelody = [
      ['C4', 0.5, 0.48, 0.48], ['F4', 1.0, 0.48, 0.52], ['G4', 1.5, 0.48, 0.54],
      ['A4', 2.0, 0.48, 0.60], ['A4', 2.5, 0.48, 0.56], ['A4', 3.0, 0.48, 0.58], ['G4', 3.5, 0.48, 0.54],
      ['Bb4', 4.0, 1.85, 0.64, true],

      ['D4', 6.5, 0.48, 0.48], ['G4', 7.0, 0.48, 0.53], ['A4', 7.5, 0.48, 0.56],
      ['Bb4', 8.0, 0.95, 0.62, true], ['A4', 9.0, 0.48, 0.56], ['G4', 9.5, 0.48, 0.54], ['A4', 10.0, 0.48, 0.57],
      ['F4', 10.5, 2.8, 0.60],

      // Tasty Billy Mack piano fill in bar 4 beat 14..15.5
      ['E4', 14.0, 0.48, 0.34], ['G4', 14.5, 0.48, 0.36], ['C5', 15.0, 0.85, 0.38],

      ['C4', 16.5, 0.48, 0.50], ['F4', 17.0, 0.48, 0.54], ['G4', 17.5, 0.48, 0.56],
      ['A4', 18.0, 0.48, 0.62], ['A4', 18.5, 0.48, 0.58], ['A4', 19.0, 0.48, 0.60], ['G4', 19.5, 0.48, 0.55],
      ['Bb4', 20.0, 2.0, 0.65, true],

      ['G4', 23.0, 0.48, 0.54], ['Bb4', 23.5, 0.48, 0.60],
      ['A4', 24.0, 0.95, 0.62, true], ['G4', 25.0, 0.48, 0.56], ['F4', 25.5, 0.48, 0.55], ['G4', 26.0, 1.8, 0.58],
      ['F4', 28.0, 2.2, 0.62, true],

      // Pickup flourish into Chorus
      ['F4', 30.5, 0.48, 0.42], ['A4', 31.0, 0.48, 0.46], ['C5', 31.5, 0.48, 0.52]
    ];

    for (var vm = 0; vm < verseMelody.length; vm++) {
      var n = verseMelody[vm];
      lead(n[0], n[1], n[2], n[3], n[4]);
    }

    // Chorus Bars 9-16 (beats 32..64): Bb | Gm7 | Eb | C | Bb | Gm7 | C7 | F
    var chorusChords = [
      { bar: 8,  walk: ['Bb2', 'D3', 'F3', 'A2'],  comp: ['F3', 'Bb3', 'D4'],       str: ['Bb3', 'D4', 'F4'] },
      { bar: 9,  walk: ['G2', 'Bb2', 'D3', 'F2'],  comp: ['G3', 'Bb3', 'D4', 'F4'], str: ['G3', 'Bb3', 'D4'] },
      { bar: 10, walk: ['Eb2', 'G2', 'Bb2', 'D3'], comp: ['G3', 'Bb3', 'Eb4'],      str: ['Eb3', 'G3', 'Bb3'] },
      { bar: 11, walk: ['C2', 'E2', 'G2', 'A2'],   comp: ['G3', 'Bb3', 'C4', 'E4'], str: ['E3', 'G3', 'C4'] },
      { bar: 12, walk: ['Bb2', 'D3', 'F3', 'A2'],  comp: ['F3', 'Bb3', 'D4'],       str: ['Bb3', 'D4', 'F4'] },
      { bar: 13, walk: ['G2', 'Bb2', 'D3', 'F2'],  comp: ['G3', 'Bb3', 'D4', 'F4'], str: ['G3', 'Bb3', 'D4'] },
      { bar: 14, walk: ['C2', 'E2', 'G2', 'C3'],   comp: ['G3', 'Bb3', 'C4', 'E4'], str: ['E3', 'Bb3', 'C4'] },
      { bar: 15, walk: ['F2', 'A2', 'Bb2', 'C3'],  comp: ['F3', 'A3', 'C4'],        str: ['F3', 'A3', 'C4'] }
    ];

    for (var cb = 0; cb < chorusChords.length; cb++) {
      var cc = chorusChords[cb];
      var c0 = cc.bar * 4;

      // Walking upright bass (4 quarter notes per bar)
      for (var wb = 0; wb < 4; wb++) {
        rig.playUprightBass(cc.walk[wb], bt(c0 + wb), beatSec * 0.94, wb === 0 ? 0.54 : 0.45);
      }

      // Buoyant rhythmic piano chords
      rig.playPianoChord(cc.comp, bt(c0 + 0.0), beatSec * 0.95, 0.30);
      rig.playPianoChord(cc.comp, bt(c0 + 1.0), beatSec * 0.90, 0.25);
      rig.playPianoChord(cc.comp, bt(c0 + 2.0), beatSec * 0.95, 0.29);
      rig.playPianoChord(cc.comp, bt(c0 + 3.0), beatSec * 0.90, 0.25);

      // Warm blooming chorus strings
      rig.playStrings(cc.str, bt(c0), beatSec * 3.85, 0.34, 0.35);

      // Joyful sleigh bells + soft kick & brushed snare
      for (var sq = 0; sq < 4; sq++) {
        rig.playSleighBell(bt(c0 + sq), sq % 2 === 1 ? 0.42 : 0.32, sq % 2 === 1 ? 1.02 : 0.99);
      }
      rig.playSleighBell(bt(c0 + 3.5), 0.24, 1.05);
      rig.playSoftKick(bt(c0 + 0.0), 0.36);
      rig.playSoftKick(bt(c0 + 2.0), 0.32);
      rig.playBrushedSnare(bt(c0 + 1.0), 0.36, 1.0);
      rig.playBrushedSnare(bt(c0 + 3.0), 0.38, 1.03);
    }

    // Chorus Melody:
    // "You know I love Christmas, I always will" (D5 D5 C5 D5 Bb4 | Bb4 Bb4 A4 Bb4 G4)
    // "My mind's made up by the way that I feel" (Bb4 Bb4 C5 Bb4 G4 | G4 A4 Bb4 C5)
    // "There's no beginning, there'll be no end, 'cause on Christmas you can depend"
    //   (D5 D5 C5 D5 Bb4 | Bb4 A4 Bb4 G4 | G4 A4 C5 D5 C5 A4 | F4)
    var chorusMelody = [
      ['D5', 32.0, 0.95, 0.66, true], ['D5', 33.0, 0.48, 0.60], ['C5', 33.5, 0.48, 0.58],
      ['D5', 34.0, 0.95, 0.65, true], ['Bb4', 35.0, 0.95, 0.58],

      ['Bb4', 36.5, 0.48, 0.58], ['Bb4', 37.0, 0.48, 0.60], ['A4', 37.5, 0.48, 0.56],
      ['Bb4', 38.0, 0.48, 0.60], ['G4', 38.5, 1.45, 0.62],

      ['Bb4', 40.5, 0.48, 0.60], ['Bb4', 41.0, 0.48, 0.60], ['C5', 41.5, 0.48, 0.64, true],
      ['Bb4', 42.0, 0.72, 0.60], ['G4', 42.75, 1.20, 0.58],

      ['G4', 44.0, 0.95, 0.58], ['A4', 45.0, 0.72, 0.60], ['Bb4', 45.75, 0.72, 0.62],
      ['C5', 46.5, 1.45, 0.66, true],

      ['D5', 48.0, 0.95, 0.68, true], ['D5', 49.0, 0.48, 0.62], ['C5', 49.5, 0.48, 0.60],
      ['D5', 50.0, 0.95, 0.66, true], ['Bb4', 51.0, 0.95, 0.60],

      ['Bb4', 52.5, 0.72, 0.60], ['A4', 53.25, 0.48, 0.57], ['Bb4', 53.75, 0.48, 0.60],
      ['G4', 54.25, 1.65, 0.62],

      ['G4', 56.0, 0.48, 0.58], ['A4', 56.5, 0.48, 0.60], ['C5', 57.0, 0.95, 0.65, true],
      ['D5', 58.0, 0.72, 0.68, true], ['C5', 58.75, 0.48, 0.62], ['A4', 59.25, 0.72, 0.60],

      // Warm cadence on F4 + celesta turnaround back to Bar 1
      ['F4', 60.0, 2.4, 0.66, true],
      ['A4', 62.5, 0.48, 0.42], ['C5', 63.0, 0.48, 0.45], ['A4', 63.5, 0.45, 0.40]
    ];

    for (var cm = 0; cm < chorusMelody.length; cm++) {
      var cn = chorusMelody[cm];
      lead(cn[0], cn[1], cn[2], cn[3], cn[4]);
    }
  }

  /* ------------------------------------------------------------------------
   * Track 2: 'all_i_want' — "All I Want for Christmas Is You"
   * Joanna & Sam's school Christmas concert finale (G Major, 142 BPM swing, 20 bars ~33.8s)
   * ------------------------------------------------------------------------ */
  function scoreAllIWant(rig, beatSec) {
    function bt(b) { return swBeat(b, 0.58) * beatSec; }
    function lead(note, startBeat, durBeats, vel, octSparkle) {
      var t = bt(startBeat);
      var d = durBeats * beatSec;
      rig.playFeltPiano(note, t, d, vel, true);
      rig.playCelesta(note, t, d, vel * 0.85);
      if (octSparkle) {
        rig.playCelesta(noteToMidi(note) + 12, t + 0.005, d * 0.75, vel * 0.35);
      }
    }

    // Bars 1-4 (beats 0..16): Sparkling music-box celesta intro (Gmaj7 | Em7 | Cmaj7 | D7)
    var introChords = [
      ['G3', 'B3', 'D4', 'F#4'],
      ['E3', 'G3', 'B3', 'D4'],
      ['C3', 'E3', 'G3', 'B3'],
      ['D3', 'F#3', 'A3', 'C4']
    ];
    var introBasses = ['G2', 'E2', 'C2', 'D2'];
    var introNotes = [
      ['B5', 0], ['A5', 1], ['G5', 2], ['D5', 3],
      ['B5', 4], ['A5', 5], ['G5', 6], ['E5', 7],
      ['A5', 8], ['G5', 9], ['E5', 10], ['C5', 11],
      ['F#5', 12], ['G5', 13], ['A5', 14], ['D5', 15]
    ];

    for (var ib = 0; ib < 4; ib++) {
      var ib0 = ib * 4;
      rig.playPianoChord(introChords[ib], bt(ib0), beatSec * 3.6, 0.24, 0.024);
      rig.playUprightBass(introBasses[ib], bt(ib0), beatSec * 3.2, 0.34);
      rig.playSleighBell(bt(ib0), 0.20, 1.04);
    }
    for (var inf = 0; inf < introNotes.length; inf++) {
      var inote = introNotes[inf];
      rig.playCelesta(inote[0], bt(inote[1]), beatSec * 0.95, 0.62);
      rig.playFeltPiano(noteToMidi(inote[0]) - 12, bt(inote[1]), beatSec * 0.85, 0.26, false);
    }
    // Concert pickup drum & sleigh-bell build at end of Bar 4
    rig.playSleighBell(bt(14.0), 0.30, 1.0);
    rig.playSleighBell(bt(14.5), 0.28, 1.03);
    rig.playBrushedSnare(bt(15.0), 0.36, 0.98);
    rig.playBrushedSnare(bt(15.5), 0.40, 1.04);

    // Bars 5-12 (beats 16..48): Verse/Build with sleigh bells kicking in!
    var verseBars = [
      { bar: 4,  bass: ['G2', 'B2', 'D3', 'B2'],  comp: ['G3', 'B3', 'D4'] },
      { bar: 5,  bass: ['G2', 'D3', 'G2', 'D3'],  comp: ['G3', 'B3', 'D4'] },
      { bar: 6,  bass: ['G2', 'B2', 'D3', 'G2'],  comp: ['G3', 'B3', 'D4'] },
      { bar: 7,  bass: ['B2', 'D3', 'F3', 'G2'],  comp: ['G3', 'B3', 'D4', 'F4'] },
      { bar: 8,  bass: ['C2', 'E2', 'G2', 'E2'],  comp: ['G3', 'C4', 'E4'] },
      { bar: 9,  bass: ['C2', 'G2', 'C3', 'G2'],  comp: ['G3', 'C4', 'E4'] },
      { bar: 10, bass: ['C2', 'Eb2', 'G2', 'A2'], comp: ['G3', 'A3', 'C4', 'Eb4'] },
      { bar: 11, bass: ['C2', 'G2', 'D2', 'D3'],  comp: ['G3', 'A3', 'C4', 'Eb4'], comp2: ['F#3', 'A3', 'C4', 'D4'] }
    ];

    for (var vb2 = 0; vb2 < verseBars.length; vb2++) {
      var vbar = verseBars[vb2];
      var bStart = vbar.bar * 4;

      for (var q2 = 0; q2 < 4; q2++) {
        rig.playUprightBass(vbar.bass[q2], bt(bStart + q2), beatSec * 0.92, q2 === 0 ? 0.50 : 0.40);
        rig.playSleighBell(bt(bStart + q2), q2 % 2 === 1 ? 0.40 : 0.30, q2 % 2 === 1 ? 1.03 : 0.99);
      }
      rig.playSleighBell(bt(bStart + 1.5), 0.22, 1.05);
      rig.playSleighBell(bt(bStart + 3.5), 0.24, 1.05);

      // Motown off-beat & buoyant chord comping
      var secondC = vbar.comp2 || vbar.comp;
      rig.playPianoChord(vbar.comp, bt(bStart + 0.0), beatSec * 0.9, 0.27);
      rig.playPianoChord(vbar.comp, bt(bStart + 1.0), beatSec * 0.85, 0.25);
      rig.playPianoChord(secondC, bt(bStart + 2.0), beatSec * 0.9, 0.27);
      rig.playPianoChord(secondC, bt(bStart + 3.0), beatSec * 0.85, 0.25);

      rig.playSoftKick(bt(bStart + 0.0), 0.34);
      rig.playSoftKick(bt(bStart + 2.0), 0.30);
      rig.playBrushedSnare(bt(bStart + 1.0), 0.34, 1.0);
      rig.playBrushedSnare(bt(bStart + 3.0), 0.36, 1.02);
    }

    // Sam's snare drum fill at end of Bar 12 (beats 46.5..47.5) into Chorus Climax!
    rig.playBrushedSnare(bt(46.5), 0.40, 1.04);
    rig.playBrushedSnare(bt(47.0), 0.45, 0.96);
    rig.playBrushedSnare(bt(47.5), 0.48, 1.06);

    // Verse Melody:
    // (G) D4 G4 B4 D5 C5 B4 A4 G4 | D5 C5 B4 C5 B4 A4 G4
    // (C) E4 G4 C5 E5 D5 C5 B4 A4 | (Cm6) C5 A4 C5 Eb5 D5 C5 A4
    var verseNotes2 = [
      ['D4', 16.0, 0.95, 0.52], ['G4', 17.0, 0.95, 0.55], ['B4', 18.0, 0.95, 0.58],
      ['D5', 19.0, 0.55, 0.64, true], ['C5', 19.5, 0.45, 0.58],
      ['B4', 20.0, 0.95, 0.60], ['A4', 21.0, 0.95, 0.56], ['G4', 22.0, 1.85, 0.60],

      ['D5', 24.5, 0.45, 0.62, true], ['C5', 25.0, 0.95, 0.58], ['B4', 26.0, 0.95, 0.58],
      ['C5', 27.0, 0.55, 0.60], ['B4', 27.5, 0.95, 0.58],
      ['A4', 28.5, 0.95, 0.56], ['G4', 29.5, 2.2, 0.60],

      ['E4', 32.0, 0.95, 0.54], ['G4', 33.0, 0.95, 0.56], ['C5', 34.0, 0.95, 0.62],
      ['E5', 35.0, 0.55, 0.66, true], ['D5', 35.5, 0.45, 0.62],
      ['C5', 36.0, 0.95, 0.62], ['B4', 37.0, 0.95, 0.58], ['A4', 38.0, 1.85, 0.60],

      ['C5', 40.0, 0.95, 0.60], ['A4', 41.0, 0.95, 0.56], ['C5', 42.0, 0.95, 0.62],
      ['Eb5', 43.0, 0.95, 0.68, true],
      ['D5', 44.0, 0.95, 0.64], ['C5', 45.0, 0.95, 0.60], ['A4', 46.0, 1.75, 0.62]
    ];

    for (var vn2 = 0; vn2 < verseNotes2.length; vn2++) {
      var item = verseNotes2[vn2];
      lead(item[0], item[1], item[2], item[3], item[4]);
    }

    // Bars 13-20 (beats 48..80): Iconic Chorus Climax!
    // Bar 13: G | Bar 14: B7 | Bar 15: Em | Bar 16: Cm6
    // Bar 17: G/D (2) + E7 (2) | Bar 18: Am7 (2) + D7 (2)
    // Bars 19-20: G (2) - Em7 (2) - Am7 (2) - D7 (2) turnaround
    var chorusSegments = [
      { start: 48, len: 4, walk: ['G2', 'A2', 'B2', 'D3'],  comp: ['G3', 'B3', 'D4'],       str: ['G4', 'B4', 'D5'] },
      { start: 52, len: 4, walk: ['B2', 'D#3', 'F#3', 'B2'], comp: ['F#3', 'A3', 'B3', 'D#4'], str: ['F#4', 'A4', 'B4'] },
      { start: 56, len: 4, walk: ['E2', 'G2', 'B2', 'D3'],  comp: ['G3', 'B3', 'E4'],       str: ['E4', 'G4', 'B4'] },
      { start: 60, len: 4, walk: ['C2', 'Eb2', 'G2', 'A2'], comp: ['G3', 'A3', 'C4', 'Eb4'], str: ['Eb4', 'G4', 'C5'] },
      { start: 64, len: 2, walk: ['D2', 'G2'],              comp: ['G3', 'B3', 'D4'],       str: ['G4', 'B4', 'D5'] },
      { start: 66, len: 2, walk: ['E2', 'G#2'],             comp: ['G#3', 'B3', 'D4', 'E4'], str: ['E4', 'G#4', 'B4'] },
      { start: 68, len: 2, walk: ['A2', 'C3'],              comp: ['G3', 'A3', 'C4', 'E4'], str: ['E4', 'A4', 'C5'] },
      { start: 70, len: 2, walk: ['D2', 'F#2'],             comp: ['F#3', 'A3', 'C4', 'D4'], str: ['F#4', 'A4', 'D5'] },
      { start: 72, len: 2, walk: ['G2', 'B2'],              comp: ['G3', 'B3', 'D4'],       str: ['G4', 'B4', 'D5'] },
      { start: 74, len: 2, walk: ['E2', 'G2'],              comp: ['G3', 'B3', 'D4', 'E4'], str: ['E4', 'G4', 'B4'] },
      { start: 76, len: 2, walk: ['A2', 'C3'],              comp: ['G3', 'A3', 'C4', 'E4'], str: ['E4', 'A4', 'C5'] },
      { start: 78, len: 2, walk: ['D2', 'F#2'],             comp: ['F#3', 'A3', 'C4', 'D4'], str: ['F#4', 'A4', 'C5'] }
    ];

    for (var cs = 0; cs < chorusSegments.length; cs++) {
      var seg = chorusSegments[cs];
      rig.playStrings(seg.str, bt(seg.start), beatSec * (seg.len - 0.1), 0.38, 0.26);

      for (var step = 0; step < seg.len; step++) {
        var curB = seg.start + step;
        rig.playUprightBass(seg.walk[step], bt(curB), beatSec * 0.92, step === 0 ? 0.56 : 0.46);
        rig.playPianoChord(seg.comp, bt(curB), beatSec * 0.88, step === 0 ? 0.31 : 0.26);
        rig.playSleighBell(bt(curB), curB % 2 === 1 ? 0.46 : 0.36, curB % 2 === 1 ? 1.03 : 0.99);
        rig.playSleighBell(bt(curB + 0.5), 0.25, 1.06);

        if (curB % 2 === 0) {
          rig.playSoftKick(bt(curB), 0.38);
        } else {
          rig.playBrushedSnare(bt(curB), 0.40, 1.02);
        }
      }
    }

    // Chorus Melody:
    // (G) B4 D5 E5 D5 B4 G4 | (B7) A4 B4 C5 B4 A4 F#4 ("I just want you for my own")
    // (Em) G4 A4 B4 C5 B4 A4 G4 | (Cm6) A4 C5 Eb5 D5 C5 A4 ("More than you could ever know")
    // (G/D) B4 D5 G5 D5 | (E7) E5 D5 B4 G#4 ("Make my wish come true")
    // (Am7) A4 B4 C5 D5 | (D7) E5 F#5 A5 B5 A5 ("All I want for Christmas is...")
    // (G - Em7 - Am7 - D7 turnaround) G5 held joyful bell & brass turnaround!
    var chorusNotes2 = [
      ['B4', 48.0, 0.95, 0.62], ['D5', 49.0, 0.95, 0.66, true], ['E5', 50.0, 0.55, 0.68, true],
      ['D5', 50.5, 0.45, 0.64], ['B4', 51.0, 0.55, 0.60], ['G4', 51.5, 0.45, 0.58],

      ['A4', 52.0, 0.55, 0.60], ['B4', 52.5, 0.45, 0.62], ['C5', 53.0, 0.55, 0.62],
      ['B4', 53.5, 0.45, 0.64], ['A4', 54.0, 0.55, 0.60], ['F#4', 54.5, 1.45, 0.62],

      ['G4', 56.0, 0.55, 0.58], ['A4', 56.5, 0.45, 0.60], ['B4', 57.0, 0.55, 0.62],
      ['C5', 57.5, 0.45, 0.64, true], ['B4', 58.0, 0.55, 0.62], ['A4', 58.5, 0.45, 0.60], ['G4', 59.0, 0.95, 0.60],

      ['A4', 60.0, 0.95, 0.60], ['C5', 61.0, 0.55, 0.64], ['Eb5', 61.5, 0.45, 0.68, true],
      ['D5', 62.0, 0.55, 0.66], ['C5', 62.5, 0.45, 0.62], ['A4', 63.0, 0.95, 0.62],

      ['B4', 64.0, 0.48, 0.62], ['D5', 64.5, 0.48, 0.65], ['G5', 65.0, 0.48, 0.70, true], ['D5', 65.5, 0.48, 0.64],
      ['E5', 66.0, 0.48, 0.68, true], ['D5', 66.5, 0.48, 0.64], ['B4', 67.0, 0.48, 0.60], ['G#4', 67.5, 0.48, 0.58],

      ['A4', 68.0, 0.48, 0.60], ['B4', 68.5, 0.48, 0.62], ['C5', 69.0, 0.48, 0.65], ['D5', 69.5, 0.48, 0.67],
      ['E5', 70.0, 0.42, 0.68], ['F#5', 70.4, 0.42, 0.70], ['A5', 70.8, 0.42, 0.72, true],
      ['B5', 71.2, 0.42, 0.74, true], ['A5', 71.6, 0.42, 0.70],

      // "YOU!" — G5 held joyful bell & brass turnaround!
      ['G5', 72.0, 3.8, 0.74, true]
    ];

    for (var cn2 = 0; cn2 < chorusNotes2.length; cn2++) {
      var citem = chorusNotes2[cn2];
      lead(citem[0], citem[1], citem[2], citem[3], citem[4]);
    }

    // Joyful warm French horn & celesta turnaround counter-melody in Bars 19-20 (beats 72..80)
    var hornTurnaround = [
      ['B4', 72.5, 0.5, 0.42], ['D5', 73.0, 0.5, 0.45], ['E5', 73.5, 0.5, 0.48],
      ['D5', 74.0, 0.95, 0.46], ['B4', 75.0, 0.95, 0.42],
      ['C5', 76.0, 0.95, 0.46], ['B4', 77.0, 0.95, 0.44],
      ['A4', 78.0, 0.95, 0.46], ['F#4', 79.0, 0.90, 0.44]
    ];
    for (var ht = 0; ht < hornTurnaround.length; ht++) {
      var hn = hornTurnaround[ht];
      rig.playWarmHorn(hn[0], bt(hn[1]), hn[2] * beatSec, hn[3]);
      if (hn[1] >= 76.0) {
        rig.playCelesta(noteToMidi(hn[0]) + 12, bt(hn[1]), hn[2] * beatSec, 0.48);
      }
    }
  }

  /* ------------------------------------------------------------------------
   * Track 3: 'glasgow_love' — "Glasgow Love Theme"
   * Craig Armstrong's tender piano & string score (F Major, 68 BPM, 16 bars ~56.47s)
   * ------------------------------------------------------------------------ */
  function scoreGlasgowLove(rig, beatSec) {
    function bt(b) { return b * beatSec; }

    // 8-bar progression x 2 = 16 bars:
    // Fmaj7 | C/E | Dm7 | Am/C | Bbmaj7 | F/A | Gm7 | Csus4 - C
    var barPatterns = [
      { arp: ['F3', 'C4', 'G4', 'A4', 'C4', 'G4', 'A4', 'C4'], bass: 'F2',  str: ['F3', 'A3', 'C4', 'E4'] },
      { arp: ['E3', 'C4', 'G4', 'C5', 'G4', 'C4', 'E4', 'G4'], bass: 'E2',  str: ['E3', 'G3', 'C4', 'E4'] },
      { arp: ['D3', 'A3', 'E4', 'F4', 'A3', 'E4', 'F4', 'A3'], bass: 'D2',  str: ['D3', 'F3', 'A3', 'D4'] },
      { arp: ['C3', 'A3', 'E4', 'A4', 'E4', 'A3', 'C4', 'E4'], bass: 'C2',  str: ['C3', 'E3', 'A3', 'C4'] },
      { arp: ['Bb2', 'F3', 'C4', 'D4', 'F3', 'C4', 'D4', 'F3'], bass: 'Bb1', str: ['Bb2', 'F3', 'Bb3', 'D4'] },
      { arp: ['A2', 'F3', 'C4', 'F4', 'C4', 'F3', 'A3', 'C4'], bass: 'A1',  str: ['A2', 'F3', 'A3', 'C4'] },
      { arp: ['G2', 'D3', 'A3', 'Bb3', 'D3', 'A3', 'Bb3', 'D3'], bass: 'G1', str: ['G2', 'D3', 'G3', 'Bb3'] },
      { arp: ['C3', 'G3', 'F4', 'G4', 'C3', 'G3', 'E4', 'G4'], bass: 'C2',  str1: ['C3', 'G3', 'C4', 'F4'], str2: ['C3', 'G3', 'C4', 'E4'] }
    ];

    var arpVelContour = [0.34, 0.23, 0.27, 0.31, 0.22, 0.26, 0.29, 0.22];

    for (var cycle = 0; cycle < 2; cycle++) {
      for (var b = 0; b < 8; b++) {
        var barIdx = cycle * 8 + b;
        var b0 = barIdx * 4;
        var pat = barPatterns[b];
        var dynScale = cycle === 1 ? (b === 7 ? 0.94 : 1.08) : 1.0;

        // Delicate rolling felt-piano eighth-note arpeggios
        for (var e = 0; e < 8; e++) {
          var noteStart = bt(b0 + e * 0.5);
          // Pedal-like overlap on harmonic tones
          var holdBeats = (e === 0) ? 3.8 : 1.35;
          rig.playFeltPiano(
            pat.arp[e],
            noteStart,
            holdBeats * beatSec,
            arpVelContour[e] * dynScale,
            e === 0
          );
        }

        // Warm blooming cello + violin strings entering softly in bar 5 (barIdx >= 4)
        if (barIdx >= 4) {
          var strVel = cycle === 0 ? 0.25 : (b === 7 ? 0.24 : 0.36);
          if (b === 7) {
            // Csus4 -> C resolution in strings
            rig.playStrings(pat.str1, bt(b0), beatSec * 1.95, strVel, 0.42);
            rig.playStrings(pat.str2, bt(b0 + 2.0), beatSec * 1.95, strVel * 0.92, 0.35);
          } else {
            rig.playStrings(pat.str, bt(b0), beatSec * 3.9, strVel, 0.45);
          }
          // Deep gentle acoustic bass pedal
          rig.playUprightBass(pat.bass, bt(b0), beatSec * 3.6, cycle === 0 ? 0.26 : 0.34);
        }
      }

      // Tender high felt-piano melody for each 8-bar cycle:
      // Phrase 1: A5 -> G5 -> F5 -> E5 -> F5 -> C5
      // Phrase 2: D5 -> F5 -> Bb5 -> A5 -> G5
      // Phrase 3: F5 -> E5 -> D5 -> C5 -> G5 -> A5
      var cOff = cycle * 32;
      var melNotes = [
        // Bars 1-4 (Fmaj7 | C/E | Dm7 | Am/C)
        ['A5',  cOff + 1.5,  2.5,  0.54, true],
        ['G5',  cOff + 4.0,  2.5,  0.52, false],
        ['F5',  cOff + 6.5,  0.75, 0.48, false],
        ['E5',  cOff + 7.25, 0.75, 0.47, false],
        ['F5',  cOff + 8.0,  3.0,  0.55, true],
        ['C5',  cOff + 11.0, 4.2,  0.50, false],

        // Bars 5-6 (Bbmaj7 | F/A)
        ['D5',  cOff + 16.0, 1.0,  0.52, false],
        ['F5',  cOff + 17.0, 1.0,  0.56, false],
        ['Bb5', cOff + 18.0, 2.0,  0.64, true],
        ['A5',  cOff + 20.0, 2.5,  0.58, true],
        ['G5',  cOff + 22.5, 1.5,  0.53, false],

        // Bars 7-8 (Gm7 | Csus4 - C)
        ['F5',  cOff + 24.0, 1.5,  0.55, false],
        ['E5',  cOff + 25.5, 0.5,  0.49, false],
        ['D5',  cOff + 26.0, 1.25, 0.52, false],
        ['C5',  cOff + 27.25, 0.75, 0.48, false],
        ['G5',  cOff + 28.0, 2.4,  0.56, true],
        ['A5',  cOff + 30.5, 1.45, 0.52, true]
      ];

      for (var mn = 0; mn < melNotes.length; mn++) {
        var m = melNotes[mn];
        var tMel = bt(m[1]) + 0.018; // delicate right-hand expressive rubato offset
        var dMel = m[2] * beatSec;
        var vMel = m[3] * (cycle === 1 ? 1.06 : 0.98);
        rig.playFeltPiano(m[0], tMel, dMel, vMel, true);
        if (cycle === 1 && m[4]) {
          // Whisper-soft celesta halo on emotional melody peaks in second cycle
          rig.playCelesta(m[0], tMel + 0.008, dMel * 0.9, vMel * 0.32);
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
   * Offline Track Renderer & Cache
   * ------------------------------------------------------------------------ */
  var trackCache = {};     // trackId -> { buffer, wavBuffer, blobUrl, durationSec }
  var renderPromises = {}; // trackId -> Promise

  function getTrackDurationSec(trackId) {
    var meta = findTrack(trackId) || TRACKS[0];
    return (meta.bars * 4 * 60) / meta.bpm;
  }

  function getOfflineCtxCtor() {
    return root.OfflineAudioContext || root.webkitOfflineAudioContext || null;
  }

  function getAudioCtxCtor() {
    return root.AudioContext || root.webkitAudioContext || null;
  }

  function renderTrack(trackId) {
    var meta = findTrack(trackId) || TRACKS[0];
    var id = meta.id;

    if (trackCache[id]) {
      return Promise.resolve(trackCache[id]);
    }
    if (renderPromises[id]) {
      return renderPromises[id];
    }

    var OfflineCtor = getOfflineCtxCtor();
    var loopDurSec = getTrackDurationSec(id);
    var loopSamples = Math.round(SAMPLE_RATE * loopDurSec);

    if (!OfflineCtor) {
      // Headless / Node.js environment fallback without Web Audio
      var dummyEntry = {
        id: id,
        buffer: null,
        wavBuffer: null,
        blobUrl: '',
        durationSec: loopDurSec
      };
      trackCache[id] = dummyEntry;
      return Promise.resolve(dummyEntry);
    }

    var totalSamples = loopSamples + Math.ceil(SAMPLE_RATE * TAIL_SEC);
    var offlineCtx = new OfflineCtor(2, totalSamples, SAMPLE_RATE);
    var rig = createStudioRig(offlineCtx);
    var beatSec = 60 / meta.bpm;

    if (id === 'christmas_all_around') {
      scoreChristmasAllAround(rig, beatSec);
    } else if (id === 'all_i_want') {
      scoreAllIWant(rig, beatSec);
    } else {
      scoreGlasgowLove(rig, beatSec);
    }

    var p = new Promise(function (resolve, reject) {
      try {
        var rendered = offlineCtx.startRendering();
        if (rendered && typeof rendered.then === 'function') {
          rendered.then(resolve, reject);
        } else {
          offlineCtx.oncomplete = function (ev) { resolve(ev.renderedBuffer); };
        }
      } catch (err) {
        reject(err);
      }
    }).then(function (rawBuffer) {
      var wrappedBuffer = wrapLoopBuffer(liveCtx || offlineCtx, rawBuffer, loopSamples);
      var wavArrayBuffer = encodeWAV(wrappedBuffer);
      var blobUrl = '';
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
        try {
          var blob = new Blob([wavArrayBuffer], { type: 'audio/wav' });
          blobUrl = URL.createObjectURL(blob);
        } catch (e) {}
      }
      var entry = {
        id: id,
        buffer: wrappedBuffer,
        wavBuffer: wavArrayBuffer,
        blobUrl: blobUrl,
        durationSec: loopSamples / SAMPLE_RATE
      };
      trackCache[id] = entry;
      delete renderPromises[id];
      return entry;
    }).catch(function (err) {
      delete renderPromises[id];
      throw err;
    });

    renderPromises[id] = p;
    return p;
  }

  var preRenderScheduled = false;
  function scheduleBackgroundPreRender(activeId) {
    if (preRenderScheduled) return;
    preRenderScheduled = true;
    var others = [];
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id !== activeId && !trackCache[TRACKS[i].id]) {
        others.push(TRACKS[i].id);
      }
    }
    others.forEach(function (id, idx) {
      setTimeout(function () {
        renderTrack(id).catch(function () {});
      }, 220 + idx * 380);
    });
  }

  /* ------------------------------------------------------------------------
   * Dual-Deck <audio playsinline loop> Player + Web Audio Fallback
   * ------------------------------------------------------------------------ */
  var liveCtx = null;
  var bgmMasterGain = null;
  var isUnlocked = false;
  var bgmPlayingFlag = false;
  var usingWebAudioFallback = false;

  var decks = [null, null];
  var activeDeckIdx = 0;
  var activePlayingTrackId = null;
  var fadeTimer = null;
  var playReqCounter = 0;
  var silentWavUrl = '';

  var fallbackNodes = [null, null]; // { source, gain, trackId }

  function ensureLiveCtx() {
    if (liveCtx) return liveCtx;
    var Ctor = getAudioCtxCtor();
    if (!Ctor) return null;
    try {
      liveCtx = new Ctor();
      bgmMasterGain = liveCtx.createGain();
      bgmMasterGain.gain.value = BGM_VOLUME;
      bgmMasterGain.connect(liveCtx.destination);
    } catch (e) {
      liveCtx = null;
    }
    return liveCtx;
  }

  function createAudioDeckElement() {
    if (typeof document === 'undefined' || !document.createElement) return null;
    try {
      var el = document.createElement('audio');
      el.loop = true;
      el.preload = 'auto';
      el.playsInline = true;
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      try { el.volume = 0; } catch (e) {}
      return el;
    } catch (e) {
      return null;
    }
  }

  function ensureDecks() {
    if (!decks[0]) decks[0] = createAudioDeckElement();
    if (!decks[1]) decks[1] = createAudioDeckElement();
  }

  function clearFadeTimer() {
    if (fadeTimer) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function stopFallbackNode(idx, fadeSec) {
    var node = fallbackNodes[idx];
    if (!node) return;
    fallbackNodes[idx] = null;
    try {
      if (liveCtx && fadeSec > 0.01) {
        var now = liveCtx.currentTime;
        node.gain.gain.cancelScheduledValues(now);
        node.gain.gain.setValueAtTime(node.gain.gain.value, now);
        node.gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        node.source.stop(now + fadeSec + 0.03);
      } else {
        node.source.stop();
        node.source.disconnect();
      }
    } catch (e) {}
  }

  function startWebAudioFallback(entry, fadeMs) {
    var ctx = ensureLiveCtx();
    if (!ctx || !entry || !entry.buffer) {
      bgmPlayingFlag = !getMuted();
      return Promise.resolve();
    }
    try {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
    } catch (e) {}

    usingWebAudioFallback = true;
    var nextIdx = 1 - activeDeckIdx;
    var prevIdx = activeDeckIdx;
    activeDeckIdx = nextIdx;

    var fadeSec = Math.max(0.03, (fadeMs || 0) / 1000);
    stopFallbackNode(prevIdx, fadeSec);

    try {
      var realBuf = entry.buffer;
      if (typeof realBuf.copyToChannel !== 'function' && typeof ctx.createBuffer === 'function') {
        var b = ctx.createBuffer(2, realBuf.length, realBuf.sampleRate);
        b.getChannelData(0).set(realBuf.getChannelData(0));
        b.getChannelData(1).set(realBuf.getChannelData(1));
        realBuf = b;
      }

      var src = ctx.createBufferSource();
      src.buffer = realBuf;
      src.loop = true;

      var g = ctx.createGain();
      var now = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(1.0, now + fadeSec);

      src.connect(g);
      g.connect(bgmMasterGain);
      src.start(0);

      fallbackNodes[nextIdx] = { source: src, gain: g, trackId: entry.id };
      activePlayingTrackId = entry.id;
      bgmPlayingFlag = true;
    } catch (e) {
      bgmPlayingFlag = !getMuted();
    }
    return Promise.resolve();
  }

  function crossfadeToEntry(entry, fadeMs, reqId) {
    if (reqId !== playReqCounter) return Promise.resolve();
    if (getMuted()) {
      bgmPlayingFlag = false;
      return Promise.resolve();
    }

    ensureDecks();
    var deckA = decks[activeDeckIdx];
    var nextIdx = 1 - activeDeckIdx;
    var deckB = decks[nextIdx];

    // If headless/Node without HTMLAudioElement or Blob URLs, use Web Audio fallback
    if (!deckB || !entry.blobUrl || usingWebAudioFallback) {
      return startWebAudioFallback(entry, fadeMs);
    }

    // If the requested track is already playing on the active deck, just ensure volume is up
    if (
      activePlayingTrackId === entry.id &&
      deckA &&
      !deckA.paused &&
      deckA.dataset &&
      deckA.dataset.trackId === entry.id
    ) {
      try { deckA.volume = BGM_VOLUME; } catch (e) {}
      bgmPlayingFlag = true;
      return Promise.resolve();
    }

    clearFadeTimer();

    try {
      if (deckB.dataset) deckB.dataset.trackId = entry.id;
      if (deckB.src !== entry.blobUrl) {
        deckB.src = entry.blobUrl;
      }
      deckB.loop = true;
      try { deckB.currentTime = 0; } catch (e) {}
      try { deckB.volume = fadeMs > 20 ? 0.01 : BGM_VOLUME; } catch (e) {}
    } catch (e) {}

    var playPromise;
    try {
      playPromise = deckB.play();
    } catch (err) {
      return startWebAudioFallback(entry, fadeMs);
    }

    return Promise.resolve(playPromise).then(function () {
      if (reqId !== playReqCounter) {
        try { deckB.pause(); } catch (e) {}
        return;
      }
      if (getMuted()) {
        try { deckB.pause(); } catch (e) {}
        bgmPlayingFlag = false;
        return;
      }

      activeDeckIdx = nextIdx;
      activePlayingTrackId = entry.id;
      bgmPlayingFlag = true;
      scheduleBackgroundPreRender(entry.id);

      var dur = Math.max(0, fadeMs == null ? 700 : fadeMs);
      if (dur <= 25) {
        try { deckB.volume = BGM_VOLUME; } catch (e) {}
        if (deckA && deckA !== deckB) {
          try { deckA.pause(); } catch (e) {}
        }
        return;
      }

      var startVolA = BGM_VOLUME;
      if (deckA && typeof deckA.volume === 'number') {
        startVolA = deckA.volume;
      }
      var steps = Math.max(6, Math.round(dur / 35));
      var step = 0;

      fadeTimer = setInterval(function () {
        step++;
        var p = Math.min(1, step / steps);
        // Smooth equal-power / cosine fade curve
        var gainIn = Math.sin(p * Math.PI * 0.5) * BGM_VOLUME;
        var gainOut = Math.cos(p * Math.PI * 0.5) * startVolA;

        try { deckB.volume = Math.max(0, Math.min(1, gainIn)); } catch (e) {}
        if (deckA && deckA !== deckB && !deckA.paused) {
          try { deckA.volume = Math.max(0, Math.min(1, gainOut)); } catch (e) {}
        }

        if (p >= 1) {
          clearFadeTimer();
          if (deckA && deckA !== deckB) {
            try { deckA.pause(); } catch (e) {}
          }
        }
      }, Math.max(16, Math.round(dur / steps)));
    }).catch(function () {
      // HTMLAudioElement.play() rejected -> seamlessly fall back to live AudioContext buffer loop
      return startWebAudioFallback(entry, fadeMs);
    });
  }

  function pauseAllBgm() {
    clearFadeTimer();
    bgmPlayingFlag = false;
    for (var i = 0; i < 2; i++) {
      if (decks[i]) {
        try { decks[i].pause(); } catch (e) {}
      }
      stopFallbackNode(i, 0.04);
    }
  }

  function emitTrackChange(trackId) {
    var detail = {
      trackId: trackId || getCurrentTrackId(),
      muted: getMuted(),
      playing: isPlaying()
    };
    try {
      if (typeof root.dispatchEvent === 'function') {
        var evt = null;
        if (typeof root.CustomEvent === 'function') {
          evt = new root.CustomEvent('xc:trackchange', { detail: detail });
        } else if (typeof CustomEvent === 'function') {
          evt = new CustomEvent('xc:trackchange', { detail: detail });
        } else if (typeof Event === 'function') {
          evt = new Event('xc:trackchange');
          evt.detail = detail;
        }
        if (evt) root.dispatchEvent(evt);
      }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
   * Public BGM Controls
   * ------------------------------------------------------------------------ */
  function unlock() {
    // 1. iPadOS / iOS 17+ AudioSession playback category (bypasses hardware Silent switch)
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      try {
        navigator.audioSession.type = 'playback';
      } catch (e) {}
    }

    // 2. Unlock live Web Audio context synchronously inside user gesture
    var ctx = ensureLiveCtx();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          ctx.resume().catch(function () {});
        }
        var warmBuf = ctx.createBuffer(1, 1, ctx.sampleRate || 32000);
        var warmSrc = ctx.createBufferSource();
        warmSrc.buffer = warmBuf;
        warmSrc.connect(ctx.destination);
        warmSrc.start(0);
      } catch (e) {}
    }

    // 3. Synchronously bless both <audio playsinline loop> decks during user gesture on iOS Safari
    ensureDecks();
    if (!isUnlocked && decks[0] && decks[1]) {
      if (!silentWavUrl) silentWavUrl = makeSilentWavUrl();
      if (silentWavUrl) {
        for (var d = 0; d < 2; d++) {
          var el = decks[d];
          if (el && !el.src) {
            try {
              el.src = silentWavUrl;
              el.volume = 0;
              var pr = el.play();
              if (pr && typeof pr.then === 'function') {
                (function (targetEl) {
                  pr.then(function () {
                    if (targetEl.src === silentWavUrl) {
                      try { targetEl.pause(); } catch (e) {}
                    }
                  }).catch(function () {});
                })(el);
              }
            } catch (e) {}
          }
        }
      }
    }

    isUnlocked = true;
    var activeId = getCurrentTrackId();

    if (getMuted()) {
      scheduleBackgroundPreRender(activeId);
      return Promise.resolve(false);
    }

    // If already actively playing the current track, keep playing smoothly
    if (isPlaying() && activePlayingTrackId === activeId) {
      scheduleBackgroundPreRender(activeId);
      return Promise.resolve(true);
    }

    var reqId = ++playReqCounter;
    return renderTrack(activeId).then(function (entry) {
      return crossfadeToEntry(entry, 350, reqId);
    }).then(function () {
      emitTrackChange(activeId);
      return true;
    }).catch(function () {
      return false;
    });
  }

  function playTrack(trackId, fadeMs) {
    var meta = findTrack(trackId) || TRACKS[0];
    var id = meta.id;
    var fade = fadeMs == null ? 700 : fadeMs;

    setCurrentTrackId(id);

    if (getMuted()) {
      bgmPlayingFlag = false;
      emitTrackChange(id);
      if (isUnlocked) {
        renderTrack(id).catch(function () {});
      }
      return Promise.resolve(false);
    }

    // In headless/Node environments without Web Audio, update state cleanly
    if (!getOfflineCtxCtor() && !getAudioCtxCtor()) {
      activePlayingTrackId = id;
      bgmPlayingFlag = true;
      emitTrackChange(id);
      return Promise.resolve(true);
    }

    var reqId = ++playReqCounter;
    bgmPlayingFlag = isUnlocked;
    emitTrackChange(id);

    if (!isUnlocked) {
      // Pre-warm the requested track so unlock() or direct gesture playback starts instantaneously
      return renderTrack(id).then(function (entry) {
        return crossfadeToEntry(entry, fade, reqId);
      }).then(function () {
        emitTrackChange(id);
        return isPlaying();
      }).catch(function () {
        return false;
      });
    }

    return renderTrack(id).then(function (entry) {
      return crossfadeToEntry(entry, fade, reqId);
    }).then(function () {
      emitTrackChange(id);
      return true;
    }).catch(function () {
      return false;
    });
  }

  function nextTrack() {
    var cur = getCurrentTrackId();
    var idx = 0;
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id === cur) {
        idx = i;
        break;
      }
    }
    var next = TRACKS[(idx + 1) % TRACKS.length];
    return playTrack(next.id, 650);
  }

  function toggleMute() {
    var nextMuted = !getMuted();
    setMuted(nextMuted);

    if (nextMuted) {
      pauseAllBgm();
      emitTrackChange(getCurrentTrackId());
    } else {
      var id = getCurrentTrackId();
      if (!getOfflineCtxCtor() && !getAudioCtxCtor()) {
        bgmPlayingFlag = true;
        activePlayingTrackId = id;
        emitTrackChange(id);
      } else {
        isUnlocked = true;
        var reqId = ++playReqCounter;
        renderTrack(id).then(function (entry) {
          return crossfadeToEntry(entry, 400, reqId);
        }).then(function () {
          emitTrackChange(id);
        }).catch(function () {
          emitTrackChange(id);
        });
        emitTrackChange(id);
      }
    }

    return nextMuted;
  }

  function isMuted() {
    return !!getMuted();
  }

  function isPlaying() {
    if (getMuted()) return false;
    var activeEl = decks[activeDeckIdx];
    if (
      activeEl &&
      !activeEl.paused &&
      activeEl.src &&
      activeEl.src !== silentWavUrl
    ) {
      return true;
    }
    if (fallbackNodes[activeDeckIdx]) {
      return true;
    }
    return !!bgmPlayingFlag;
  }

  function getTracks() {
    return TRACKS.map(function (t) {
      return {
        id: t.id,
        title: t.title,
        cnTitle: t.cnTitle,
        sceneNote: t.sceneNote,
        bpm: t.bpm,
        bars: t.bars,
        key: t.key,
        durationSec: Number(getTrackDurationSec(t.id).toFixed(2))
      };
    });
  }

  /* ------------------------------------------------------------------------
   * Interactive Storybook Sound Effects: XC.audio.sfx(name, param)
   * Low-latency polyphonic Web Audio synthesis for all 12 named effects.
   * ------------------------------------------------------------------------ */
  var sharedNoiseBuffer = null;
  function getNoiseBuffer(ctx) {
    if (sharedNoiseBuffer && sharedNoiseBuffer.sampleRate === ctx.sampleRate) {
      return sharedNoiseBuffer;
    }
    var sr = ctx.sampleRate;
    var len = Math.floor(sr * 1.0);
    var buf = ctx.createBuffer(1, len, sr);
    var data = buf.getChannelData(0);
    var s = 135792468;
    for (var i = 0; i < len; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      data[i] = (s / 2147483648) - 1;
    }
    sharedNoiseBuffer = buf;
    return buf;
  }

  function sfxTone(ctx, dest, opts) {
    var osc = ctx.createOscillator();
    osc.type = opts.type || 'sine';
    var t0 = opts.start;
    var dur = opts.dur;
    osc.frequency.setValueAtTime(opts.freq, t0);
    if (opts.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), t0 + (opts.glideDur || dur));
    }

    var node = osc;
    if (opts.lpFreq) {
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(opts.lpFreq, t0);
      if (opts.lpEndFreq) {
        lp.frequency.exponentialRampToValueAtTime(opts.lpEndFreq, t0 + dur);
      }
      lp.Q.value = opts.lpQ || 0.8;
      osc.connect(lp);
      node = lp;
    }

    var g = ctx.createGain();
    var att = opts.attack || 0.005;
    var vol = opts.gain || 0.18;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    node.connect(g);
    g.connect(dest);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function sfxNoise(ctx, dest, opts) {
    var src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    var t0 = opts.start;
    var dur = opts.dur;

    var filter = ctx.createBiquadFilter();
    filter.type = opts.filterType || 'bandpass';
    filter.frequency.setValueAtTime(opts.freq || 1500, t0);
    if (opts.midFreq) {
      filter.frequency.exponentialRampToValueAtTime(opts.midFreq, t0 + dur * 0.5);
      filter.frequency.exponentialRampToValueAtTime(opts.endFreq || opts.freq, t0 + dur);
    } else if (opts.endFreq) {
      filter.frequency.exponentialRampToValueAtTime(opts.endFreq, t0 + dur);
    }
    filter.Q.value = opts.Q == null ? 1.2 : opts.Q;

    var g = ctx.createGain();
    var att = opts.attack || 0.008;
    var vol = opts.gain || 0.15;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  var G_MAJOR_SCALE_NOTES = ['G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'F#6', 'G6'];
  var PLOP_OFFSETS = [0, 2, 4, 7, 9, 12];

  function sfx(name, param) {
    if (getMuted()) return;
    try {
      var ctx = ensureLiveCtx();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }

      var now = ctx.currentTime + 0.002;
      var out = ctx.destination;

      switch (name) {
        case 'tap': {
          // Soft wooden marimba click
          sfxTone(ctx, out, { type: 'sine', freq: 587.33, start: now, dur: 0.095, attack: 0.003, gain: 0.17 });
          sfxTone(ctx, out, { type: 'sine', freq: 587.33 * 3.98, start: now, dur: 0.024, attack: 0.002, gain: 0.045 });
          sfxNoise(ctx, out, { filterType: 'bandpass', freq: 1350, Q: 2.2, start: now, dur: 0.018, attack: 0.002, gain: 0.05 });
          break;
        }

        case 'sealPop': {
          // Wax seal crack + warm magical Fmaj9 harp glissando
          sfxTone(ctx, out, { type: 'sine', freq: 310, endFreq: 88, start: now, dur: 0.075, attack: 0.002, gain: 0.24 });
          sfxNoise(ctx, out, { filterType: 'bandpass', freq: 2100, endFreq: 900, Q: 1.8, start: now, dur: 0.04, attack: 0.002, gain: 0.16 });
          var harpNotes = ['F4', 'A4', 'C5', 'E5', 'G5', 'A5', 'C6', 'F6'];
          for (var h = 0; h < harpNotes.length; h++) {
            var ht = now + 0.042 + h * 0.052;
            var hf = noteToFreq(harpNotes[h]);
            sfxTone(ctx, out, { type: 'triangle', freq: hf, lpFreq: 2400, lpEndFreq: 900, start: ht, dur: 0.55, attack: 0.006, gain: 0.12 });
            sfxTone(ctx, out, { type: 'sine', freq: hf * 2, start: ht, dur: 0.16, attack: 0.004, gain: 0.035 });
          }
          break;
        }

        case 'pour': {
          // Gentle bubbly warm cocoa pour / cream swirl whoosh
          sfxNoise(ctx, out, {
            filterType: 'bandpass',
            freq: 420,
            midFreq: 820,
            endFreq: 520,
            Q: 2.6,
            start: now,
            dur: 0.36,
            attack: 0.05,
            gain: 0.14
          });
          var bubbles = [330, 420, 385, 495];
          for (var b = 0; b < bubbles.length; b++) {
            var bt0 = now + 0.03 + b * 0.072;
            sfxTone(ctx, out, {
              type: 'sine',
              freq: bubbles[b],
              endFreq: bubbles[b] * 1.65,
              start: bt0,
              dur: 0.065,
              attack: 0.005,
              gain: 0.085
            });
          }
          break;
        }

        case 'plop': {
          // Cute marshmallow liquid bloop (param = 0..5 pitch offset)
          var pIdx = Math.max(0, Math.min(5, Math.round(Number(param) || 0)));
          var baseFreq = midiToFreq(64 + PLOP_OFFSETS[pIdx]);
          sfxTone(ctx, out, {
            type: 'sine',
            freq: baseFreq * 0.72,
            endFreq: baseFreq * 1.88,
            glideDur: 0.085,
            start: now,
            dur: 0.12,
            attack: 0.004,
            gain: 0.21
          });
          sfxTone(ctx, out, {
            type: 'sine',
            freq: baseFreq * 1.35,
            endFreq: baseFreq * 2.15,
            start: now + 0.065,
            dur: 0.06,
            attack: 0.003,
            gain: 0.075
          });
          break;
        }

        case 'sparkle': {
          // Celesta twinkle chord
          var twinkle = ['C6', 'E6', 'G6', 'A6', 'D7'];
          for (var sp = 0; sp < twinkle.length; sp++) {
            var st = now + sp * 0.034;
            var sf = noteToFreq(twinkle[sp]);
            sfxTone(ctx, out, { type: 'sine', freq: sf, start: st, dur: 0.45, attack: 0.003, gain: 0.12 });
            if (sf * 3 < (ctx.sampleRate || 44100) * 0.45) {
              sfxTone(ctx, out, { type: 'sine', freq: sf * 3, start: st, dur: 0.08, attack: 0.002, gain: 0.022 });
            }
          }
          break;
        }

        case 'bell': {
          // Tuned sleigh-bell + glockenspiel note (param = 0..7 scale degree in G major)
          var deg = Math.max(0, Math.min(7, Math.round(Number(param) || 0)));
          var bf = noteToFreq(G_MAJOR_SCALE_NOTES[deg]);
          sfxTone(ctx, out, { type: 'sine', freq: bf, start: now, dur: 0.65, attack: 0.003, gain: 0.19 });
          sfxTone(ctx, out, { type: 'sine', freq: bf * 0.5, start: now, dur: 0.35, attack: 0.005, gain: 0.05 });
          if (bf * 2.76 < (ctx.sampleRate || 44100) * 0.46) {
            sfxTone(ctx, out, { type: 'sine', freq: bf * 2.76, start: now, dur: 0.085, attack: 0.002, gain: 0.035 });
          }
          // Twin micro-tap sleigh-bell shimmer
          sfxNoise(ctx, out, { filterType: 'highpass', freq: 5800, Q: 1.0, start: now, dur: 0.055, attack: 0.002, gain: 0.06 });
          sfxNoise(ctx, out, { filterType: 'highpass', freq: 6200, Q: 1.0, start: now + 0.024, dur: 0.045, attack: 0.002, gain: 0.04 });
          break;
        }

        case 'drum': {
          // Sam's warm concert snare/tom fill
          sfxTone(ctx, out, { type: 'sine', freq: 185, endFreq: 108, start: now, dur: 0.11, attack: 0.003, gain: 0.22 });
          sfxTone(ctx, out, { type: 'sine', freq: 142, endFreq: 82, start: now + 0.075, dur: 0.13, attack: 0.003, gain: 0.23 });
          sfxTone(ctx, out, { type: 'triangle', freq: 195, endFreq: 120, start: now + 0.15, dur: 0.08, attack: 0.002, gain: 0.16 });
          sfxNoise(ctx, out, { filterType: 'bandpass', freq: 2200, endFreq: 1400, Q: 0.85, start: now + 0.15, dur: 0.16, attack: 0.004, gain: 0.18 });
          break;
        }

        case 'snowPoof': {
          // Soft comical fluffy snow puff
          sfxNoise(ctx, out, {
            filterType: 'lowpass',
            freq: 1450,
            endFreq: 340,
            Q: 0.7,
            start: now,
            dur: 0.22,
            attack: 0.018,
            gain: 0.20
          });
          sfxTone(ctx, out, { type: 'sine', freq: 128, endFreq: 54, start: now, dur: 0.11, attack: 0.008, gain: 0.15 });
          break;
        }

        case 'stamp': {
          // Satisfying vintage brass postmark thud + chime
          sfxTone(ctx, out, { type: 'sine', freq: 150, endFreq: 50, start: now, dur: 0.11, attack: 0.002, gain: 0.26 });
          sfxNoise(ctx, out, { filterType: 'bandpass', freq: 980, Q: 1.4, start: now, dur: 0.038, attack: 0.002, gain: 0.15 });
          var stampBell1 = noteToFreq('C6');
          var stampBell2 = noteToFreq('G6');
          sfxTone(ctx, out, { type: 'sine', freq: stampBell1, start: now + 0.055, dur: 0.45, attack: 0.004, gain: 0.14 });
          sfxTone(ctx, out, { type: 'sine', freq: stampBell2, start: now + 0.135, dur: 0.60, attack: 0.004, gain: 0.16 });
          sfxTone(ctx, out, { type: 'sine', freq: stampBell2 * 2, start: now + 0.135, dur: 0.11, attack: 0.002, gain: 0.03 });
          break;
        }

        case 'cardFlip': {
          // Crisp heavy cardstock page turn (for Love Actually doorstep cue cards)
          sfxNoise(ctx, out, { filterType: 'highpass', freq: 2400, Q: 0.9, start: now, dur: 0.018, attack: 0.002, gain: 0.07 });
          sfxNoise(ctx, out, {
            filterType: 'bandpass',
            freq: 680,
            midFreq: 1680,
            endFreq: 580,
            Q: 1.35,
            start: now + 0.012,
            dur: 0.14,
            attack: 0.022,
            gain: 0.13
          });
          break;
        }

        case 'horn': {
          // Cheeky miniature brass French horn jazz toot
          var h1 = noteToFreq('C4');
          var h2 = noteToFreq('F4');
          sfxTone(ctx, out, {
            type: 'sawtooth',
            freq: h1 * 0.95,
            endFreq: h1,
            glideDur: 0.035,
            lpFreq: 950,
            lpEndFreq: 680,
            lpQ: 1.8,
            start: now,
            dur: 0.13,
            attack: 0.018,
            gain: 0.14
          });
          sfxTone(ctx, out, {
            type: 'sawtooth',
            freq: h2 * 0.94,
            endFreq: h2,
            glideDur: 0.04,
            lpFreq: 1280,
            lpEndFreq: 760,
            lpQ: 1.8,
            start: now + 0.135,
            dur: 0.28,
            attack: 0.022,
            gain: 0.16
          });
          sfxTone(ctx, out, { type: 'triangle', freq: h2, start: now + 0.135, dur: 0.28, attack: 0.02, gain: 0.10 });
          break;
        }

        case 'cheer': {
          // Triumphant warm bell & brass fanfare
          var fanfareChord = ['F4', 'A4', 'C5', 'F5'];
          for (var fc = 0; fc < fanfareChord.length; fc++) {
            var ff = noteToFreq(fanfareChord[fc]);
            sfxTone(ctx, out, {
              type: 'sawtooth',
              freq: ff,
              lpFreq: 1250,
              lpEndFreq: 850,
              lpQ: 1.2,
              start: now + fc * 0.025,
              dur: 0.85,
              attack: 0.07,
              gain: 0.085
            });
          }
          var fanfareBells = ['C5', 'F5', 'G5', 'A5', 'C6', 'F6'];
          for (var fb = 0; fb < fanfareBells.length; fb++) {
            var fbt = now + fb * 0.075;
            var fbf = noteToFreq(fanfareBells[fb]);
            sfxTone(ctx, out, { type: 'sine', freq: fbf, start: fbt, dur: 0.55, attack: 0.004, gain: 0.13 });
          }
          sfxNoise(ctx, out, { filterType: 'highpass', freq: 5800, Q: 1.0, start: now + 0.08, dur: 0.12, attack: 0.005, gain: 0.07 });
          sfxNoise(ctx, out, { filterType: 'highpass', freq: 5800, Q: 1.0, start: now + 0.28, dur: 0.16, attack: 0.005, gain: 0.08 });
          break;
        }

        default: {
          sfxTone(ctx, out, { type: 'sine', freq: 523.25, start: now, dur: 0.08, attack: 0.003, gain: 0.12 });
          break;
        }
      }
    } catch (e) {}
  }

  /* ------------------------------------------------------------------------
   * Export Public XC.audio Namespace
   * ------------------------------------------------------------------------ */
  root.XC.audio = {
    tracks: TRACKS,
    getTracks: getTracks,
    unlock: unlock,
    playTrack: playTrack,
    nextTrack: nextTrack,
    toggleMute: toggleMute,
    isMuted: isMuted,
    isPlaying: isPlaying,
    sfx: sfx,
    encodeWAV: encodeWAV
  };
})();
