// scenes.js — the three spot-the-difference scenes of Twin Scenes.
// Every scene is drawn procedurally on canvas: a shared base picture plus one
// small overlay per difference. The left panel draws each difference's
// drawLeft, the right panel its drawRight, so the two pictures are identical
// except for exactly the listed differences. All art is original, drawn here
// with canvas primitives; no image files, no network.
//
// Panel coordinate space: 560 wide x 400 tall. A difference's x, y is its
// centre in that space and r is its click radius.

'use strict';

const PANEL_W = 560;
const PANEL_H = 400;

// ---------- tiny drawing helpers shared by the scenes ----------

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawGull(ctx, x, y, scale, color) {
  ctx.beginPath();
  ctx.moveTo(x - 9 * scale, y);
  ctx.quadraticCurveTo(x - 4 * scale, y - 7 * scale, x, y);
  ctx.quadraticCurveTo(x + 4 * scale, y - 7 * scale, x + 9 * scale, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2 * scale;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function drawCloud(ctx, x, y, scale, color) {
  circle(ctx, x, y, 16 * scale, color);
  circle(ctx, x + 16 * scale, y + 3 * scale, 13 * scale, color);
  circle(ctx, x - 16 * scale, y + 4 * scale, 12 * scale, color);
  rect(ctx, x - 26 * scale, y + 2 * scale, 52 * scale, 12 * scale, color);
}

function drawStar4(ctx, x, y, r, color) {
  poly(ctx, [
    [x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y],
    [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28],
    [x - r, y], [x - r * 0.28, y - r * 0.28],
  ], color);
}

function drawTree(ctx, x, y, s, trunk, leaf) {
  rect(ctx, x - 4 * s, y - 26 * s, 8 * s, 26 * s, trunk);
  poly(ctx, [[x, y - 78 * s], [x - 26 * s, y - 22 * s], [x + 26 * s, y - 22 * s]], leaf);
  poly(ctx, [[x, y - 62 * s], [x - 20 * s, y - 14 * s], [x + 20 * s, y - 14 * s]], leaf);
  poly(ctx, [[x, y - 46 * s], [x - 14 * s, y - 6 * s], [x + 14 * s, y - 6 * s]], leaf);
}

// ---------- SCENE 1: Harbour at Dawn (7 differences, 150 seconds) ----------

function drawHarbourBase(ctx) {
  // Sky: dawn gradient.
  const sky = ctx.createLinearGradient(0, 0, 0, 240);
  sky.addColorStop(0, '#ffe9b8');
  sky.addColorStop(0.55, '#ffd9a0');
  sky.addColorStop(1, '#ffb98a');
  rect(ctx, 0, 0, PANEL_W, 240, sky);

  // Sun with a strong amber core and short rays, so it reads as a sun
  // against the pale dawn sky instead of washing out into a hollow ring.
  circle(ctx, 80, 70, 48, 'rgba(255, 190, 60, 0.35)');
  circle(ctx, 80, 70, 36, '#ffb52e');
  circle(ctx, 80, 70, 27, '#ff8f1f');
  circle(ctx, 80, 70, 18, '#ffd166');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    line(ctx, 80 + Math.cos(a) * 42, 70 + Math.sin(a) * 42,
      80 + Math.cos(a) * 52, 70 + Math.sin(a) * 52, '#ffcf5c', 3);
  }

  // Clouds.
  drawCloud(ctx, 280, 55, 1, 'rgba(255,255,255,0.92)');
  drawCloud(ctx, 430, 85, 0.8, 'rgba(255,255,255,0.85)');

  // Gulls that belong to both pictures.
  drawGull(ctx, 200, 90, 1, '#5a4632');
  drawGull(ctx, 320, 70, 0.9, '#5a4632');

  // Sea.
  const sea = ctx.createLinearGradient(0, 240, 0, 330);
  sea.addColorStop(0, '#7fc4d8');
  sea.addColorStop(1, '#4a90b8');
  rect(ctx, 0, 240, PANEL_W, 90, sea);
  line(ctx, 0, 240, PANEL_W, 240, '#eaf7ff', 2);
  // Gentle wave strokes.
  line(ctx, 60, 268, 120, 268, 'rgba(255,255,255,0.55)', 2);
  line(ctx, 220, 292, 290, 292, 'rgba(255,255,255,0.45)', 2);
  line(ctx, 420, 272, 490, 272, 'rgba(255,255,255,0.5)', 2);
  line(ctx, 150, 312, 230, 312, 'rgba(255,255,255,0.4)', 2);
  line(ctx, 200, 272, 260, 272, 'rgba(255,255,255,0.4)', 2);
  line(ctx, 480, 318, 540, 318, 'rgba(255,255,255,0.45)', 2);
  line(ctx, 250, 318, 310, 318, 'rgba(255,255,255,0.35)', 2);
  line(ctx, 330, 252, 380, 252, 'rgba(255,255,255,0.35)', 2);
  // Sun glitter on the water below the sun.
  line(ctx, 56, 286, 96, 286, 'rgba(255, 210, 100, 0.75)', 2);
  line(ctx, 66, 300, 106, 300, 'rgba(255, 210, 100, 0.6)', 2);
  line(ctx, 60, 316, 88, 316, 'rgba(255, 210, 100, 0.5)', 2);

  // Rocky point and lighthouse (tower body only; stripes are a difference).
  poly(ctx, [[440, 330], [500, 330], [512, 240], [428, 240]], '#8a7a68');
  poly(ctx, [[440, 330], [462, 330], [458, 240], [428, 240]], '#a08a76');
  line(ctx, 446, 250, 452, 322, 'rgba(255,255,255,0.25)', 2);
  rect(ctx, 452, 118, 36, 124, '#fdf6e3');
  rect(ctx, 448, 108, 44, 12, '#3a3a3a');
  circle(ctx, 470, 100, 12, '#ffe08a');
  rect(ctx, 466, 84, 8, 10, '#3a3a3a');

  // Little boat with a white hull (its sail is a difference).
  poly(ctx, [[118, 296], [168, 296], [158, 312], [128, 312]], '#7a4a2b');
  line(ctx, 143, 296, 143, 252, '#5a4632', 3);

  // Second boat, far away.
  poly(ctx, [[318, 306], [352, 306], [344, 316], [326, 316]], '#5a4632');
  poly(ctx, [[335, 306], [335, 282], [352, 306]], '#fff3d6');

  // Wooden pier from the left edge (its flag is a difference).
  rect(ctx, 0, 300, 210, 10, '#9a6b45');
  rect(ctx, 0, 310, 210, 4, '#7a4a2b');
  rect(ctx, 24, 310, 8, 26, '#6b4226');
  rect(ctx, 96, 310, 8, 26, '#6b4226');
  rect(ctx, 168, 310, 8, 26, '#6b4226');
  line(ctx, 40, 300, 40, 262, '#5a4632', 3);

  // Sand strip with shells, a starfish and seaweed tufts at the waterline.
  rect(ctx, 0, 330, PANEL_W, 70, '#f2d8a0');
  circle(ctx, 90, 352, 5, '#ff9db1');
  circle(ctx, 210, 372, 5, '#ffffff');
  circle(ctx, 330, 356, 5, '#ffb98a');
  circle(ctx, 520, 380, 5, '#ff9db1');
  circle(ctx, 280, 366, 5, '#ff9db1');
  circle(ctx, 430, 378, 5, '#ffffff');
  circle(ctx, 160, 356, 4, '#ffb13c');
  // Little starfish.
  drawStar4(ctx, 150, 372, 8, '#e8823a');
  drawStar4(ctx, 400, 352, 6, '#e8823a');
  // Seaweed tufts where the water meets the sand.
  line(ctx, 58, 336, 54, 326, '#3a7a4a', 2);
  line(ctx, 62, 336, 62, 324, '#4a9d5c', 2);
  line(ctx, 66, 336, 70, 326, '#3a7a4a', 2);
  line(ctx, 522, 338, 518, 328, '#3a7a4a', 2);
  line(ctx, 526, 338, 526, 326, '#4a9d5c', 2);
  line(ctx, 530, 338, 534, 328, '#3a7a4a', 2);
  line(ctx, 60, 388, 140, 388, 'rgba(180,140,80,0.5)', 2);
  line(ctx, 380, 388, 470, 388, 'rgba(180,140,80,0.5)', 2);
}

const SCENE_HARBOUR = {
  id: 'harbour',
  name: 'Harbour at Dawn',
  intro: 'A quiet harbour wakes up. Find 7 differences.',
  timeLimit: 150,
  drawBase: drawHarbourBase,
  differences: [
    {
      id: 'gull', label: 'an extra gull', x: 250, y: 120, r: 22,
      drawLeft: null,
      drawRight: (ctx) => drawGull(ctx, 250, 120, 1.1, '#5a4632'),
    },
    {
      id: 'sail', label: 'the sail changed colour', x: 140, y: 268, r: 28,
      drawLeft: (ctx) => poly(ctx, [[143, 254], [143, 296], [168, 296]], '#e2543e'),
      drawRight: (ctx) => poly(ctx, [[143, 254], [143, 296], [168, 296]], '#2a9d8f'),
    },
    {
      id: 'stripes', label: 'the lighthouse stripes', x: 470, y: 175, r: 30,
      drawLeft: (ctx) => {
        rect(ctx, 452, 140, 36, 12, '#e2543e');
        rect(ctx, 452, 172, 36, 12, '#e2543e');
        rect(ctx, 452, 204, 36, 12, '#e2543e');
      },
      drawRight: (ctx) => {
        rect(ctx, 452, 156, 36, 12, '#e2543e');
        rect(ctx, 452, 204, 36, 12, '#e2543e');
      },
    },
    {
      id: 'buoy', label: 'a missing buoy', x: 380, y: 290, r: 20,
      drawLeft: (ctx) => {
        circle(ctx, 380, 290, 9, '#ff5a3c');
        rect(ctx, 376, 276, 8, 8, '#ff5a3c');
      },
      drawRight: null,
    },
    {
      id: 'flag', label: 'the pier flag flipped', x: 40, y: 268, r: 22,
      drawLeft: (ctx) => poly(ctx, [[40, 262], [64, 270], [40, 278]], '#2a9d8f'),
      drawRight: (ctx) => poly(ctx, [[40, 262], [16, 270], [40, 278]], '#2a9d8f'),
    },
    {
      id: 'crab', label: 'a crab on the sand', x: 480, y: 362, r: 22,
      drawLeft: null,
      drawRight: (ctx) => {
        ellipse(ctx, 480, 362, 12, 8, '#e2543e');
        circle(ctx, 472, 354, 3, '#e2543e');
        circle(ctx, 488, 354, 3, '#e2543e');
        line(ctx, 468, 362, 456, 356, '#e2543e', 2);
        line(ctx, 468, 366, 456, 370, '#e2543e', 2);
        line(ctx, 492, 362, 504, 356, '#e2543e', 2);
        line(ctx, 492, 366, 504, 370, '#e2543e', 2);
      },
    },
    {
      id: 'fish', label: 'a jumping fish', x: 300, y: 252, r: 20,
      drawLeft: null,
      drawRight: (ctx) => {
        ellipse(ctx, 300, 252, 11, 6, '#5a7fa8');
        poly(ctx, [[310, 252], [318, 246], [318, 258]], '#5a7fa8');
        line(ctx, 288, 262, 312, 262, 'rgba(255,255,255,0.7)', 2);
      },
    },
  ],
};

function drawAwning(ctx, x, c1, c2) {
  // A striped awning band with a scalloped lower edge.
  for (let i = 0; i < 5; i++) {
    rect(ctx, x + 10 + i * 32, 148, 32, 18, i % 2 === 0 ? c1 : c2);
  }
  for (let i = 0; i < 5; i++) {
    circle(ctx, x + 16 + i * 32, 166, 12, i % 2 === 0 ? c1 : c2);
  }
}

// ---------- SCENE 2: Night Market (8 differences, 180 seconds) ----------

function drawMarketBase(ctx) {
  // Night sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, '#1b2340');
  sky.addColorStop(0.6, '#2c3a5e');
  sky.addColorStop(1, '#3a2f4d');
  rect(ctx, 0, 0, PANEL_W, 400, sky);
  drawStar4(ctx, 90, 46, 6, '#ffe9a8');
  drawStar4(ctx, 210, 30, 5, '#ffffff');
  drawStar4(ctx, 520, 120, 5, '#ffffff');
  drawStar4(ctx, 330, 90, 4, '#ffe9a8');

  // Moon (its crater is a difference).
  circle(ctx, 470, 60, 26, '#f7ead0');
  circle(ctx, 470, 60, 20, '#fdf6e3');

  // String lights swooping across the top.
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.quadraticCurveTo(280, 92, PANEL_W, 34);
  ctx.strokeStyle = '#0f1424';
  ctx.lineWidth = 2;
  ctx.stroke();
  const bulbXs = [40, 110, 180, 250, 320, 390, 460, 520];
  for (const bx of bulbXs) {
    const t = bx / PANEL_W;
    const yy = 30 + (92 - 30) * 2 * t * (1 - t) + (34 - 30) * t * t + 8;
    circle(ctx, bx, yy, 6, '#ffd166');
    circle(ctx, bx, yy, 3, '#fff3c4');
  }

  // Ground: cobbles, woven mats in front of the stalls, warm pools of
  // light under the string lights, and a fruit basket between the stalls.
  rect(ctx, 0, 330, PANEL_W, 70, '#241d33');
  line(ctx, 0, 330, PANEL_W, 330, '#4a3a5e', 2);
  ellipse(ctx, 150, 366, 110, 16, 'rgba(255, 209, 102, 0.08)');
  ellipse(ctx, 410, 366, 110, 16, 'rgba(255, 209, 102, 0.08)');
  rect(ctx, 70, 340, 160, 34, '#3a2a4d');
  rect(ctx, 70, 340, 160, 4, '#4a3a5e');
  rect(ctx, 330, 340, 160, 34, '#2a2a44');
  rect(ctx, 330, 340, 160, 4, '#4a3a5e');
  for (let i = 0; i < 9; i++) {
    ellipse(ctx, 30 + i * 62, 388, 12, 4, 'rgba(255,255,255,0.07)');
  }
  // Basket of fruit between the stalls.
  rect(ctx, 252, 352, 40, 22, '#6b4a2f');
  rect(ctx, 252, 352, 40, 5, '#4a3220');
  circle(ctx, 262, 348, 6, '#ff5a3c');
  circle(ctx, 274, 348, 6, '#ffb13c');
  circle(ctx, 282, 350, 6, '#ff5a3c');
  // A small paper lantern resting on the ground by the right stall.
  circle(ctx, 512, 366, 10, '#ff6b5e');
  rect(ctx, 506, 354, 12, 4, '#ffd166');

  // Left stall: striped awning (its colours are a difference), back wall
  // and counter.
  drawAwning(ctx, 60, '#e2543e', '#fdf6e3');
  rect(ctx, 60, 174, 180, 26, '#4e2f1e');
  rect(ctx, 60, 200, 180, 90, '#5e3a24');
  rect(ctx, 60, 200, 180, 6, '#3a2415');
  // Fruit crates on the counter.
  rect(ctx, 76, 252, 46, 26, '#8a6a45');
  rect(ctx, 132, 252, 46, 26, '#8a6a45');
  circle(ctx, 88, 248, 7, '#ff5a3c');
  circle(ctx, 104, 248, 7, '#ff5a3c');
  circle(ctx, 96, 240, 7, '#ff5a3c');
  circle(ctx, 144, 248, 7, '#ffb13c');
  circle(ctx, 160, 248, 7, '#ffb13c');

  // Right stall: teal awning, back wall and counter with a fish slab.
  drawAwning(ctx, 320, '#2a9d8f', '#fdf6e3');
  rect(ctx, 320, 174, 180, 26, '#1c332d');
  rect(ctx, 320, 200, 180, 90, '#23403a');
  rect(ctx, 320, 200, 180, 6, '#12261f');
  rect(ctx, 340, 252, 130, 26, '#3a5a50');
  ellipse(ctx, 405, 262, 46, 10, '#cfe8e2');

  // Paper lanterns hanging from the string lights.
  circle(ctx, 270, 120, 16, '#ff6b5e');
  line(ctx, 270, 104, 270, 70, '#0f1424', 2);
  rect(ctx, 262, 102, 16, 6, '#ffd166');
  circle(ctx, 300, 132, 12, '#ffd166');
  line(ctx, 300, 120, 300, 70, '#0f1424', 2);

  // Cat sitting on a crate by the left stall (its tail is a difference).
  // Warm grey-brown fur so the cat reads against the dark crate.
  rect(ctx, 196, 300, 52, 30, '#6b4a2f');
  ellipse(ctx, 222, 292, 16, 13, '#8a7a68');
  poly(ctx, [[210, 282], [214, 270], [218, 281]], '#8a7a68');
  poly(ctx, [[226, 281], [230, 270], [234, 282]], '#8a7a68');
  circle(ctx, 216, 290, 2, '#ffd166');
  circle(ctx, 228, 290, 2, '#ffd166');

  // Wall sign above the right stall (its emblem is a difference).
  rect(ctx, 380, 184, 64, 30, '#f2d8a0');
  line(ctx, 388, 199, 436, 199, '#5a4632', 2);
  line(ctx, 388, 207, 424, 207, '#5a4632', 2);
}

const SCENE_MARKET = {
  id: 'market',
  name: 'Night Market',
  intro: 'Lanterns, stalls and one sleepy cat. Find 8 differences.',
  timeLimit: 180,
  drawBase: drawMarketBase,
  differences: [
    {
      id: 'lantern', label: 'an extra lantern', x: 240, y: 110, r: 22,
      drawLeft: null,
      drawRight: (ctx) => {
        circle(ctx, 240, 110, 11, '#ff6b5e');
        line(ctx, 240, 99, 240, 69, '#0f1424', 2);
      },
    },
    {
      id: 'awning', label: 'the awning changed colour', x: 150, y: 162, r: 28,
      drawLeft: null,
      drawRight: (ctx) => drawAwning(ctx, 60, '#2a9d8f', '#fdf6e3'),
    },
    {
      id: 'apple', label: 'an apple went missing', x: 96, y: 240, r: 18,
      drawLeft: null,
      drawRight: (ctx) => {
        circle(ctx, 96, 240, 7, '#5e3a24');
      },
    },
    {
      id: 'tail', label: "the cat's tail", x: 238, y: 292, r: 22,
      drawLeft: (ctx) => {
        ctx.beginPath();
        ctx.moveTo(236, 296);
        ctx.quadraticCurveTo(252, 292, 250, 274);
        ctx.strokeStyle = '#8a7a68';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();
      },
      drawRight: (ctx) => {
        ctx.beginPath();
        ctx.moveTo(236, 296);
        ctx.quadraticCurveTo(250, 302, 252, 314);
        ctx.strokeStyle = '#8a7a68';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.stroke();
      },
    },
    {
      id: 'crater', label: 'a crater on the moon', x: 470, y: 60, r: 26,
      drawLeft: (ctx) => {
        circle(ctx, 462, 54, 5, '#e8d9b8');
        circle(ctx, 478, 68, 4, '#e8d9b8');
      },
      drawRight: null,
    },
    {
      id: 'bulb', label: 'a bulb went dark', x: 320, y: 70, r: 16,
      drawLeft: null,
      drawRight: (ctx) => {
        circle(ctx, 320, 70, 6, '#3a3a4a');
        circle(ctx, 320, 70, 3, '#22222e');
      },
    },
    {
      id: 'sign', label: 'the sign emblem changed', x: 412, y: 199, r: 20,
      drawLeft: (ctx) => drawStar4(ctx, 412, 192, 7, '#e2543e'),
      drawRight: (ctx) => {
        ctx.beginPath();
        ctx.arc(412, 192, 7, 0.4, Math.PI * 1.7);
        ctx.strokeStyle = '#2a9d8f';
        ctx.lineWidth = 3;
        ctx.stroke();
      },
    },
    {
      id: 'fish', label: 'a fish on the ice', x: 380, y: 262, r: 20,
      drawLeft: null,
      drawRight: (ctx) => {
        ellipse(ctx, 372, 262, 13, 6, '#2f5f8f');
        poly(ctx, [[384, 262], [392, 256], [392, 268]], '#2f5f8f');
        line(ctx, 366, 262, 378, 262, '#7fb2d8', 1);
      },
    },
  ],
};

// ---------- SCENE 3: Forest Camp (10 differences, 210 seconds) ----------

function drawCampBase(ctx) {
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 400);
  sky.addColorStop(0, '#2e2140');
  sky.addColorStop(0.6, '#4d2f4d');
  sky.addColorStop(1, '#7a4a3a');
  rect(ctx, 0, 0, PANEL_W, 400, sky);
  drawStar4(ctx, 180, 40, 5, '#ffffff');
  drawStar4(ctx, 350, 70, 4, '#ffe9a8');
  drawStar4(ctx, 500, 40, 5, '#ffffff');
  drawStar4(ctx, 250, 90, 4, '#ffffff');

  // Moon (its phase is a difference).
  circle(ctx, 80, 60, 24, '#f7ead0');

  // Mountains with a shaded face on each peak, snow caps, and tiny pines
  // along the ridge so the range reads as a landscape, not bare triangles.
  poly(ctx, [[0, 240], [120, 150], [240, 240]], '#3a2f4d');
  poly(ctx, [[120, 150], [240, 240], [180, 240]], '#2c2340');
  poly(ctx, [[180, 240], [320, 130], [460, 240]], '#2e2140');
  poly(ctx, [[320, 130], [460, 240], [390, 240]], '#241a33');
  poly(ctx, [[400, 240], [500, 160], [560, 240]], '#3a2f4d');
  poly(ctx, [[500, 160], [560, 240], [530, 240]], '#2c2340');
  poly(ctx, [[110, 162], [120, 150], [132, 164], [120, 170]], '#fdf6e3');
  poly(ctx, [[308, 144], [320, 130], [334, 146], [320, 152]], '#fdf6e3');
  drawTree(ctx, 150, 240, 0.32, '#1c2418', '#1f4d2e');
  drawTree(ctx, 255, 240, 0.28, '#1c2418', '#1f4d2e');
  drawTree(ctx, 470, 240, 0.3, '#1c2418', '#265c36');
  // Fireflies drifting over the dark sky.
  circle(ctx, 140, 110, 2, 'rgba(255, 240, 150, 0.9)');
  circle(ctx, 420, 90, 2, 'rgba(255, 240, 150, 0.8)');
  circle(ctx, 520, 120, 2, 'rgba(255, 240, 150, 0.9)');
  circle(ctx, 60, 200, 2, 'rgba(255, 240, 150, 0.7)');

  // Pines.
  drawTree(ctx, 60, 330, 1.1, '#4a3220', '#1f4d2e');
  drawTree(ctx, 500, 330, 1.2, '#4a3220', '#1f4d2e');
  drawTree(ctx, 530, 320, 0.9, '#4a3220', '#265c36');
  drawTree(ctx, 30, 320, 0.8, '#4a3220', '#265c36');

  // Ground with grass tufts, pebbles and two wildflowers.
  rect(ctx, 0, 330, PANEL_W, 70, '#2e3d24');
  line(ctx, 0, 330, PANEL_W, 330, '#1f2a18', 2);
  const tufts = [[40, 386], [90, 392], [180, 388], [330, 390], [440, 386], [520, 392], [300, 384]];
  for (const [tx, ty] of tufts) {
    line(ctx, tx - 5, ty, tx - 7, ty - 9, '#4a7a3a', 2);
    line(ctx, tx, ty, tx, ty - 11, '#5a8a42', 2);
    line(ctx, tx + 5, ty, tx + 7, ty - 9, '#4a7a3a', 2);
  }
  circle(ctx, 60, 352, 3, '#5a6a4a');
  circle(ctx, 360, 382, 3, '#5a6a4a');
  circle(ctx, 480, 352, 3, '#5a6a4a');
  circle(ctx, 340, 388, 3, '#ff9db1');
  circle(ctx, 480, 390, 3, '#ffd166');

  // Tent (its little flag is a difference).
  poly(ctx, [[210, 340], [280, 230], [350, 340]], '#e8823a');
  poly(ctx, [[258, 340], [280, 292], [302, 340]], '#5a4632');
  line(ctx, 280, 230, 280, 210, '#5a4632', 3);
  poly(ctx, [[210, 340], [258, 340], [280, 292]], '#c96a28');
  poly(ctx, [[302, 340], [350, 340], [280, 292]], '#f09a4d');

  // Backpack by the tent (its patch is a difference).
  rect(ctx, 138, 318, 34, 30, '#7a4a2b');
  rect(ctx, 138, 318, 34, 10, '#5a3220');
  line(ctx, 146, 318, 146, 310, '#5a3220', 3);
  line(ctx, 164, 318, 164, 310, '#5a3220', 3);

  // Log pile (its count is a difference).
  ellipse(ctx, 392, 358, 26, 12, '#6b4226');
  ellipse(ctx, 392, 350, 26, 12, '#8a5a35');
  circle(ctx, 380, 350, 7, '#d8b98a');
  circle(ctx, 404, 350, 7, '#d8b98a');

  // Campfire: stone ring and logs (flame height is a difference).
  circle(ctx, 262, 362, 6, '#8a7a68');
  circle(ctx, 298, 362, 6, '#8a7a68');
  circle(ctx, 280, 370, 6, '#8a7a68');
  line(ctx, 268, 362, 292, 362, '#5a3220', 5);
  line(ctx, 268, 360, 292, 364, '#7a4a2b', 4);
  circle(ctx, 280, 352, 22, 'rgba(255, 170, 60, 0.25)');

  // Mushrooms (an extra one is a difference).
  circle(ctx, 92, 372, 4, '#fdf6e3');
  poly(ctx, [[84, 372], [100, 372], [92, 358]], '#e2543e');
  circle(ctx, 88, 364, 2, '#ffffff');
  circle(ctx, 96, 367, 2, '#ffffff');

  // Owl on a branch (its eyes are a difference). Warm light-brown body so
  // the owl reads against the dark mountain behind it.
  line(ctx, 420, 170, 490, 160, '#4a3220', 5);
  ellipse(ctx, 452, 148, 16, 19, '#9a7a55');
  poly(ctx, [[440, 132], [444, 120], [448, 131]], '#9a7a55');
  poly(ctx, [[456, 131], [460, 120], [464, 132]], '#9a7a55');
  poly(ctx, [[450, 152], [454, 152], [452, 158]], '#ffb13c');

  // Lantern hanging from the branch.
  line(ctx, 488, 162, 488, 176, '#4a3220', 2);
  rect(ctx, 480, 176, 16, 20, '#2a2a2a');
  rect(ctx, 482, 178, 12, 16, '#ffd166');
}

