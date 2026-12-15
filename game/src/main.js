// main.js — Twin Scenes bootstrap: wire the canvas to the game, honour the
// ?shot= and ?selftest=1 query modes, and record any JavaScript error so the
// self-test can report it. Nothing here loads over the network.

'use strict';

window.__twinErrors = [];
window.addEventListener('error', (ev) => {
  window.__twinErrors.push(String(ev.message || ev.error || 'unknown error'));
});

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game');
  TwinGame.init(canvas);

  // Screenshot mode: freeze the game in an exact state (?shot=cover etc.).
  if (!TwinShots.applyShotFromUrl()) {
    // Normal play starts on the title screen.
    TwinGame.state.mode = 'title';
  }

  // Self-test mode: play the game for real and report (?selftest=1).
  if (TwinShots.queryParam('selftest') === '1') {
    // Let the first frame paint, then run the test.
    setTimeout(() => TwinShots.runSelfTest(), 300);
  }
});
