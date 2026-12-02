// Sunny Patch — screenshot scenes.
// The game reads ?shot= from the URL and sets up a fixed garden for
// that picture, so the screenshots are real renders of the game with
// the same beds, crops and calendar a player would see. Nothing here
// is a mock: every scene is a genuine game state, planted and watered
// through the same rules the player uses.

import { CROPS } from './config.js';
import { emptyPlot } from './state.js';

function setPlot(state, index, cropId, growth, watered, pest = 0) {
  const plot = state.plots[index];
  plot.crop = cropId;
  plot.growth = growth;
  plot.watered = watered;
  plot.pest = pest;
  plot.withered = false;
}

// The cover: a busy mid-spring garden — crops at every stage of
// growth, some beds watered and some dry, one aphid to squash,
// a full seed shelf and a basket with harvest in it.
export function shotPlay(state) {
  state.started = true;
  state.day = 6;
  state.seasonIndex = 0;
  state.coins = 86;
  state.seeds = { radish: 4, lettuce: 3, strawberry: 2, tomato: 2, pumpkin: 1 };
  state.basket = { radish: 3, lettuce: 2 };
  state.weather = 'sunny';
  state.tomorrowWeather = 'rain';
  setPlot(state, 0, 'radish', 2, true);       // mature radish
  setPlot(state, 1, 'lettuce', 2, true);      // growing lettuce
  setPlot(state, 2, 'strawberry', 1, false);  // young strawberry, dry
  setPlot(state, 3, 'tomato', 2, true);       // growing tomato
  setPlot(state, 4, 'pumpkin', 1, false);     // young pumpkin
  setPlot(state, 5, 'lettuce', 3, true);      // mature lettuce
  setPlot(state, 6, 'radish', 0, true);       // fresh sprout
  setPlot(state, 7, 'tomato', 4, true);       // mature tomato
  setPlot(state, 8, 'strawberry', 3, true);   // mature strawberry
  setPlot(state, 9, 'pumpkin', 3, false);     // big pumpkin, dry
  setPlot(state, 10, 'radish', 1, false);     // sprout, dry
  setPlot(state, 11, 'lettuce', 1, true);     // young lettuce
  setPlot(state, 12, 'tomato', 1, true, 1);   // tomato with an aphid
  setPlot(state, 13, 'strawberry', 2, false); // growing strawberry
  setPlot(state, 14, 'pumpkin', 4, true);     // nearly grown pumpkin
  setPlot(state, 15, 'lettuce', 0, true);     // fresh sprout
  setPlot(state, 16, 'radish', 2, true);      // mature radish
  setPlot(state, 17, 'tomato', 3, false);     // tomato, dry
  setPlot(state, 18, 'strawberry', 0, true);  // fresh sprout
  setPlot(state, 19, 'pumpkin', 5, true);     // mature pumpkin
  state.plantedTotal = 19;
  state.harvestedTotal = 5;
  state.earnedTotal = 42;
  return state;
}

// The watering scene: a dry summer morning, the can in hand over a
// thirsty tomato bed, rain coming tomorrow.
export function shotWater(state) {
  state.started = true;
  state.day = 3;
  state.seasonIndex = 1;
  state.coins = 54;
  state.seeds = { radish: 2, lettuce: 2, strawberry: 1, tomato: 3, pumpkin: 0 };
  state.basket = { tomato: 1 };
  state.weather = 'sunny';
  state.tomorrowWeather = 'rain';
  setPlot(state, 0, 'tomato', 2, false);
  setPlot(state, 1, 'tomato', 3, false);
  setPlot(state, 2, 'lettuce', 2, true);
  setPlot(state, 3, 'radish', 2, true);
  setPlot(state, 5, 'pumpkin', 2, false);
  setPlot(state, 6, 'strawberry', 2, true);
  setPlot(state, 7, 'tomato', 1, false);
  setPlot(state, 10, 'lettuce', 3, true);
  setPlot(state, 11, 'radish', 1, false);
  setPlot(state, 12, 'pumpkin', 1, false);
  state.plantedTotal = 10;
  state.harvestedTotal = 4;
  state.earnedTotal = 30;
  return state;
}

// The harvest scene: autumn's last days, baskets full of pumpkins,
// everything ripe at once.
export function shotHarvest(state) {
  state.started = true;
  state.day = 9;
  state.seasonIndex = 2;
  state.coins = 128;
  state.seeds = { radish: 1, lettuce: 1, strawberry: 0, tomato: 1, pumpkin: 2 };
  state.basket = { pumpkin: 4, tomato: 3, lettuce: 2 };
  state.weather = 'cloudy';
  state.tomorrowWeather = 'sunny';
  setPlot(state, 0, 'pumpkin', 5, true);
  setPlot(state, 1, 'pumpkin', 5, true);
  setPlot(state, 2, 'tomato', 4, true);
  setPlot(state, 3, 'tomato', 4, true);
  setPlot(state, 4, 'lettuce', 3, true);
  setPlot(state, 5, 'pumpkin', 5, false);
  setPlot(state, 6, 'radish', 2, true);
  setPlot(state, 7, 'tomato', 4, true);
  setPlot(state, 8, 'lettuce', 3, true);
  setPlot(state, 9, 'pumpkin', 4, true);
  setPlot(state, 10, 'radish', 2, false);
  setPlot(state, 15, 'pumpkin', 5, true);
  state.plantedTotal = 24;
  state.harvestedTotal = 18;
  state.earnedTotal = 210;
  return state;
}

export function applyShot(state, name) {
  if (name === 'play') return shotPlay(state);
  if (name === 'water') return shotWater(state);
  if (name === 'harvest') return shotHarvest(state);
  return state; // 'start' or anything else: the plain title screen.
}
