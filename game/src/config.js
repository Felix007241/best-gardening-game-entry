// Sunny Patch — tuning and content data.
// Every number the game balances on lives here so the rules can be
// read in one place: crops, seasons, weather, pests and prices.

export const GRID_COLS = 5;
export const GRID_ROWS = 4;
export const PLOT_COUNT = GRID_COLS * GRID_ROWS;

export const DAYS_PER_SEASON = 10;
export const SEASONS = [
  { id: 'spring', name: 'Spring', label: '春天', color: '#8ecf6a', sky: '#bfe8ff' },
  { id: 'summer', name: 'Summer', label: '夏天', color: '#f2c14e', sky: '#ffe9a8' },
  { id: 'autumn', name: 'Autumn', label: '秋天', color: '#e08a4c', sky: '#ffd9b0' },
];

// A crop pays off on its own schedule: cheap fast crops keep coins
// flowing, slow crops pay more, and each crop has one season where
// it sells for double — the choice is what to plant now versus what
// the season rewards.
export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', label: '小萝卜',
    seedCost: 3, sellPrice: 7, growDays: 2, waterPerDay: 1,
    bestSeason: null, sproutColor: '#7ed957', fruitColor: '#ff5d8f',
    blurb: 'Fast and cheap. Two days and it is ready.',
  },
  lettuce: {
    id: 'lettuce', name: 'Lettuce', label: '生菜',
    seedCost: 5, sellPrice: 12, growDays: 3, waterPerDay: 1,
    bestSeason: null, sproutColor: '#5ec96b', fruitColor: '#a8e063',
    blurb: 'Leafy and reliable in any season.',
  },
  strawberry: {
    id: 'strawberry', name: 'Strawberry', label: '草莓',
    seedCost: 8, sellPrice: 20, growDays: 3, waterPerDay: 1,
    bestSeason: 'spring', sproutColor: '#ff8fa3', fruitColor: '#e63946',
    blurb: 'Spring favourite: sells double in spring.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', label: '番茄',
    seedCost: 10, sellPrice: 26, growDays: 4, waterPerDay: 1,
    bestSeason: 'summer', sproutColor: '#6abe30', fruitColor: '#ff4d2e',
    blurb: 'Loves the summer sun: sells double in summer.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', label: '南瓜',
    seedCost: 14, sellPrice: 42, growDays: 5, waterPerDay: 1,
    bestSeason: 'autumn', sproutColor: '#7cb342', fruitColor: '#ff8c1a',
    blurb: 'Slow and heavy: sells double in autumn.',
  },
};

export const CROP_ORDER = ['radish', 'lettuce', 'strawberry', 'tomato', 'pumpkin'];

export const START_COINS = 40;
export const START_SEEDS = { radish: 3, lettuce: 2, strawberry: 1, tomato: 0, pumpkin: 0 };

// Weather for a day: rain waters every plot for free, a heatwave dries
// watered soil by nightfall, sun is a plain growing day.
export const WEATHER = {
  sunny: { id: 'sunny', label: 'Sunny', icon: '☀', waters: false, dries: false },
  cloudy: { id: 'cloudy', label: 'Cloudy', icon: '☁', waters: false, dries: false },
  rain: { id: 'rain', label: 'Rainy', icon: '🌧', waters: true, dries: false },
  heat: { id: 'heat', label: 'Heatwave', icon: '🔥', waters: false, dries: true },
};

export const PEST_DAYS_TO_WITHER = 2; // days a pest sits on a crop before it withers
export const WITHERED_SELL = 0;
