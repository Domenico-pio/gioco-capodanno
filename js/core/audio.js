/* Audio procedurale Web Audio API + tick ruota + fanfara vittoria */
(function (V) {
  'use strict';

  var audioCtx = null;

  function ensureContext() {
    if (!audioCtx) {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  V.audioEnabled = true;

  V.playTone = function (freq, dur, type, vol) {
    if (!V.audioEnabled) return;
    try {
      var ctx = ensureContext();
      if (!ctx) return;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(vol || 0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (dur || 0.16));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (dur || 0.16));
    } catch (e) {
      /* Sandbox/browser senza audio */
    }
  };

  V.sfx = {
    click: function () { V.playTone(520, 0.06, 'triangle', 0.05); },
    tick: function () { V.playTone(760, 0.028, 'square', 0.032); },
    ok: function () {
      V.playTone(587.33, 0.12, 'triangle', 0.09);
      setTimeout(function () { V.playTone(880, 0.2, 'triangle', 0.09); }, 90);
    },
    err: function () {
      V.playTone(210, 0.16, 'sawtooth', 0.05);
      setTimeout(function () { V.playTone(165, 0.2, 'sawtooth', 0.05); }, 110);
    },
    reveal: function () {
      V.playTone(440, 0.1, 'sine', 0.06);
      setTimeout(function () { V.playTone(523.25, 0.14, 'sine', 0.05); }, 90);
    },
    chew: function () {
      V.playTone(340, 0.08, 'sine', 0.08);
      setTimeout(function () { V.playTone(490, 0.09, 'sine', 0.08); }, 100);
    },
    pop: function () {
      V.playTone(280, 0.08, 'sine', 0.1);
      setTimeout(function () { V.playTone(680, 0.14, 'triangle', 0.08); }, 60);
      setTimeout(function () { V.playTone(980, 0.22, 'triangle', 0.07); }, 130);
    },
    fanfare: function () {
      V.playTone(523.25, 0.14, 'triangle', 0.1);
      setTimeout(function () { V.playTone(659.25, 0.14, 'triangle', 0.1); }, 110);
      setTimeout(function () { V.playTone(783.99, 0.16, 'triangle', 0.11); }, 220);
      setTimeout(function () { V.playTone(1046.5, 0.36, 'triangle', 0.11); }, 340);
    },
    note: function (freq) {
      V.playTone(freq || 523.25, 0.18, 'triangle', 0.09);
    }
  };

  V.toggleAudio = function () {
    V.audioEnabled = !V.audioEnabled;
    if (V.audioEnabled) V.sfx.click();
    return V.audioEnabled;
  };
})(window.Veglione = window.Veglione || {});