const SCENE_CAMP = {
  id: 'camp',
  name: 'Forest Camp',
  intro: 'A campfire under the pines. Find 10 differences.',
  timeLimit: 210,
  drawBase: drawCampBase,
  differences: [
    {
      id: 'owl-eyes', label: "the owl's eyes", x: 452, y: 142, r: 20,
      drawLeft: (ctx) => {
        circle(ctx, 446, 142, 4, '#ffffff');
        circle(ctx, 458, 142, 4, '#ffffff');
        circle(ctx, 446, 142, 2, '#1a1a1a');
        circle(ctx, 458, 142, 2, '#1a1a1a');
      },
      drawRight: (ctx) => {
        line(ctx, 442, 142, 450, 142, '#1a1a1a', 2);
        line(ctx, 454, 142, 462, 142, '#1a1a1a', 2);
      },
    },
    {
      id: 'tent-flag', label: 'the tent flag', x: 280, y: 216, r: 16,
      drawLeft: (ctx) => poly(ctx, [[280, 210], [298, 216], [280, 222]], '#e2543e'),
      drawRight: (ctx) => poly(ctx, [[280, 210], [298, 216], [280, 222]], '#2a6db0'),
    },
    {
      id: 'mushroom', label: 'an extra mushroom', x: 122, y: 376, r: 16,
      drawLeft: null,
      drawRight: (ctx) => {
        circle(ctx, 122, 380, 3, '#fdf6e3');
        poly(ctx, [[116, 380], [128, 380], [122, 368]], '#e2543e');
      },
    },
    {
      id: 'logs', label: 'a log went missing', x: 392, y: 350, r: 22,
      drawLeft: (ctx) => {
        ellipse(ctx, 392, 342, 24, 10, '#8a5a35');
        circle(ctx, 380, 342, 6, '#d8b98a');
        circle(ctx, 404, 342, 6, '#d8b98a');
      },
      drawRight: null,
    },
    {
      id: 'star', label: 'a missing star', x: 300, y: 50, r: 12,
      drawLeft: (ctx) => drawStar4(ctx, 300, 50, 5, '#ffffff'),
      drawRight: null,
    },
    {
      id: 'patch', label: 'the backpack patch', x: 155, y: 332, r: 20,
      drawLeft: (ctx) => rect(ctx, 148, 326, 14, 12, '#ffd166'),
      drawRight: (ctx) => rect(ctx, 148, 326, 14, 12, '#8a5ec2'),
    },
    {
      id: 'flame', label: 'the campfire flame', x: 280, y: 344, r: 22,
      drawLeft: (ctx) => {
        poly(ctx, [[272, 362], [280, 322], [288, 362]], '#ff9a3c');
        poly(ctx, [[275, 362], [280, 338], [285, 362]], '#ffd166');
      },
      drawRight: (ctx) => {
        poly(ctx, [[272, 362], [280, 342], [288, 362]], '#ff9a3c');
        poly(ctx, [[275, 362], [280, 350], [285, 362]], '#ffd166');
      },
    },
    {
      id: 'moon', label: 'the moon changed phase', x: 80, y: 60, r: 24,
      drawLeft: (ctx) => {
        circle(ctx, 88, 60, 20, '#2e2140');
      },
      drawRight: null,
    },
    {
      id: 'bird', label: 'a bird on the branch', x: 200, y: 110, r: 16,
      drawLeft: null,
      drawRight: (ctx) => {
        ellipse(ctx, 200, 110, 13, 8, '#1f1a26');
        circle(ctx, 211, 105, 5, '#1f1a26');
        poly(ctx, [[207, 103], [211, 100], [214, 104]], '#ffb13c');
        line(ctx, 194, 112, 206, 106, '#1f1a26', 3);
        line(ctx, 196, 117, 201, 118, '#1f1a26', 2);
      },
    },
    {
      id: 'boot', label: 'a boot by the tent', x: 235, y: 372, r: 16,
      drawLeft: (ctx) => {
        rect(ctx, 228, 360, 12, 14, '#5a3220');
        rect(ctx, 228, 370, 20, 6, '#5a3220');
      },
      drawRight: null,
    },
  ],
};

// ---------- the set, in order ----------

const SCENES = [SCENE_HARBOUR, SCENE_MARKET, SCENE_CAMP];
