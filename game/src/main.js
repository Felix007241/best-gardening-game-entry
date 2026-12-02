// Sunny Patch — bootstrap and game loop.
// Wires the state, the rules, the drawing and the input together and
// keeps the HUD (coins, calendar, seed shelf, basket) in step with
// the garden. The page is the game: no build step, no network.

import { CROPS, CROP_ORDER, DAYS_PER_SEASON, SEASONS, WEATHER } from './config.js';
import { createGameState, seasonOf, weatherOf, sellPriceOf, isBonusSeason } from './state.js';
import {
  plantSeed, buySeed, waterPlot, harvestPlot, shovelPlot, squashPest,
  basketCount, basketValue, sellBasket, endDay, growthStage,
} from './logic.js';
import { drawGarden, plotRect, VIEW } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { sfx, unlockAudio } from './audio.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const state = createGameState(seed);
applyShot(state, params.get('shot') || 'start');

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const view = {
  hover: -1,
  mouse: null,
  tool: 'hand',
  particles: [],
  time: 0,
};

// ---- HUD ----

const $ = (id) => document.getElementById(id);
const coinsEl = $('coins');
const dayEl = $('day-label');
const weatherEl = $('weather-label');
const scoreEl = $('score-label');
const calendarEl = $('calendar');
const seedsEl = $('seed-shelf');
const basketEl = $('basket');
const basketValueEl = $('basket-value');
const sellButton = $('sell-button');
const messageEl = $('message');
const toolButtons = [...document.querySelectorAll('[data-tool]')];

let messageTimer = 0;
function say(text) {
  if (!text) return;
  messageEl.textContent = text;
  messageEl.classList.add('show');
  window.clearTimeout(messageTimer);
  messageTimer = window.setTimeout(() => messageEl.classList.remove('show'), 3200);
}

function buildCalendar() {
  calendarEl.innerHTML = '';
  SEASONS.forEach((season, si) => {
    const row = document.createElement('div');
    row.className = 'season-row';
    const tag = document.createElement('span');
    tag.className = 'season-tag';
    tag.style.background = season.color;
    tag.textContent = season.label;
    row.appendChild(tag);
    for (let d = 1; d <= DAYS_PER_SEASON; d++) {
      const dot = document.createElement('span');
      dot.className = 'day-dot';
      dot.dataset.season = String(si);
      dot.dataset.day = String(d);
      dot.textContent = String(d);
      row.appendChild(dot);
    }
    calendarEl.appendChild(row);
  });
}

function buildSeedShelf() {
  seedsEl.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const card = document.createElement('div');
    card.className = 'seed-card';
    card.dataset.tool = id;
    card.innerHTML = `
      <div class="seed-emoji">${cropEmoji(id)}</div>
      <div class="seed-info">
        <div class="seed-name">${crop.label} · ${crop.name}</div>
        <div class="seed-meta">${crop.growDays} days · sells ${crop.sellPrice}🪙${crop.bestSeason ? ` · ×2 in ${crop.bestSeason}` : ''}</div>
        <div class="seed-count">Seeds: <b data-count>${state.seeds[id] || 0}</b></div>
      </div>
      <button class="buy-button" data-buy="${id}" title="Buy one seed">+1 · ${crop.seedCost}🪙</button>`;
    seedsEl.appendChild(card);
  }
}

function cropEmoji(id) {
  return { radish: '🥕', lettuce: '🥬', strawberry: '🍓', tomato: '🍅', pumpkin: '🎃' }[id] || '🌱';
}

function syncHud() {
  coinsEl.textContent = `${state.coins} 🪙`;
  const season = seasonOf(state);
  const weather = weatherOf(state);
  dayEl.textContent = `Day ${state.day}/${DAYS_PER_SEASON} · ${season.label} ${season.name}`;
  weatherEl.textContent = `${weather.icon} ${weather.label} · tomorrow: ${WEATHER[state.tomorrowWeather].icon} ${WEATHER[state.tomorrowWeather].label}`;
  scoreEl.textContent = `Earned: ${state.earnedTotal} 🪙 · Harvested: ${state.harvestedTotal}`;

  for (const dot of calendarEl.querySelectorAll('.day-dot')) {
    const si = Number(dot.dataset.season);
    const d = Number(dot.dataset.day);
    dot.classList.toggle('past', si < state.seasonIndex || (si === state.seasonIndex && d < state.day));
    dot.classList.toggle('now', si === state.seasonIndex && d === state.day);
  }

  for (const card of seedsEl.querySelectorAll('.seed-card')) {
    const id = card.dataset.tool;
    const count = card.querySelector('[data-count]');
    if (count) count.textContent = String(state.seeds[id] || 0);
    card.classList.toggle('selected', view.tool === id);
    card.classList.toggle('empty', (state.seeds[id] || 0) === 0);
  }

  const entries = Object.entries(state.basket);
  if (entries.length === 0) {
    basketEl.innerHTML = '<div class="basket-empty">Nothing harvested yet.</div>';
  } else {
    basketEl.innerHTML = entries.map(([id, n]) => {
      const crop = CROPS[id];
      const price = sellPriceOf(state, crop);
      const bonus = isBonusSeason(state, crop) ? ' ×2!' : '';
      return `<div class="basket-row"><span>${cropEmoji(id)} ${crop.label}</span><span>× ${n} · ${price * n} 🪙${bonus}</span></div>`;
    }).join('');
  }
  basketValueEl.textContent = `Basket value: ${basketValue(state)} 🪙`;
  sellButton.disabled = basketCount(state) === 0;

  for (const button of toolButtons) {
    button.classList.toggle('selected', button.dataset.tool === view.tool);
  }
  canvas.style.cursor = view.tool === 'water' ? 'none' : 'pointer';
}

