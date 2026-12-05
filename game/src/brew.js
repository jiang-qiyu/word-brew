// Word Brew's rules: racks, brewing, elements, combos and scoring.
// Pure logic, no DOM: render.js paints whatever this returns, and shots.js
// steers it for the screenshots.
import {
  COMBO_CAP, COMBO_STEP, ELEMENTS, FULL_CAULDRON_BONUS, LENGTH_BONUS,
  LETTER_BAG, LETTER_VALUES, MIN_WORD, NEW_RACK_COST, PURE_MULTIPLIER, RACK_SIZE,
  RAINBOW_MULTIPLIER, ROUND_SECONDS,
} from './config.js';
import { createRandom, hashString, shuffled } from './random.js';
import { SEED_WORDS, WORDS } from './words.js';

export const WORD_SET = new Set(WORDS.split(' '));
export const SEED_LIST = SEED_WORDS.split(' ');

export const EVENT_BREWED = 1;
export const EVENT_OVER = 2;

/** Deal a rack (tiles with elements) from a seed word, shuffled by `random`. */
export function makeRack(seedWord, random) {
  return shuffled(
    [...seedWord].map((letter) => ({
      letter,
      element: ELEMENTS[Math.floor(random() * ELEMENTS.length)].id,
      used: false,
    })),
    random,
  );
}

/** A fresh game: `seed` fixes the rack; `daily` marks the daily challenge. */
export function createGame({ seed, daily = false, label = 'Free Brew' } = {}) {
  const random = createRandom(seed);
  const seedWord = SEED_LIST[Math.floor(random() * SEED_LIST.length)];
  return {
    seed,
    daily,
    label,
    seedWord,
    random,
    rack: makeRack(seedWord, random),
    current: [],
    brewed: [],
    score: 0,
    combo: 0,
    bestCombo: 0,
    secondsLeft: ROUND_SECONDS,
    over: false,
    feedback: { kind: 'info', text: 'Brew your first word — 3 letters or more.' },
  };
}

/** Start a daily challenge: everyone who plays today gets the same rack. */
export function createDailyGame(dateKey) {
  return createGame({ seed: hashString(`word-brew-daily-${dateKey}`), daily: true, label: `Daily Brew · ${dateKey}` });
}

/** The letters on the rack, in order. */
export function rackLetters(game) {
  return game.rack.map((tile) => tile.letter);
}

/** Add a tile to the current word, if it is still free. Returns true when added. */
export function pickTile(game, index) {
  const tile = game.rack[index];
  if (!tile || tile.used || game.over) return false;
  tile.used = true;
  game.current.push(index);
  return true;
}

/** Take the last letter back off the current word. */
export function unpickLast(game) {
  const index = game.current.pop();
  if (index !== undefined) game.rack[index].used = false;
}

/** Clear the whole current word, freeing its tiles. */
export function clearCurrent(game) {
  while (game.current.length > 0) unpickLast(game);
}

/** The word the player has built so far, as a string. */
export function currentWord(game) {
  return game.current.map((index) => game.rack[index].letter).join('');
}

/** Why `word` cannot be brewed, or null when it can. */
export function brewProblem(game, word) {
  if (word.length < MIN_WORD) return `Too short — words need at least ${MIN_WORD} letters.`;
  if (!WORD_SET.has(word)) return `"${word.toUpperCase()}" is not in the wordbook.`;
  if (game.brewed.some((entry) => entry.word === word)) return `"${word.toUpperCase()}" is already brewed.`;
  return null;
}

/** Words the current rack can spell that are not brewed yet, longest first. */
export function brewableWords(game, minLen = MIN_WORD) {
  const counts = {};
  for (const tile of game.rack) counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
  const brewed = new Set(game.brewed.map((entry) => entry.word));
  const out = [];
  for (const word of WORD_SET) {
    if (word.length < minLen || brewed.has(word)) continue;
    const need = {};
    let ok = true;
    for (const letter of word) {
      need[letter] = (need[letter] ?? 0) + 1;
      if (need[letter] > (counts[letter] ?? 0)) { ok = false; break; }
    }
    if (ok) out.push(word);
  }
  out.sort((a, b) => b.length - a.length);
  return out;
}

/** A fresh tile bubbling up from the letter bag, with a random element. */
function freshTile(random) {
  return {
    letter: LETTER_BAG[Math.floor(random() * LETTER_BAG.length)],
    element: ELEMENTS[Math.floor(random() * ELEMENTS.length)].id,
    used: false,
  };
}

