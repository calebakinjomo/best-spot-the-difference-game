// shots.js — deterministic states for the entry's screenshots, plus a
// built-in self-test (?selftest=1) that plays the real game in the browser:
// it clicks two real differences, clicks an empty spot, uses a hint, and
// writes the results into the page so a headless run can read them back.
// The screenshots are renders of the game's own code, never edited.

'use strict';

const TwinShots = (function () {
  function queryParam(name) {
    const m = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }

  // Put the game into a frozen, exact state for a screenshot.
  //   ?shot=cover   level 1, 3 of 7 found, 4 remaining, 1:36 left
  //   ?shot=market  level 2, 4 of 8 found, 4 remaining, 2:01 left
  //   ?shot=camp    level 3, 5 of 10 found, 5 remaining, 2:34 left
  //   ?shot=win     level 1 complete, 3 stars
  function applyShotFromUrl() {
    const shot = queryParam('shot');
    if (!shot) return false;
    TwinGame.applyShot(shot);
    document.title = 'Twin Scenes — shot ' + shot;
    return true;
  }

  // Play the game for real and report what happened. Runs after load.
  function runSelfTest() {
    const results = [];
    const s = TwinGame.state;
    try {
      TwinGame.startLevel(0);
      const scene = TwinGame.currentScene();

      // 1. Click the centre of the first difference (left panel).
      const d1 = scene.differences[0];
      const px1 = Layout.leftX + d1.x;
      const py1 = Layout.panelY + d1.y;
      TwinGame.handleClick(px1, py1, performance.now());
      results.push({
        check: 'click first difference finds it',
        pass: s.foundIds.has(d1.id) && s.foundIds.size === 1,
        found: s.foundIds.size,
      });

      // 2. Click the same spot in the RIGHT panel for the second difference.
      const d2 = scene.differences[1];
      TwinGame.handleClick(Layout.rightX + d2.x, Layout.panelY + d2.y, performance.now());
      results.push({
        check: 'click second difference in right panel finds it',
        pass: s.foundIds.has(d2.id) && s.foundIds.size === 2,
        found: s.foundIds.size,
      });

      // 3. Click empty sea — a wrong click costs 5 seconds and a mistake.
      const timeBefore = s.timeLeft;
      TwinGame.handleClick(Layout.leftX + 500, Layout.panelY + 300, performance.now());
      results.push({
        check: 'wrong click costs 5s and records a mistake',
        pass: s.mistakes === 1 && Math.abs((timeBefore - s.timeLeft) - 5) < 0.6,
        timeBefore: Math.round(timeBefore),
        timeAfter: Math.round(s.timeLeft),
        mistakes: s.mistakes,
      });

      // 4. Hint reveals an unfound difference and costs a hint.
      const hintsBefore = s.hintsLeft;
      TwinGame.useHint(performance.now());
      results.push({
        check: 'hint uses one hint and points at an unfound difference',
        pass: s.hintsLeft === hintsBefore - 1 && !!s.hint &&
          !s.foundIds.has(s.hint.id),
        hintsLeft: s.hintsLeft,
        hintId: s.hint ? s.hint.id : null,
      });

      // 5. Click every remaining difference: the level completes.
      for (const d of scene.differences) {
        if (s.foundIds.has(d.id)) continue;
        TwinGame.handleClick(Layout.leftX + d.x, Layout.panelY + d.y, performance.now());
      }
      results.push({
        check: 'finding all differences completes the level',
        pass: s.mode === 'levelComplete' && s.foundIds.size === scene.differences.length,
        mode: s.mode,
        found: s.foundIds.size,
        total: scene.differences.length,
        levelScore: s.levelScore,
      });

      // 6. No network requests happened while playing: every resource the
      // page loaded came from this same local origin (the game's own files).
      const external = performance.getEntriesByType('resource')
        .filter((e) => {
          try { return new URL(e.name).origin !== window.location.origin; }
          catch { return true; }
        });
      results.push({
        check: 'no network requests (only same-origin game files loaded)',
        pass: external.length === 0,
        external: external.map((e) => e.name),
      });

      // 7. No console errors were recorded (window.onerror hook in main.js).
      results.push({
        check: 'no JavaScript errors',
        pass: (window.__twinErrors || []).length === 0,
        errors: window.__twinErrors || [],
      });
    } catch (err) {
      results.push({ check: 'self-test ran without throwing', pass: false, error: String(err) });
    }
    const allPass = results.every((r) => r.pass);
    const report = { allPass, results };
    const pre = document.createElement('pre');
    pre.id = 'selftest';
    pre.textContent = JSON.stringify(report);
    document.body.appendChild(pre);
    document.title = 'selftest ' + (allPass ? 'PASS' : 'FAIL');
    return report;
  }

  return { queryParam, applyShotFromUrl, runSelfTest };
})();
