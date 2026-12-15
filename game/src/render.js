// render.js — everything Twin Scenes draws: the two picture panels, the gold
// find-markers, the HUD (timer, score, remaining counter), the buttons, and
// the title / level-complete / win / pause screens. One canvas, 1280x800,
// drawn fresh every animation frame. No images, no fonts from the network.

'use strict';

const VIEW_W = 1280;
const VIEW_H = 800;

// Fixed layout of the play screen.
const Layout = {
  headerY: 18,
  timerY: 72,
  timerH: 10,
  captionY: 92,
  panelY: 112,
  panelW: 560,
  panelH: 400,
  leftX: 40,
  rightX: 680,
  chipsY: 534,
  buttonsY: 606,
  buttonH: 44,
  footerY: 690,
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawPanelFrame(ctx, x, y, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x - 4, y - 4, Layout.panelW + 8, Layout.panelH + 8, 12);
  ctx.fillStyle = '#fff8ea';
  ctx.fill();
  ctx.restore();
  text(ctx, label, x, Layout.captionY + 4, '600 15px system-ui, sans-serif', '#8a7a5c', 'left');
}

// Draw one picture panel: the scene base, then that side's version of each
// difference, then gold rings on the differences already found.
function drawPanel(ctx, scene, variant, x, y, foundIds, hint, nowMs) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, Layout.panelW, Layout.panelH);
  ctx.clip();
  ctx.translate(x, y);
  scene.drawBase(ctx);
  for (const d of scene.differences) {
    const draw = variant === 'left' ? d.drawLeft : d.drawRight;
    if (draw) draw(ctx);
  }
  ctx.restore();

  // Gold markers on found differences, drawn on top of the frame.
  for (const d of scene.differences) {
    if (!foundIds.has(d.id)) continue;
    drawFoundMarker(ctx, x + d.x, y + d.y, d.r + 8);
  }

  // Hint pulse: a breathing ring around the hinted difference, both panels.
  if (hint && hint.until > nowMs) {
    const d = scene.differences.find((dd) => dd.id === hint.id);
    if (d) {
      const pulse = 1 + 0.12 * Math.sin(nowMs / 160);
      ctx.save();
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(nowMs / 160);
      ctx.beginPath();
      ctx.arc(x + d.x, y + d.y, (d.r + 12) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffb13c';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawFoundMarker(ctx, x, y, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#f5a623';
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(245,166,35,0.8)';
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.arc(x, y, r - 7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(245,166,35,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Check mark.
  ctx.beginPath();
  ctx.moveTo(x - r * 0.42, y);
  ctx.lineTo(x - r * 0.12, y + r * 0.34);
  ctx.lineTo(x + r * 0.46, y - r * 0.34);
  ctx.strokeStyle = '#f5a623';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawWrongMark(ctx, x, y, ageMs) {
  const alpha = Math.max(0, 1 - ageMs / 600);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 12);
  ctx.lineTo(x + 12, y + 12);
  ctx.moveTo(x + 12, y - 12);
  ctx.lineTo(x - 12, y + 12);
  ctx.strokeStyle = '#e23c2e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawHeader(ctx, state) {
  text(ctx, 'TWIN SCENES', 40, 36, '800 30px system-ui, sans-serif', '#f5ead0', 'left');
  text(ctx, 'spot the difference', 40, 58, '400 13px system-ui, sans-serif', '#c9b896', 'left');
  const scene = SCENES[state.levelIndex];
  text(ctx, 'LEVEL ' + (state.levelIndex + 1) + '  ·  ' + scene.name.toUpperCase(), 640, 36,
    '700 17px system-ui, sans-serif', '#ffe9a8', 'center');
  text(ctx, scene.intro, 640, 58, '400 13px system-ui, sans-serif', '#c9b896', 'center');
  text(ctx, 'SCORE  ' + state.totalScore, 1240, 40, '800 24px system-ui, sans-serif', '#ffe9a8', 'right');
  text(ctx, 'best ' + state.bestScore, 1240, 62, '400 13px system-ui, sans-serif', '#c9b896', 'right');
}

function drawTimerBar(ctx, state) {
  const scene = SCENES[state.levelIndex];
  const frac = Math.max(0, state.timeLeft / scene.timeLimit);
  roundRect(ctx, 40, Layout.timerY, 1200, Layout.timerH, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  const w = 1200 * frac;
  const grad = ctx.createLinearGradient(40, 0, 1240, 0);
  grad.addColorStop(0, frac > 0.25 ? '#7fd08a' : '#e2543e');
  grad.addColorStop(1, frac > 0.25 ? '#4a9d5c' : '#b03024');
  roundRect(ctx, 40, Layout.timerY, Math.max(w, 10), Layout.timerH, 5);
  ctx.fillStyle = grad;
  ctx.fill();
  const secs = Math.ceil(state.timeLeft);
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, '0');
  text(ctx, mm + ':' + ss, 640, Layout.timerY + Layout.timerH + 14,
    '700 15px system-ui, sans-serif', frac > 0.25 ? '#f5ead0' : '#ff8a7a', 'center');
}

// ---------- play-screen footer: counter, found chips, buttons ----------

function drawRemainingCounter(ctx, state) {
  const scene = SCENES[state.levelIndex];
  const remaining = scene.differences.length - state.foundIds.size;
  const cx = 640;
  const cy = Layout.chipsY + 14;
  roundRect(ctx, cx - 190, cy - 22, 380, 44, 22);
  ctx.fillStyle = remaining === 0 ? '#2a7a3c' : '#3a2f4d';
  ctx.fill();
  ctx.strokeStyle = remaining === 0 ? '#7fd08a' : '#8a7a5c';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Little magnifier icon.
  ctx.beginPath();
  ctx.arc(cx - 160, cy, 10, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 152, cy + 8);
  ctx.lineTo(cx - 144, cy + 16);
  ctx.stroke();
  const label = remaining === 0
    ? 'ALL DIFFERENCES FOUND!'
    : remaining + ' DIFFERENCE' + (remaining === 1 ? '' : 'S') + ' REMAINING';
  text(ctx, label, cx + 6, cy, '800 19px system-ui, sans-serif', '#ffe9a8', 'center');
}

function drawFoundChips(ctx, state) {
  const scene = SCENES[state.levelIndex];
  let x = 40;
  const y = Layout.chipsY + 52;
  text(ctx, 'FOUND:', x, y, '700 13px system-ui, sans-serif', '#c9b896', 'left');
  x += 62;
  for (const d of scene.differences) {
    if (!state.foundIds.has(d.id)) continue;
    ctx.font = '600 13px system-ui, sans-serif';
    const tw = ctx.measureText(d.label).width + 24;
    roundRect(ctx, x, y - 13, tw, 26, 13);
    ctx.fillStyle = 'rgba(245,166,35,0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(245,166,35,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, '✓ ' + d.label, x + 12, y, '600 13px system-ui, sans-serif', '#ffd166', 'left');
    x += tw + 8;
  }
  if (state.foundIds.size === 0) {
    text(ctx, 'nothing yet — click a difference in either picture', x, y,
      'italic 13px system-ui, sans-serif', '#8a7a5c', 'left');
  }
}

// Buttons are drawn here and hit-tested in game.js against ButtonRects.
const ButtonRects = {};

function drawButton(ctx, id, label, x, y, w, enabled, accent) {
  roundRect(ctx, x, y, w, Layout.buttonH, 10);
  ctx.fillStyle = enabled ? (accent ? '#f5a623' : '#4a3a5e') : '#33302e';
  ctx.fill();
  ctx.strokeStyle = enabled ? (accent ? '#ffd166' : '#8a7a5c') : '#55504a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + Layout.buttonH / 2 + 1,
    '700 15px system-ui, sans-serif', enabled ? (accent ? '#2e2140' : '#f5ead0') : '#8a8578', 'center');
  ButtonRects[id] = { x, y, w, h: Layout.buttonH, enabled };
}

function drawButtons(ctx, state) {
  const y = Layout.buttonsY;
  drawButton(ctx, 'hint', 'HINT  (H)  ·  ' + state.hintsLeft + ' left', 40, y, 220,
    state.hintsLeft > 0 && state.mode === 'playing', true);
  drawButton(ctx, 'restart', 'RESTART LEVEL  (R)', 276, y, 220, true, false);
  drawButton(ctx, 'levels', 'LEVELS  (L)', 512, y, 180, true, false);
  drawButton(ctx, 'sound', state.muted ? 'SOUND OFF  (M)' : 'SOUND ON  (M)', 708, y, 180, true, false);
  drawButton(ctx, 'pause', state.mode === 'paused' ? 'RESUME  (P)' : 'PAUSE  (P)', 904, y, 180, true, false);
  text(ctx, 'Click a difference in either picture  ·  H hint  ·  R restart  ·  P pause  ·  M sound',
    640, Layout.footerY, '400 13px system-ui, sans-serif', '#8a7a5c', 'center');
}

// ---------- full screens ----------

function drawTitleScreen(ctx, state, nowMs) {
  drawBackdrop(ctx, nowMs);
  text(ctx, 'TWIN SCENES', 640, 150, '800 64px system-ui, sans-serif', '#f5ead0', 'center');
  text(ctx, 'S P O T   T H E   D I F F E R E N C E', 640, 205,
    '700 22px system-ui, sans-serif', '#f5a623', 'center');
  text(ctx, 'Two pictures. One is lying. Find every difference before the clock runs out.',
    640, 250, '400 17px system-ui, sans-serif', '#c9b896', 'center');

  const cards = [
    { n: 1, name: 'Harbour at Dawn', diffs: 7, time: '2:30', x: 190 },
    { n: 2, name: 'Night Market', diffs: 8, time: '3:00', x: 490 },
    { n: 3, name: 'Forest Camp', diffs: 10, time: '3:30', x: 790 },
  ];
  for (const c of cards) {
    const hover = state.hoverCard === c.n;
    roundRect(ctx, c.x, 300, 260, 190, 16);
    ctx.fillStyle = hover ? '#4a3a5e' : '#3a2f4d';
    ctx.fill();
    ctx.strokeStyle = hover ? '#f5a623' : '#8a7a5c';
    ctx.lineWidth = hover ? 3 : 1.5;
    ctx.stroke();
    text(ctx, 'LEVEL ' + c.n, c.x + 130, 340, '800 15px system-ui, sans-serif', '#f5a623', 'center');
    text(ctx, c.name, c.x + 130, 380, '700 20px system-ui, sans-serif', '#f5ead0', 'center');
    text(ctx, c.diffs + ' differences  ·  ' + c.time, c.x + 130, 416,
      '400 15px system-ui, sans-serif', '#c9b896', 'center');
    text(ctx, state.levelStars[c.n - 1] > 0 ? '★'.repeat(state.levelStars[c.n - 1]) : 'not played yet',
      c.x + 130, 452, '700 16px system-ui, sans-serif', '#ffd166', 'center');
    ButtonRects['level' + c.n] = { x: c.x, y: 300, w: 260, h: 190, enabled: true };
  }
  text(ctx, 'Click a level card, or press 1, 2 or 3  ·  Hints cost 10 seconds  ·  A wrong click costs 5 seconds',
    640, 560, '400 15px system-ui, sans-serif', '#8a7a5c', 'center');
  text(ctx, 'Best score: ' + state.bestScore + '   ·   All art drawn in code — 25 differences hiding across 3 scenes',
    640, 596, '400 14px system-ui, sans-serif', '#8a7a5c', 'center');
}

// Gold, teal and red confetti for the celebration screens. Fixed positions
// (never Math.random) so the win screenshot is deterministic.
function drawConfetti(ctx) {
  const pieces = [
    [90, 70, '#f5a623'], [180, 110, '#2a9d8f'], [260, 60, '#e2543e'],
    [360, 100, '#ffd166'], [470, 65, '#f5a623'], [590, 110, '#e2543e'],
    [700, 60, '#2a9d8f'], [820, 105, '#ffd166'], [920, 65, '#f5a623'],
    [1030, 100, '#e2543e'], [1130, 70, '#2a9d8f'], [1210, 115, '#ffd166'],
    [120, 520, '#e2543e'], [200, 640, '#ffd166'], [300, 720, '#2a9d8f'],
    [380, 580, '#f5a623'], [900, 540, '#ffd166'], [1000, 660, '#e2543e'],
    [1100, 580, '#2a9d8f'], [1190, 700, '#f5a623'], [150, 740, '#2a9d8f'],
    [1150, 520, '#ffd166'],
  ];
  ctx.save();
  for (const [x, y, color] of pieces) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((x * 7 + y * 3) % 60 * Math.PI / 180);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(-4, -2, 8, 5);
    ctx.restore();
  }
  ctx.restore();
}

function drawBackdrop(ctx, nowMs) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#241a33');
  g.addColorStop(1, '#171021');
  rect(ctx, 0, 0, VIEW_W, VIEW_H, g);
  // Drifting dust motes for a living backdrop.
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + nowMs * 0.008 * (1 + (i % 3))) % VIEW_W;
    const y = (i * 97) % VIEW_H;
    ctx.globalAlpha = 0.10 + (i % 4) * 0.04;
    circle(ctx, x, y, 2 + (i % 3), '#ffe9a8');
  }
  ctx.restore();
}

