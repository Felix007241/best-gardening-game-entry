// Sunny Patch — the rules of the garden.
// Planting, watering, growing, pests, harvest and selling. Every
// function takes the state, does one job, and returns a short note
// for the player (or null when nothing happened).

import { CROPS, PEST_DAYS_TO_WITHER } from './config.js';
import {
  emptyPlot, rollWeather, seasonOf, sellPriceOf, isBonusSeason,
} from './state.js';

export function plotCrop(plot) {
  return plot.crop ? CROPS[plot.crop] : null;
}

export function isMature(plot) {
  const crop = plotCrop(plot);
  return !!crop && plot.growth >= crop.growDays && !plot.withered;
}

export function growthStage(plot) {
  // 0 sprout, 1 growing, 2 almost there, 3 mature.
  const crop = plotCrop(plot);
  if (!crop) return -1;
  if (plot.withered) return 4;
  if (plot.growth >= crop.growDays) return 3;
  const frac = plot.growth / crop.growDays;
  if (frac <= 0) return 0;
  if (frac < 0.5) return 1;
  return 2;
}

export function plantSeed(state, index, cropId) {
  const plot = state.plots[index];
  const crop = CROPS[cropId];
  if (!plot || !crop) return null;
  if (plot.crop) return 'Something is already growing here.';
  if (plot.withered) return 'Clear the withered plant with the shovel first.';
  if ((state.seeds[cropId] || 0) < 1) return `No ${crop.name} seeds left — buy more in the shop.`;
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.watered = false;
  plot.pest = 0;
  plot.withered = false;
  plot.justPlanted = true;
  state.plantedTotal += 1;
  return `Planted ${crop.name}. Water it so it can grow.`;
}

export function buySeed(state, cropId, count = 1) {
  const crop = CROPS[cropId];
  if (!crop) return null;
  const cost = crop.seedCost * count;
  if (state.coins < cost) return `Not enough coins for ${crop.name} seeds (${cost} needed).`;
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + count;
  return `Bought ${count} ${crop.name} seed${count > 1 ? 's' : ''} for ${cost} coins.`;
}

export function waterPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return null;
  if (!plot.crop) return 'Nothing to water here — plant a seed first.';
  if (plot.withered) return 'That plant has withered. Shovel it away.';
  if (plot.watered) return 'This bed is already watered today.';
  plot.watered = true;
  return null;
}

export function harvestPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return null;
  if (!plot.crop) return 'Nothing to harvest here.';
  if (plot.withered) return 'That plant has withered. Shovel it away.';
  if (!isMature(plot)) {
    const crop = plotCrop(plot);
    return `${crop.name} is still growing (${plot.growth}/${crop.growDays} days).`;
  }
  const crop = plotCrop(plot);
  state.basket[crop.id] = (state.basket[crop.id] || 0) + 1;
  state.harvestedTotal += 1;
  state.plots[index] = emptyPlot();
  const bonus = isBonusSeason(state, crop) ? ' (season bonus!)' : '';
  return `Harvested a ${crop.name}${bonus} — into the basket.`;
}

export function shovelPlot(state, index) {
  const plot = state.plots[index];
  if (!plot) return null;
  if (!plot.crop && !plot.withered) return 'This bed is already empty.';
  state.plots[index] = emptyPlot();
  return plot.withered ? 'Cleared the withered plant.' : 'Dug up the crop.';
}

export function squashPest(state, index) {
  const plot = state.plots[index];
  if (!plot || plot.pest <= 0) return null;
  plot.pest = 0;
  state.pestsSquashed += 1;
  return 'Squashed the aphid! The crop is safe.';
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function basketValue(state) {
  let total = 0;
  for (const [id, count] of Object.entries(state.basket)) {
    total += sellPriceOf(state, CROPS[id]) * count;
  }
  return total;
}

export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) return 'The basket is empty — harvest something first.';
  const count = basketCount(state);
  state.coins += value;
  state.earnedTotal += value;
  state.basket = {};
  return `Sold ${count} crop${count > 1 ? 's' : ''} for ${value} coins!`;
}

// One night passes: watered crops grow, pests spread and wither,
// soil dries (or stays wet after rain), and the calendar moves on.
export function endDay(state) {
  const notes = [];
  const rainy = state.weather === 'rain';
  const heat = state.weather === 'heat';

  for (const plot of state.plots) {
    if (!plot.crop || plot.withered) continue;
    // Rain waters every bed for free.
    const watered = plot.watered || rainy;
    if (watered) plot.growth += 1;
    // A pest left alone withers the crop after two days.
    if (plot.pest > 0) {
      plot.pest += 1;
      if (plot.pest > PEST_DAYS_TO_WITHER) {
        plot.withered = true;
        plot.pest = 0;
        notes.push('A crop withered — aphids got it.');
      }
    }
    plot.watered = false;
    plot.justPlanted = false;
  }

  // New pests wander in on some nights (never on rainy nights).
  if (!rainy) {
    const growing = state.plots
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => p.crop && !p.withered && p.pest === 0);
    if (growing.length > 0 && state.rng() < 0.45) {
      const pick = growing[Math.floor(state.rng() * growing.length)];
      pick.p.pest = 1;
      notes.push('Aphids appeared on a crop — click them to squash!');
    }
  }

  // The calendar moves on; after the last autumn day the run ends.
  state.weather = state.tomorrowWeather;
  state.tomorrowWeather = rollWeather(state.rng);
  state.totalDay += 1;
  if (heat) notes.push('Heatwave dried the beds out overnight.');
  if (state.day >= 10) {
    state.day = 1;
    if (state.seasonIndex >= 2) {
      state.over = true;
      notes.push('Autumn is over — the season is done!');
      return notes;
    }
    state.seasonIndex += 1;
    notes.push(`A new season begins: ${seasonOf(state).label}!`);
  } else {
    state.day += 1;
  }
  if (rainy) notes.push('Rain watered every bed last night.');
  return notes;
}