function setTool(tool) {
  view.tool = tool;
  syncHud();
}

// ---- actions ----

function burst(x, y, color, n = 10) {
  for (let i = 0; i < n; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 30 + Math.random() * 70;
    view.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      r: 2 + Math.random() * 3,
      color,
      life: 0.6 + Math.random() * 0.4,
      age: 0,
    });
  }
}

function onPlotClick(index, pos) {
  unlockAudio();
  const plot = state.plots[index];
  if (state.over) return;
  // A pest gets squashed before anything else happens on that bed.
  if (plot.pest > 0 && view.tool !== 'shovel') {
    say(squashPest(state, index));
    sfx.squash();
    const r = plotRect(state, index);
    burst(r.x + r.w / 2, r.y + 30, '#e74c3c', 8);
    syncHud();
    return;
  }
  const rect = plotRect(state, index);
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  if (view.tool === 'water') {
    const note = waterPlot(state, index);
    if (note) { say(note); sfx.error(); }
    else {
      sfx.water();
      for (let i = 0; i < 8; i++) {
        view.particles.push({
          x: cx - 20 + Math.random() * 40, y: rect.y + 6 + Math.random() * 10,
          vx: 0, vy: 60 + Math.random() * 60, r: 2.5, color: '#7fb3ff',
          life: 0.5, age: 0,
        });
      }
    }
  } else if (view.tool === 'shovel') {
    const note = shovelPlot(state, index);
    say(note);
    sfx.squash();
  } else if (view.tool === 'hand') {
    const note = harvestPlot(state, index);
    if (note) {
      say(note);
      if (note.startsWith('Harvested')) {
        sfx.harvest();
        burst(cx, cy, '#ffd93b', 12);
      } else sfx.error();
    }
  } else {
    // A crop id: plant that seed.
    const note = plantSeed(state, index, view.tool);
    if (note) {
      say(note);
      if (note.startsWith('Planted')) {
        sfx.plant();
        burst(cx, cy - 10, '#7ed957', 8);
      } else sfx.error();
    }
  }
  syncHud();
}

function onEndDay() {
  if (state.over || !state.started) return;
  unlockAudio();
  const notes = endDay(state);
  sfx.day();
  if (state.over) {
    showGameOver();
  } else if (notes.length > 0) {
    say(notes[notes.length - 1]);
    if (notes.some((n) => n.includes('season'))) sfx.season();
  } else {
    say(`Day ${state.day} of ${seasonOf(state).label}. The garden keeps growing.`);
  }
  syncHud();
}

function onSell() {
  const note = sellBasket(state);
  say(note);
  if (note.startsWith('Sold')) sfx.coin();
  else sfx.error();
  syncHud();
}

function showGameOver() {
  $('final-coins').textContent = `${state.coins} 🪙`;
  $('final-harvest').textContent = String(state.harvestedTotal);
  $('final-earned').textContent = `${state.earnedTotal} 🪙`;
  $('final-pests').textContent = String(state.pestsSquashed);
  $('game-over').classList.remove('hidden');
}

function startGame() {
  state.started = true;
  $('title-screen').classList.add('hidden');
  unlockAudio();
  say('Plant a seed, water it, and harvest when it glows!');
  syncHud();
}

function restartGame() {
  window.location.search = '';
}

// ---- boot ----

buildCalendar();
buildSeedShelf();
syncHud();

attachInput(canvas, state, {
  onPlotClick,
  onHover: (index) => { view.hover = index; },
  onMouseMove: (pos) => { view.mouse = pos; },
  onTool: (tool) => { unlockAudio(); setTool(tool); },
  onBuy: (cropId) => {
    const note = buySeed(state, cropId, 1);
    say(note);
    if (note.startsWith('Bought')) sfx.buy();
    else sfx.error();
    syncHud();
  },
  onEndDay,
  onSell,
  onStart: startGame,
  onRestart: restartGame,
});

if (state.started) $('title-screen').classList.add('hidden');

// Screenshot scenes put the watering can in hand: the cover shows the
// can over a thirsty bed, the watering scene over a dry tomato bed.
const shotName = params.get('shot') || 'start';
if (shotName === 'play' || shotName === 'water') {
  view.tool = 'water';
  const focusPlot = shotName === 'play' ? 2 : 1;
  const focus = plotRect(state, focusPlot);
  // Park the can over the top-right of the bed so it reads as "in
  // hand" without covering the plant itself.
  view.mouse = { x: focus.x + focus.w * 0.72, y: focus.y + focus.h * 0.12 };
  view.hover = focusPlot;
  syncHud();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  view.time = now;
  for (const p of view.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
  }
  view.particles = view.particles.filter((p) => p.age < p.life);
  drawGarden(ctx, state, view);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
