[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jiang-qiyu/word-brew/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jiang-qiyu/word-brew/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Built for the [make.fun bounty “Build a Word Game People Want to Play”](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100, 10 places).

# WORD BREW — Anagram Alchemy

A complete, original, DOM-based word game for make.fun's
"Build a Word Game People Want to Play" ($100, 10 places).
Plain static files, no build, no network; plays with keyboard +
mouse/touch, mobile-friendly.

## The game

120-second rounds: 7 letter tiles in a cauldron, brew words of 3+ letters.
The twist: every tile carries an element (🔥 Fire, 💧 Water, 🌿 Leaf,
⚡ Spark). Brew a word of a **single element** for a **PURE BREW ×3**, or
one holding **all four elements** for a **RAINBOW BREW ×2**. Brew all seven
tiles at once for a **FULL CAULDRON +50**. Combo streaks, free shuffle,
new rack −25 pts, Daily Brew (same letters for everyone that day, day-streak)
+ Free Brew, best score in localStorage.

Wordbook: 6,676 common English words (frequency-list data, abbreviations
removed, plus a supplement of common words the list misses); 547
seven-letter seed words, each brewing 30+ words; refills come
from a frequency-weighted letter bag with a never-stuck guarantee (re-deal
until a word is brewable).

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

Controls: type letters · **Enter** brew · **Backspace** undo a letter ·
**Esc** clear · mouse or touch: tap tiles and buttons.

## Files

- `game/index.html`, `game/src/` — main.js, brew.js, render.js, input.js,
  shots.js, config.js, random.js, words.js, styles.css
- `screenshots/` — 1-start, 2-play, 3-brew, 4-end (real renders, seed 7)
- `main.ts` — copies game/ + screenshots/ to /output and writes
  dossier.json via `vendor/makefun-game.ts` (the house library, unchanged)
- `serve.ts`, `shots.json`, `LICENSE` (MIT)

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```
