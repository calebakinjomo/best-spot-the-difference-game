// audio.js — all of Twin Scenes' sounds are synthesized live with WebAudio:
// a two-note chime on a find, a low buzz on a miss, a rising arpeggio when
// a level is cleared, a soft tick on a button. No audio files, no network,
// and nothing plays until the player first interacts (browser policy).

'use strict';

const TwinAudio = (function () {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, startAt, duration, type, volume) {
    const ac = ensureContext();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime + startAt);
    gain.gain.setValueAtTime(0.0001, ac.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(volume || 0.16, ac.currentTime + startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startAt + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + startAt);
    osc.stop(ac.currentTime + startAt + duration + 0.05);
  }

  return {
    unlock() { ensureContext(); },
    setMuted(m) { muted = m; },
    isMuted() { return muted; },

    // A satisfying two-note chime when a difference is found.
    found() {
      tone(659.25, 0, 0.16, 'sine', 0.18);
      tone(987.77, 0.09, 0.28, 'sine', 0.18);
      tone(1318.5, 0.18, 0.22, 'triangle', 0.07);
    },

    // A short low buzz for a wrong click.
    wrong() {
      tone(160, 0, 0.18, 'sawtooth', 0.10);
      tone(120, 0.05, 0.2, 'sawtooth', 0.08);
    },

    // Rising arpeggio for clearing a level.
    levelClear() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.16));
      tone(1318.5, 0.48, 0.5, 'sine', 0.14);
    },

    // Bright fanfare for finishing all three levels.
    gameWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => tone(f, i * 0.12, 0.32, 'triangle', 0.16));
    },

    // Soft tick for buttons and the hint shimmer.
    tick() { tone(880, 0, 0.07, 'sine', 0.08); },
    hint() {
      tone(1046.5, 0, 0.12, 'sine', 0.10);
      tone(1567.98, 0.08, 0.2, 'sine', 0.08);
    },
  };
})();
