[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v6/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v6/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Sunny Patch v6 — a gardening game

Grow a garden across a 28-day season: four weeks, four seasons, twelve
beds. Plant seeds, water them with your can, watch crops grow through
five stages, harvest, and sell at the market stall — where prices move
every day and one crop pays double.

## What is in the garden

- **12 beds, 8 crops + 3 hybrids** — lettuce, strawberry, blueberry,
  carrot, tomato, sunflower, corn and pumpkin, each with its own
  season, growth time and price. Corn unlocks at level 2, blueberry
  at level 3.
- **Cross-pollination breeding (new in v6)** — two different families
  growing side by side, both budding, can cross overnight and drop a
  hybrid seed: strawberry × blueberry → **Sunberry**, pumpkin × corn
  → **Pumpcorn**, carrot × sunflower → **Sunroot**. Hybrids pay more
  and cannot be bought — only bred.
- **Beehive honey economy (new in v6)** — build a hive for 80 coins:
  bees pollinate three beds every morning (+8 growth), double the
  breeding odds, and make a jar of honey every third day to sell.
- **Weather forecast (new in v6)** — the calendar shows the next
  three days. Rain tomorrow means skip watering; a heatwave coming
  means soak the beds tonight. Rain, storms and snow water the soil
  for free.
- **Harvest Festival (new in v6)** — day 14, the last day of Summer:
  harvest 6 crops for 60 coins and 30 XP while bunting flies.
- **Watering-can upgrades** — Tin waters 1 bed, Brass (60 coins) 3 in
  a row, Golden (150 coins) 5. A sprinkler (150 coins) waters every
  bed each morning.
- **Crop quality** — rich soil, a long watering streak and compost
  lift a harvest from Normal to Gold (×2) to Perfect (×3).
- **Soil that remembers** — moisture carries between days (dry beds
  stall), fertility stars drain when the same family repeats and
  recover when you rotate, and compost brews fertiliser (+1 star,
  +20 growth).
- **Living garden** — daily neighbour quests, a daily harvest goal,
  garden visitors (bee, ladybug, bird — the scarecrow guards ripe
  crops), pests to squash, heatwaves, XP and levels, and a market
  with a daily 2× favourite.

## Play it

Serve `game/` with any static server and open `game/index.html` in
desktop Chrome — no network, no build step:

```sh
cd game && python3 -m http.server 8126
# open http://localhost:8126/
```

Click a seed packet, then a bed to plant; click the can (or press C)
to water; click a ripe bed to harvest; press N for the next day.
Keys 1–8 pick seeds, C holds the can, N ends the day.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory
and writes `dossier.json` with the vendored make.fun library.

## Screenshots

`1-grow.jpg` (cover), `2-plant.jpg`, `3-harvest.jpg`, `4-autumn.jpg`
are real renders of this game in headless Chrome, 1280×720.

Built for the [best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun.