/** Refill the rack after a brew, re-dealing until some word is brewable. */
function refillRack(game) {
  const remaining = game.rack.filter((tile) => !tile.used);
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const next = [...remaining];
    while (next.length < RACK_SIZE) {
      // No letter more than twice on a rack: three of a kind reads as a bug.
      let tile = freshTile(game.random);
      for (let retry = 0; retry < 8; retry += 1) {
        const same = next.filter((other) => other.letter === tile.letter).length;
        if (same < 2) break;
        tile = freshTile(game.random);
      }
      next.push(tile);
    }
    game.rack = shuffled(next, game.random);
    if (brewableWords(game).length > 0) return;
  }
}

/** Score `word` from its tiles: letter values + length bonus, times the element multiplier, plus combo and full-cauldron bonuses. */
export function scoreWord(game, word, tiles) {
  const letters = tiles.map((tile) => tile.letter);
  const base = letters.reduce((sum, letter) => sum + (LETTER_VALUES[letter] ?? 1), 0);
  const lengthBonus = LENGTH_BONUS[Math.min(word.length, 8)] ?? 0;
  const elementIds = new Set(tiles.map((tile) => tile.element));
  let multiplier = 1;
  let twist = '';
  if (elementIds.size === 1 && word.length >= MIN_WORD) {
    multiplier = PURE_MULTIPLIER;
    twist = 'PURE BREW';
  } else if (elementIds.size === 4) {
    multiplier = RAINBOW_MULTIPLIER;
    twist = 'RAINBOW BREW';
  }
  const comboBonus = Math.min(COMBO_STEP * game.combo, COMBO_CAP);
  const full = word.length === RACK_SIZE ? FULL_CAULDRON_BONUS : 0;
  const points = (base + lengthBonus) * multiplier + comboBonus + full;
  return { points, multiplier, twist, comboBonus, full, base, lengthBonus };
}

/**
 * Brew the current word: validate it, score it, record it, then refill the
 * rack. Returns an event flag (EVENT_BREWED when a word was brewed).
 */
export function brew(game) {
  if (game.over) return 0;
  const word = currentWord(game);
  const problem = brewProblem(game, word);
  if (problem) {
    game.combo = 0;
    game.feedback = { kind: 'bad', text: problem };
    clearCurrent(game);
    return 0;
  }
  const tiles = game.current.map((index) => game.rack[index]);
  const scored = scoreWord(game, word, tiles);
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.score += scored.points;
  game.brewed.push({ word, points: scored.points, twist: scored.twist, combo: game.combo });
  const bits = [];
  if (scored.twist) bits.push(`${scored.twist}! ×${scored.multiplier}`);
  if (scored.full) bits.push(`FULL CAULDRON +${FULL_CAULDRON_BONUS}`);
  if (game.combo > 1) bits.push(`combo ×${game.combo}`);
  game.feedback = {
    kind: 'good',
    text: `"${word.toUpperCase()}" brewed for ${scored.points} points${bits.length > 0 ? ` — ${bits.join(' · ')}` : ''}!`,
  };
  // The brewed letters leave the cauldron; fresh tiles bubble up in their place.
  game.current = [];
  refillRack(game);
  return EVENT_BREWED;
}

/** Shuffle the rack's tiles (free, keeps the current word's letters picked). */
export function shuffleRack(game) {
  const picked = new Set(game.current);
  const free = game.rack.map((tile, index) => ({ tile, index })).filter(({ index }) => !picked.has(index));
  const order = shuffled(free.map(({ tile }) => tile), game.random);
  free.forEach(({ index }, position) => { game.rack[index] = order[position]; });
  game.current = game.rack.map((tile, index) => (tile.used ? index : -1)).filter((index) => index >= 0);
}

/** Deal a brand-new rack for points; the combo resets. */
export function newRack(game) {
  if (game.over || game.score < NEW_RACK_COST) return false;
  game.score -= NEW_RACK_COST;
  game.combo = 0;
  const seedWord = SEED_LIST[Math.floor(game.random() * SEED_LIST.length)];
  game.seedWord = seedWord;
  game.rack = makeRack(seedWord, game.random);
  game.current = [];
  game.feedback = { kind: 'info', text: `Fresh rack dealt (−${NEW_RACK_COST} points).` };
  return true;
}

/** Advance the clock; returns EVENT_OVER when time runs out. */
export function tick(game, seconds) {
  if (game.over) return 0;
  game.secondsLeft = Math.max(0, game.secondsLeft - seconds);
  if (game.secondsLeft <= 0) {
    game.over = true;
    clearCurrent(game);
    return EVENT_OVER;
  }
  return 0;
}

/** The longest word brewed this round, or '' when none. */
export function longestWord(game) {
  let best = '';
  for (const entry of game.brewed) if (entry.word.length > best.length) best = entry.word;
  return best;
}