function drawLevelComplete(ctx, state) {
  drawBackdrop(ctx, 0);
  drawConfetti(ctx);
  const scene = SCENES[state.levelIndex];
  text(ctx, 'LEVEL COMPLETE', 640, 190, '800 52px system-ui, sans-serif', '#f5ead0', 'center');
  text(ctx, scene.name + '  ·  all ' + scene.differences.length + ' differences found',
    640, 245, '400 18px system-ui, sans-serif', '#c9b896', 'center');
  const stars = state.levelStars[state.levelIndex];
  text(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 320,
    '400 56px system-ui, sans-serif', '#ffd166', 'center');
  text(ctx, 'Level score  ' + state.levelScore + '     ·     Total  ' + state.totalScore,
    640, 400, '700 22px system-ui, sans-serif', '#ffe9a8', 'center');
  text(ctx, 'Time left ' + Math.ceil(state.timeLeft) + 's  ·  Mistakes ' + state.mistakes +
    '  ·  Hints used ' + (3 - state.hintsLeft),
    640, 440, '400 16px system-ui, sans-serif', '#c9b896', 'center');
  const next = state.levelIndex + 1 < SCENES.length;
  drawButton(ctx, 'next', next ? 'NEXT LEVEL  (N)' : 'SEE RESULTS  (N)', 490, 500, 300, true, true);
  drawButton(ctx, 'replay', 'REPLAY LEVEL  (R)', 490, 560, 300, true, false);
  drawButton(ctx, 'levels', 'LEVEL SELECT  (L)', 490, 620, 300, true, false);
}

