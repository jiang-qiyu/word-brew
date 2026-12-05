// Boot and the one loop: Word Brew moves between three screens (title, play,
// game over). Input is read every keypress or tap; the clock advances on a
// 250 ms timer and only the HUD nodes are touched per tick.
//
// ?seed=N fixes the rack. ?shot=start|play|brew|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, LAST_DAILY_KEY, ROUND_SECONDS, STREAK_KEY } from './config.js';
import { brew, clearCurrent, createDailyGame, createGame, newRack, pickTile, shuffleRack, tick, unpickLast } from './brew.js';
import { ACTION_BREW, ACTION_CLEAR, ACTION_DAILY, ACTION_FREE, ACTION_NEW_RACK, ACTION_SHUFFLE, ACTION_TITLE, createInput } from './input.js';
import { renderOver, renderPlay, renderTitle, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, updateHud } from './render.js';
import { stageShot } from './shots.js';
import { todayKey } from './random.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const root = document.getElementById('app');
const status = document.getElementById('status');

function readNumber(key) {
  try {
    return Number.parseInt(window.localStorage.getItem(key) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function readText(key) {
  try {
    return window.localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function save(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Storage can be off (private windows): scores then last this visit only.
  }
}

function dailyLabel() {
  const date = new Date();
  const month = date.toLocaleString('en-US', { month: 'short' });
  return `Daily Brew · ${month} ${date.getDate()}`;
}

/** Yesterday's date, as YYYY-MM-DD, from a YYYY-MM-DD key. */
function dayBefore(key) {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() - 1);
  return todayKey(date);
}

function runShot(name) {
  const scene = stageShot(name, seed);
  if (scene.screen === SCREEN_TITLE) {
    renderTitle(root, { best: scene.best, streak: scene.streak, dailyLabel: 'Daily Brew · Dec 5' });
  } else if (scene.screen === SCREEN_PLAY) {
    renderPlay(root, scene.game, scene.best, scene.streak);
  } else {
    renderOver(root, scene.game, { best: scene.best, isNewBest: scene.isNewBest, streak: scene.streak });
  }
  let painted = 0;
  function paint() {
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let game = null;
  let best = readNumber(BEST_KEY);
  let streak = readNumber(STREAK_KEY);
  let timer = null;

  // Screen readers (and anyone watching the page's text) hear screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function showTitle() {
    screen = SCREEN_TITLE;
    renderTitle(root, { best, streak, dailyLabel: dailyLabel() });
    announce('Word Brew. Choose Daily Brew or Free Brew.');
  }

  function startGame(nextGame) {
    game = nextGame;
    screen = SCREEN_PLAY;
    renderPlay(root, game, best, streak);
    announce(`Playing. ${ROUND_SECONDS} seconds. Brew words of 3 letters or more.`);
    clearInterval(timer);
    timer = setInterval(() => {
      if (!game || screen !== SCREEN_PLAY) return;
      if (tick(game, 0.25) !== 0) {
        endGame();
        return;
      }
      updateHud(game);
    }, 250);
  }

  function startDaily() {
    const key = todayKey();
    const last = readText(LAST_DAILY_KEY);
    if (last !== key) {
      streak = last === dayBefore(key) ? streak + 1 : 1;
      save(STREAK_KEY, streak);
      save(LAST_DAILY_KEY, key);
    }
    startGame(createDailyGame(key));
  }

  function startFree() {
    startGame(createGame({ seed: Math.floor(Math.random() * 4294967296), label: 'Free Brew' }));
  }

  function endGame() {
    clearInterval(timer);
    screen = SCREEN_OVER;
    const isNewBest = game.score > best;
    if (isNewBest) {
      best = game.score;
      save(BEST_KEY, best);
    }
    renderOver(root, game, { best, isNewBest, streak });
    announce(`Time's up. Score ${game.score}. Best ${best}.`);
  }

  function refreshPlay() {
    if (screen === SCREEN_PLAY && game) renderPlay(root, game, best, streak);
  }

  function onLetter(detail) {
    if (screen !== SCREEN_PLAY || !game || game.over) return;
    if (/^\d+$/.test(detail)) {
      pickTile(game, Number.parseInt(detail, 10));
    } else {
      const index = game.rack.findIndex((tile) => !tile.used && tile.letter === detail);
      if (index !== -1) pickTile(game, index);
    }
    refreshPlay();
  }

  function onAction(action) {
    if (action === ACTION_DAILY) { startDaily(); return; }
    if (action === ACTION_FREE) { startFree(); return; }
    if (action === ACTION_TITLE) { showTitle(); return; }
    if (screen !== SCREEN_PLAY || !game || game.over) return;
    if (action === ACTION_BREW) brew(game);
    else if (action === ACTION_SHUFFLE) shuffleRack(game);
    else if (action === ACTION_NEW_RACK) newRack(game);
    else if (action === ACTION_CLEAR) clearCurrent(game);
    refreshPlay();
  }

  createInput({ onAction, onLetter, onBackspace: () => { if (screen === SCREEN_PLAY && game) { unpickLast(game); refreshPlay(); } } });
  showTitle();
}

if (shot) runShot(shot);
else runGame();
