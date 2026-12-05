// The screenshot scenes behind ?shot=start|play|brew|end. Each one plays the
// real rules forward from a fresh game with a fixed seed, steered by a simple
// autopilot (brew the longest word the rack allows), so every frame is what a
// short game really looks like and the same seed always gives the same frame.
import { ROUND_SECONDS } from './config.js';
import { brew, brewableWords, createGame, pickTile, tick } from './brew.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Spell `word` with the rack's tiles and brew it. Returns true when brewed. */
function playWord(game, word) {
  const used = new Set();
  const indices = [];
  for (const letter of word) {
    const index = game.rack.findIndex((tile, i) => !used.has(i) && !tile.used && tile.letter === letter);
    if (index === -1) return false;
    used.add(index);
    indices.push(index);
  }
  for (const index of indices) pickTile(game, index);
  brew(game);
  return true;
}

/**
 * Set `game` to the named scene and return the screen to draw over it plus the
 * staged best score and streak to show.
 */
export function stageShot(name, seed) {
  if (name !== 'play' && name !== 'brew' && name !== 'end') {
    return { screen: SCREEN_TITLE, game: null, best: 0, streak: 0, isNewBest: false };
  }
  const game = createGame({ seed, daily: true, label: 'Daily Brew · Dec 5' });
  if (name === 'brew') {
    // A pure brew on purpose: one word, every tile Fire, for the ×3 banner.
    const words = brewableWords(game, 4);
    const word = words.find((candidate) => candidate.length >= 4) ?? words[0];
    if (word) {
      const used = new Set();
      for (const letter of word) {
        const index = game.rack.findIndex((tile, i) => !used.has(i) && tile.letter === letter);
        if (index === -1) break;
        used.add(index);
        game.rack[index].element = 'fire';
      }
      playWord(game, word);
    }
    game.secondsLeft = 96;
    return { screen: SCREEN_PLAY, game, best: 0, streak: 3, isNewBest: false };
  }
  if (name === 'play') {
    for (let round = 0; round < 5; round += 1) {
      const words = brewableWords(game, 3);
      if (words.length === 0) break;
      if (!playWord(game, words[0])) break;
    }
    game.secondsLeft = 47;
    return { screen: SCREEN_PLAY, game, best: 128, streak: 3, isNewBest: false };
  }
  // end: brew greedily until the rack runs dry, then let the clock run out.
  for (let round = 0; round < 14; round += 1) {
    const words = brewableWords(game, 3);
    if (words.length === 0) break;
    if (!playWord(game, words[0])) break;
  }
  tick(game, ROUND_SECONDS);
  return { screen: SCREEN_OVER, game, best: game.score, streak: 4, isNewBest: true };
}