function drawGameComplete(ctx, state) {
  drawBackdrop(ctx, 0);
  drawConfetti(ctx);
  text(ctx, 'YOU FOUND THEM ALL!', 640, 170, '800 52px system-ui, sans-serif', '#f5ead0', 'center');
  text(ctx, 'Every difference across all three scenes — harbour, market and camp.',
    640, 225, '400 18px system-ui, sans-serif', '#c9b896', 'center');
  text(ctx, '★'.repeat(3), 640, 300, '400 56px system-ui, sans-serif', '#ffd166', 'center');
  text(ctx, 'FINAL SCORE  ' + state.totalScore, 640, 390,
    '800 30px system-ui, sans-serif', '#ffe9a8', 'center');
  const lines = SCENES.map((s, i) =>
    'Level ' + (i + 1) + ' ' + s.name + ' — ' + '★'.repeat(state.levelStars[i]));
  lines.forEach((line, i) => {
    text(ctx, line, 640, 440 + i * 32, '600 17px system-ui, sans-serif', '#c9b896', 'center');
  });
  drawButton(ctx, 'again', 'PLAY AGAIN  (R)', 490, 560, 300, true, true);
  drawButton(ctx, 'levels', 'LEVEL SELECT  (L)', 490, 620, 300, true, false);
}

function drawPaused(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,28,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  text(ctx, 'PAUSED', 640, 340, '800 56px system-ui, sans-serif', '#f5ead0', 'center');
  text(ctx, 'Press P or click Resume to keep hunting', 640, 400,
    '400 17px system-ui, sans-serif', '#c9b896', 'center');
}

function drawTimeUp(ctx, state) {
  drawBackdrop(ctx, 0);
  const scene = SCENES[state.levelIndex];
  const remaining = scene.differences.length - state.foundIds.size;
  text(ctx, "TIME'S UP", 640, 200, '800 56px system-ui, sans-serif', '#ff8a7a', 'center');
  text(ctx, 'You found ' + state.foundIds.size + ' of ' + scene.differences.length +
    ' differences in ' + scene.name + ' — ' + remaining + ' still hiding.',
    640, 260, '400 18px system-ui, sans-serif', '#c9b896', 'center');
  drawButton(ctx, 'retry', 'TRY AGAIN  (R)', 490, 340, 300, true, true);
  drawButton(ctx, 'levels', 'LEVEL SELECT  (L)', 490, 400, 300, true, false);
}
