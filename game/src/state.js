// Sunny Patch — game state.
// One plain object holds everything the game needs to draw and to play:
// the beds, the coins, the seed and harvest baskets, the calendar and
// the weather. Nothing here touches the DOM.

import {
  GRID_COLS, GRID_ROWS, PLOT_COUNT, DAYS_PER_SEASON, SEASONS,
  START_COINS, START_SEEDS, WEATHER,
} from './config.js';

// A tiny seeded random generator so a ?seed= URL replays the same
// weather and pest days (screenshots stay reproducible).
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function emptyPlot() {
  return {
    crop: null,      // crop id or null
    growth: 0,       // watered days grown so far
    watered: false,  // watered today
    pest: 0,         // days a pest has sat on this crop (0 = none)
    withered: false, // crop died: shovel it away
    justPlanted: false,
  };
}

export function createGameState(seed = 1) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
  return {
    seed,
    rng,
    plots,
    cols: GRID_COLS,
    rows: GRID_ROWS,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    basket: {},          // harvested crops waiting to be sold: id -> count
    day: 1,              // day inside the season (1..10)
    seasonIndex: 0,      // 0 spring, 1 summer, 2 autumn
    totalDay: 1,         // day inside the whole 30-day run
    weather: rollWeather(rng),
    tomorrowWeather: rollWeather(rng),
    harvestedTotal: 0,
    earnedTotal: 0,
    plantedTotal: 0,
    pestsSquashed: 0,
    over: false,
    started: false,      // title screen shown until the player starts
    message: '',
    messageAt: 0,
  };
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function weatherOf(state) {
  return WEATHER[state.weather];
}

export function rollWeather(rng) {
  const r = rng();
  if (r < 0.55) return 'sunny';
  if (r < 0.75) return 'cloudy';
  if (r < 0.9) return 'rain';
  return 'heat';
}

// Is this crop in its bonus season right now?
export function isBonusSeason(state, crop) {
  return crop.bestSeason !== null && crop.bestSeason === seasonOf(state).id;
}

// Coins a harvested crop sells for today (bonus season doubles it).
export function sellPriceOf(state, crop) {
  return crop.sellPrice * (isBonusSeason(state, crop) ? 2 : 1);
}

export function seasonProgress(state) {
  return (state.seasonIndex * DAYS_PER_SEASON + state.day) / (DAYS_PER_SEASON * SEASONS.length);
}
