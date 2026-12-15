// game.js — Twin Scenes' state machine: title, playing, paused, level
// complete, game complete and time-up, plus the click and keyboard input,
// the countdown, the hint system and the scoring. Rendering lives in
// render.js; scenes live in scenes.js; sounds in audio.js.

'use strict';

const TwinGame = (function () {
  // --- state ------------------------------------------------------------
  const state = {
    mode: 'title', // title | playing | paused | levelComplete | gameComplete | timeUp
    levelIndex: 0,
    foundIds: new Set(),
    timeLeft: 0,
    totalScore: 0,
    levelScore: 0,
    bestScore: 0,
    mistakes: 0,
    hintsLeft: 3,
    hint: null, // { id, until }
    wrongMarks: [], // { x, y, at } in canvas coords
    hoverCard: 0,
    hoverPanel: null, // 'left' | 'right' | null
    hoverPos: null, // { x, y } canvas coords
    levelStars: [0, 0, 0],
    muted: false,
    frozen: false, // screenshot mode: the clock and animations stand still
    frozenNow: 0,
  };

  let canvas = null;
  let ctx = null;
  let lastFrameMs = 0;

  // --- scoring ----------------------------------------------------------
  const POINTS_PER_FIND = 100;
  const TIME_BONUS_PER_SECOND = 5;
  const WRONG_CLICK_SECONDS = 5;
  const HINT_SECONDS = 10;
  const HINTS_PER_LEVEL = 3;

  function currentScene() {
    return SCENES[state.levelIndex];
  }

  function startLevel(index) {
    state.levelIndex = index;
    state.foundIds = new Set();
    state.timeLeft = currentScene().timeLimit;
    state.levelScore = 0;
    state.mistakes = 0;
    state.hintsLeft = HINTS_PER_LEVEL;
    state.hint = null;
    state.wrongMarks = [];
    state.mode = 'playing';
    lastFrameMs = performance.now();
  }

  function starsForLevel() {
    if (state.mistakes === 0 && state.hintsLeft === HINTS_PER_LEVEL) return 3;
    if (state.mistakes <= 2) return 2;
    return 1;
  }

  function finishLevel() {
    const timeBonus = Math.ceil(state.timeLeft) * TIME_BONUS_PER_SECOND;
    state.levelScore = state.foundIds.size * POINTS_PER_FIND + timeBonus;
    state.totalScore += state.levelScore;
    state.bestScore = Math.max(state.bestScore, state.totalScore);
    state.levelStars[state.levelIndex] = Math.max(
      state.levelStars[state.levelIndex], starsForLevel());
    TwinAudio.levelClear();
    state.mode = 'levelComplete';
  }

  function finishGame() {
    TwinAudio.gameWin();
    state.mode = 'gameComplete';
  }

  // --- input ------------------------------------------------------------
  function panelAt(px, py) {
    // Returns { side, sx, sy } for a canvas point inside a picture panel.
    if (py >= Layout.panelY && py < Layout.panelY + Layout.panelH) {
      if (px >= Layout.leftX && px < Layout.leftX + Layout.panelW) {
        return { side: 'left', sx: px - Layout.leftX, sy: py - Layout.panelY };
      }
      if (px >= Layout.rightX && px < Layout.rightX + Layout.panelW) {
        return { side: 'right', sx: px - Layout.rightX, sy: py - Layout.panelY };
      }
    }
    return null;
  }

  function nearestUnfound(sx, sy) {
    let best = null;
    let bestDist = Infinity;
    for (const d of currentScene().differences) {
      if (state.foundIds.has(d.id)) continue;
      const dist = Math.hypot(d.x - sx, d.y - sy);
      if (dist <= d.r + 6 && dist < bestDist) {
        best = d;
        bestDist = dist;
      }
    }
    return best;
  }

  function clickPanel(px, py, nowMs) {
    const hit = panelAt(px, py);
    if (!hit) return false;
    const d = nearestUnfound(hit.sx, hit.sy);
    if (d) {
      state.foundIds.add(d.id);
      state.levelScore += POINTS_PER_FIND;
      TwinAudio.found();
      if (state.foundIds.size === currentScene().differences.length) {
        finishLevel();
      }
      return true;
    }
    // Wrong click: a red X, a buzz, five seconds off the clock.
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_CLICK_SECONDS);
    state.wrongMarks.push({ x: px, y: py, at: nowMs });
    TwinAudio.wrong();
    return false;
  }

  function useHint(nowMs) {
    if (state.mode !== 'playing' || state.hintsLeft <= 0) return;
    const remaining = currentScene().differences.filter((d) => !state.foundIds.has(d.id));
    if (remaining.length === 0) return;
    const pick = remaining[Math.floor(Math.random() * remaining.length)];
    state.hintsLeft -= 1;
    state.timeLeft = Math.max(0, state.timeLeft - HINT_SECONDS);
    state.hint = { id: pick.id, until: nowMs + 3000 };
    TwinAudio.hint();
  }

  function buttonAt(px, py) {
    for (const id of Object.keys(ButtonRects)) {
      const r = ButtonRects[id];
      if (!r.enabled) continue;
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return id;
    }
    return null;
  }

  function handleClick(px, py, nowMs) {
    TwinAudio.unlock();
    if (state.mode === 'title') {
      const btn = buttonAt(px, py);
      if (btn && btn.startsWith('level')) {
        TwinAudio.tick();
        startLevel(Number(btn.slice(5)) - 1);
      }
      return;
    }
    if (state.mode === 'playing') {
      const btn = buttonAt(px, py);
      if (btn === 'hint') { useHint(nowMs); return; }
      if (btn === 'restart') { TwinAudio.tick(); startLevel(state.levelIndex); return; }
      if (btn === 'levels') { TwinAudio.tick(); state.mode = 'title'; return; }
      if (btn === 'sound') { setMuted(!state.muted); return; }
      if (btn === 'pause') { state.mode = 'paused'; TwinAudio.tick(); return; }
      clickPanel(px, py, nowMs);
      return;
    }
    if (state.mode === 'paused') {
      const btn = buttonAt(px, py);
      if (btn === 'pause') { state.mode = 'playing'; lastFrameMs = performance.now(); }
      return;
    }
    if (state.mode === 'levelComplete') {
      const btn = buttonAt(px, py);
      if (btn === 'next') {
        TwinAudio.tick();
        if (state.levelIndex + 1 < SCENES.length) startLevel(state.levelIndex + 1);
        else finishGame();
      } else if (btn === 'replay') {
        TwinAudio.tick();
        startLevel(state.levelIndex);
      } else if (btn === 'levels') {
        TwinAudio.tick();
        state.mode = 'title';
      }
      return;
    }
    if (state.mode === 'gameComplete') {
      const btn = buttonAt(px, py);
      if (btn === 'again') { TwinAudio.tick(); state.totalScore = 0; startLevel(0); }
      else if (btn === 'levels') { TwinAudio.tick(); state.mode = 'title'; }
      return;
    }
    if (state.mode === 'timeUp') {
      const btn = buttonAt(px, py);
      if (btn === 'retry') { TwinAudio.tick(); startLevel(state.levelIndex); }
      else if (btn === 'levels') { TwinAudio.tick(); state.mode = 'title'; }
    }
  }

  function setMuted(m) {
    state.muted = m;
    TwinAudio.setMuted(m);
    TwinAudio.tick();
  }

  function handleKey(key) {
    const k = key.toLowerCase();
    if (k === 'm') { setMuted(!state.muted); return; }
    if (state.mode === 'title') {
      if (k === '1' || k === '2' || k === '3') startLevel(Number(k) - 1);
      return;
    }
    if (state.mode === 'playing') {
      if (k === 'h') useHint(performance.now());
      else if (k === 'r') startLevel(state.levelIndex);
      else if (k === 'p' || k === 'escape') state.mode = 'paused';
      else if (k === 'l') state.mode = 'title';
      return;
    }
    if (state.mode === 'paused') {
      if (k === 'p' || k === 'escape') { state.mode = 'playing'; lastFrameMs = performance.now(); }
      return;
    }
    if (state.mode === 'levelComplete') {
      if (k === 'n') {
        if (state.levelIndex + 1 < SCENES.length) startLevel(state.levelIndex + 1);
        else finishGame();
      } else if (k === 'r') startLevel(state.levelIndex);
      else if (k === 'l') state.mode = 'title';
      return;
    }
    if (state.mode === 'gameComplete') {
      if (k === 'r') { state.totalScore = 0; startLevel(0); }
      else if (k === 'l') state.mode = 'title';
      return;
    }
    if (state.mode === 'timeUp') {
      if (k === 'r') startLevel(state.levelIndex);
      else if (k === 'l') state.mode = 'title';
    }
  }

  // --- frame loop -------------------------------------------------------
  function nowMs() {
    return state.frozen ? state.frozenNow : performance.now();
  }

  function tick(now) {
    const dt = state.frozen ? 0 : Math.min(0.1, (now - lastFrameMs) / 1000);
    lastFrameMs = now;
    if (state.mode === 'playing' && !state.frozen) {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.mode = 'timeUp';
        TwinAudio.wrong();
      }
    }
    // Expire stale wrong-click marks.
    const t = nowMs();
    state.wrongMarks = state.wrongMarks.filter((m) => t - m.at < 700);
    if (state.hint && state.hint.until <= t) state.hint = null;
    render(t);
    requestAnimationFrame(tick);
  }

  function render(t) {
    // Play-screen backdrop.
    const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    g.addColorStop(0, '#241a33');
    g.addColorStop(1, '#171021');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (state.mode === 'title') {
      drawTitleScreen(ctx, state, t);
      return;
    }
    if (state.mode === 'levelComplete') { drawLevelComplete(ctx, state); return; }
    if (state.mode === 'gameComplete') { drawGameComplete(ctx, state); return; }
    if (state.mode === 'timeUp') { drawTimeUp(ctx, state); return; }

    const scene = currentScene();
    drawHeader(ctx, state);
    drawTimerBar(ctx, state);
    drawPanelFrame(ctx, Layout.leftX, Layout.panelY, 'PICTURE A');
    drawPanelFrame(ctx, Layout.rightX, Layout.panelY, 'PICTURE B');
    drawPanel(ctx, scene, 'left', Layout.leftX, Layout.panelY, state.foundIds, state.hint, t);
    drawPanel(ctx, scene, 'right', Layout.rightX, Layout.panelY, state.foundIds, state.hint, t);
    for (const m of state.wrongMarks) drawWrongMark(ctx, m.x, m.y, t - m.at);
    drawRemainingCounter(ctx, state);
    drawFoundChips(ctx, state);
    drawButtons(ctx, state);
    if (state.mode === 'paused') drawPaused(ctx, state);
  }

  // --- wiring -----------------------------------------------------------
  function toCanvasCoords(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (VIEW_W / rect.width),
      y: (ev.clientY - rect.top) * (VIEW_H / rect.height),
    };
  }

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;

    canvas.addEventListener('click', (ev) => {
      const p = toCanvasCoords(ev);
      handleClick(p.x, p.y, performance.now());
    });
    canvas.addEventListener('mousemove', (ev) => {
      const p = toCanvasCoords(ev);
      state.hoverPos = p;
      const hit = panelAt(p.x, p.y);
      state.hoverPanel = hit ? hit.side : null;
      canvas.style.cursor = hit ? 'crosshair' : 'default';
      if (state.mode === 'title') {
        state.hoverCard = 0;
        for (let n = 1; n <= 3; n++) {
          const r = ButtonRects['level' + n];
          if (r && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h) {
            state.hoverCard = n;
          }
        }
      }
    });
    window.addEventListener('keydown', (ev) => {
      if (ev.key === ' ' || ev.key.startsWith('Arrow')) ev.preventDefault();
      handleKey(ev.key);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.mode === 'playing') state.mode = 'paused';
    });
    lastFrameMs = performance.now();
    requestAnimationFrame(tick);
  }

  // --- deterministic states for screenshots and self-test --------------
  // shots.js calls this: it puts the game into an exact, frozen state so a
  // screenshot shows a real render of the game's own code at a chosen moment.
  function applyShot(shot) {
    state.frozen = true;
    state.frozenNow = 120000; // fixed clock so pulses and glows never move
    if (shot === 'cover') {
      startLevel(0);
      state.foundIds = new Set(['gull', 'sail', 'buoy']);
      state.timeLeft = 96;
      state.levelScore = 300;
      state.totalScore = 300;
      state.bestScore = 300;
      state.mode = 'playing';
    } else if (shot === 'market') {
      startLevel(1);
      state.foundIds = new Set(['lantern', 'tail', 'crater', 'fish']);
      state.timeLeft = 121;
      state.levelScore = 400;
      state.totalScore = 400;
      state.bestScore = 400;
      state.mode = 'playing';
    } else if (shot === 'camp') {
      startLevel(2);
      state.foundIds = new Set(['owl-eyes', 'tent-flag', 'mushroom', 'flame', 'bird']);
      state.timeLeft = 154;
      state.levelScore = 500;
      state.totalScore = 500;
      state.bestScore = 500;
      state.mode = 'playing';
    } else if (shot === 'win') {
      startLevel(0);
      state.foundIds = new Set(SCENES[0].differences.map((d) => d.id));
      state.timeLeft = 87;
      state.levelScore = 700 + 87 * TIME_BONUS_PER_SECOND;
      state.totalScore = state.levelScore;
      state.levelStars[0] = 3;
      state.mode = 'levelComplete';
    }
    render(state.frozenNow);
  }

  // Public surface for shots.js, main.js and the self-test.
  return {
    state,
    init,
    startLevel,
    handleClick,
    handleKey,
    clickPanel,
    useHint,
    applyShot,
    currentScene,
  };
})();
