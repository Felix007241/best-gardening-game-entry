// Sunny Patch — drawing the garden.
// Everything visible on the canvas is drawn here from the state:
// sky and weather, soil beds, crops at each growth stage, pests,
// the watering can in hand, and harvest sparkles.

import { CROPS } from './config.js';
import { growthStage, isMature } from './logic.js';
import { seasonOf, weatherOf } from './state.js';

export const VIEW = {
  width: 880,
  height: 512,
  margin: 24,
  top: 8,
};

export function plotRect(state, index) {
  const cols = state.cols;
  const rows = state.rows;
  const areaW = VIEW.width - VIEW.margin * 2;
  const areaH = 376;
  const gap = 10;
  const w = (areaW - gap * (cols - 1)) / cols;
  const h = (areaH - gap * (rows - 1)) / rows;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    x: VIEW.margin + col * (w + gap),
    y: VIEW.top + 88 + row * (h + gap),
    w,
    h,
  };
}

export function plotAt(state, mx, my) {
  for (let i = 0; i < state.plots.length; i++) {
    const r = plotRect(state, i);
    if (mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, state) {
  const season = seasonOf(state);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.55, '#fdf6d8');
  grad.addColorStop(1, '#cdeba6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Sun and clouds for today's weather.
  const weather = weatherOf(state);
  ctx.fillStyle = '#ffd93b';
  ctx.beginPath();
  ctx.arc(VIEW.width - 90, 56, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 59, 0.5)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(VIEW.width - 90, 56, 40, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  const cloud = (cx, cy, s) => {
    ctx.beginPath();
    ctx.arc(cx, cy, 18 * s, 0, Math.PI * 2);
    ctx.arc(cx + 20 * s, cy - 6 * s, 14 * s, 0, Math.PI * 2);
    ctx.arc(cx + 40 * s, cy, 16 * s, 0, Math.PI * 2);
    ctx.fill();
  };
  cloud(120, 52, 1);
  cloud(420, 34, 0.7);
  if (weather.id === 'rain') {
    ctx.strokeStyle = '#7fb3d5';
    ctx.lineWidth = 3;
    for (let x = 100; x < 880; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, 84);
      ctx.lineTo(x - 8, 104);
      ctx.stroke();
    }
  }
}

function drawCrop(ctx, plot, rect) {
  const crop = CROPS[plot.crop];
  const stage = growthStage(plot);
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 14;
  const groundY = base;

  if (stage === 4) {
    // Withered: brown drooping stems.
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 14, groundY);
    ctx.quadraticCurveTo(cx - 22, groundY - 22, cx - 30, groundY - 14);
    ctx.moveTo(cx + 12, groundY);
    ctx.quadraticCurveTo(cx + 20, groundY - 26, cx + 30, groundY - 18);
    ctx.stroke();
    ctx.fillStyle = '#8a6d3b';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✕', cx, groundY - 26);
    return;
  }

  const h = [14, 26, 40, 52][stage];
  // Stem.
  ctx.strokeStyle = '#3f8f3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, groundY);
  ctx.lineTo(cx, groundY - h);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = crop.sproutColor;
  const leaf = (dx, dy, s) => {
    ctx.beginPath();
    ctx.ellipse(cx + dx, groundY - h + dy, 13 * s, 7 * s, dx > 0 ? 0.6 : -0.6, 0, Math.PI * 2);
    ctx.fill();
  };
  leaf(-12, 8, 0.7 + stage * 0.2);
  leaf(12, 6, 0.7 + stage * 0.2);
  if (stage >= 1) leaf(0, -6, 0.9);
  if (stage >= 2) {
    leaf(-14, -8, 1);
    leaf(14, -10, 1);
  }
  // Fruit on a mature crop.
  if (stage === 3) {
    ctx.fillStyle = crop.fruitColor;
    const fruit = [[-12, -14], [10, -20], [0, -30], [16, -4]];
    for (const [fx, fy] of fruit) {
      ctx.beginPath();
      ctx.arc(cx + fx, groundY - h + fy + 18, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(cx - 14, groundY - h + 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Growth pips under the plant.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(cx - 12 + i * 12, groundY + 6, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < stage + 1 ? '#2f7d2c' : 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(cx - 12 + i * 12, groundY + 6, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPest(ctx, rect, t) {
  const cx = rect.x + rect.w / 2 + Math.sin(t / 300) * 6;
  const cy = rect.y + 26;
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 9, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(cx - 4, cy - 2, 2, 0, Math.PI * 2);
  ctx.arc(cx + 4, cy - 2, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 5, cy + 4);
    ctx.lineTo(cx + i * 8, cy + 10);
    ctx.stroke();
  }
  // Little "!" to show the pest needs attention.
  ctx.fillStyle = '#e74c3c';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', cx + 16, cy - 6);
}

export function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Body.
  ctx.fillStyle = '#4a90d9';
  roundRect(ctx, -22, -16, 40, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#357abd';
  roundRect(ctx, -22, 2, 40, 12, 6);
  ctx.fill();
  // Spout.
  ctx.strokeStyle = '#357abd';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(16, -8);
  ctx.quadraticCurveTo(34, -14, 40, -26);
  ctx.stroke();
  // Rose (sprinkler head).
  ctx.fillStyle = '#2f6fb0';
  ctx.beginPath();
  ctx.arc(42, -28, 7, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#357abd';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-22, -10);
  ctx.quadraticCurveTo(-36, -12, -34, 2);
  ctx.stroke();
  ctx.restore();
}

export function drawGarden(ctx, state, view) {
  const t = view.time || 0;
  drawSky(ctx, state);

  // Title ribbon.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  roundRect(ctx, VIEW.margin, 14, 340, 62, 14);
  ctx.fill();
  ctx.fillStyle = '#2e6b34';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('☀ Sunny Patch', VIEW.margin + 16, 40);
  ctx.fillStyle = '#5a7d5a';
  ctx.font = '15px sans-serif';
  ctx.fillText('a little garden game', VIEW.margin + 16, 64);

  // The beds.
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const r = plotRect(state, i);
    const hovered = view.hover === i;
    ctx.fillStyle = plot.watered ? '#6b4a2f' : '#a98056';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 3;
    for (let f = 1; f <= 2; f++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + (r.h / 3) * f);
      ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 3) * f);
      ctx.stroke();
    }
    if (plot.watered) {
      ctx.fillStyle = 'rgba(120,180,255,0.35)';
      roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 10);
      ctx.fill();
    }
    if (plot.crop) drawCrop(ctx, plot, r);
    if (plot.pest > 0) drawPest(ctx, r, t + i * 97);
    if (isMature(plot)) {
      // Mature crops glow so the player can spot them.
      ctx.strokeStyle = `rgba(255, 215, 0, ${0.55 + 0.35 * Math.sin(t / 250)})`;
      ctx.lineWidth = 4;
      roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 12);
      ctx.stroke();
    }
    if (hovered) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 12);
      ctx.stroke();
    }
  }

  // Water drops while watering.
  for (const p of view.particles || []) {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // The watering can in hand follows the mouse when that tool is picked.
  if (view.tool === 'water' && view.mouse) {
    drawWateringCan(ctx, view.mouse.x + 10, view.mouse.y - 6, 0.9);
    ctx.fillStyle = 'rgba(120,180,255,0.9)';
    for (let d = 0; d < 3; d++) {
      ctx.beginPath();
      ctx.arc(view.mouse.x + 46 + d * 4, view.mouse.y + 8 + d * 9, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
