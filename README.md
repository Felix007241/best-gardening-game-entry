# Sunny Patch — a little garden game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Felix007241/best-gardening-game-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Felix007241/best-gardening-game-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunny Patch is a complete, original gardening game that plays offline in a desktop browser from its own files. You have 30 days — spring, summer and autumn — a patch of empty beds, and 40 coins. Plant seeds, water them, chase off the aphids, and sell your harvest. Strawberries love spring, tomatoes love summer, pumpkins love autumn: plant with the season and every crop pays double.

## How to play

- Pick a seed from the shelf (or press 1–5), click a bed to plant it.
- Pick the watering can (W), click a bed to water it. Crops only grow on days their bed was watered — rain waters every bed for free.
- Pick the hand (H) and click a glowing crop to harvest it into the basket, then sell the basket for coins.
- Aphids appear some nights: click them to squash them before they wither the crop. The shovel (X) clears a bed.
- End the day (Enter) to grow the garden. Each season is 10 days; after autumn the run ends with your final score.

Five crops pay off on different schedules: radish is fast and cheap, lettuce is steady, strawberry doubles in spring, tomato doubles in summer, pumpkin is slow, heavy, and doubles in autumn.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. No build step, no network requests: every script, style and sound is a file under `game/` or made with WebAudio.

## Layout

- `game/index.html` — the page, HUD and overlays
- `game/style.css` — layout and HUD styling
- `game/src/config.js` — crops, seasons, weather and prices
- `game/src/state.js` — game state and the seeded random generator
- `game/src/logic.js` — planting, watering, growth, pests, harvest, selling
- `game/src/render.js` — drawing the garden, crops and watering can
- `game/src/input.js` — mouse and keyboard input
- `game/src/audio.js` — WebAudio sound effects (no audio files)
- `game/src/shots.js` — fixed screenshot scenes (?shot=start|play|water|harvest)
- `game/src/main.js` — bootstrap, game loop and HUD sync
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — 4 screenshots of the game itself, the first by name the cover

---

<sub>Entered on [make.fun](https://make.fun/?ref=4b827v23&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)</sub>
