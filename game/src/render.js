// Word Brew's screens, as DOM: title (with the how-to-play panel), play and
// game over. No rules live here — render.js only paints what brew.js says.
import { ELEMENTS, NEW_RACK_COST, ROUND_SECONDS } from './config.js';
import { currentWord, longestWord } from './brew.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function elementOf(id) {
  return ELEMENTS.find((element) => element.id === id) ?? ELEMENTS[0];
}

function formatTime(seconds) {
  const whole = Math.ceil(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function header(best, streak) {
  return `
    <header class="topbar">
      <div class="brand">⚗️ <span>WORD BREW</span> <em>Anagram Alchemy</em></div>
      <div class="chips">
        <span class="chip">🏆 Best ${best}</span>
        <span class="chip">🔥 ${streak}-day streak</span>
      </div>
    </header>`;
}

function howToPlay() {
  return `
    <section class="howto">
      <h2>How to play</h2>
      <ol>
        <li><b>Seven letters</b> bubble up in the cauldron. Type letters or tap tiles to build a word of <b>3 or more letters</b>.</li>
        <li>Press <b>Enter</b> or <b>Brew</b> to brew it. Every brewed word scores its letters' values plus a length bonus.</li>
        <li><b>The twist is the elements.</b> Each tile carries 🔥 Fire, 💧 Water, 🌿 Leaf or ⚡ Spark. Brew a word of a <b>single element</b> for a <b>PURE BREW ×3</b>, or one holding <b>all four elements</b> for a <b>RAINBOW BREW ×2</b>. Brew all seven tiles at once for a <b>FULL CAULDRON +50</b>.</li>
        <li>Valid words in a row build a <b>combo</b> (+5 a step). A miss resets it. Brewed letters leave the cauldron and fresh ones bubble up.</li>
        <li>You have <b>2 minutes</b>. Shuffle is free; a fresh rack costs ${NEW_RACK_COST} points.</li>
      </ol>
      <p class="controls"><b>Controls:</b> type letters · <b>Enter</b> brew · <b>Backspace</b> undo a letter · <b>Esc</b> clear · mouse or touch: tap tiles and buttons.</p>
    </section>`;
}

/** The title screen: name, twist, rules, and the two ways to start. */
export function renderTitle(root, { best, streak, dailyLabel }) {
  root.innerHTML = `
    ${header(best, streak)}
    <main class="screen title">
      <h1>⚗️ WORD BREW</h1>
      <p class="tagline">Anagram alchemy: brew words in the cauldron, chase the elements, beat the clock.</p>
      ${howToPlay()}
      <div class="start-row">
        <button class="big primary" data-action="daily">▶ ${dailyLabel}</button>
        <button class="big" data-action="free">🎲 Free Brew</button>
      </div>
      <p class="fine">Same letters for everyone today on the Daily Brew. Best score and streak stay on this device.</p>
    </main>`;
}

/** The play screen: score, combo, timer, cauldron, word, feedback, brewed list. */
export function renderPlay(root, game, best, streak) {
  const word = currentWord(game);
  const tiles = game.rack.map((tile, index) => {
    const element = elementOf(tile.element);
    return `<button class="tile ${tile.used ? 'picked' : ''}" data-tile="${index}" style="--el:${element.colour}" aria-label="${tile.letter} ${element.name}">
      <span class="tile-letter">${tile.letter.toUpperCase()}</span>
      <span class="tile-el">${element.icon}</span>
    </button>`;
  }).join('');
  const brewed = [...game.brewed].reverse().map((entry) => `
    <li><span class="brewed-word">${entry.word.toUpperCase()}</span>
    ${entry.twist ? `<span class="twist-tag">${entry.twist}</span>` : ''}
    <span class="brewed-points">+${entry.points}</span></li>`).join('');
  root.innerHTML = `
    ${header(best, streak)}
    <main class="screen play">
      <div class="hud">
        <div class="hud-box"><span class="hud-label">SCORE</span><span class="hud-value" id="score">${game.score}</span></div>
        <div class="hud-box"><span class="hud-label">COMBO</span><span class="hud-value" id="combo">×${game.combo}</span></div>
        <div class="hud-box timer"><span class="hud-label">TIME</span><span class="hud-value" id="clock">${formatTime(game.secondsLeft)}</span>
          <div class="timebar"><div id="timefill" style="width:${(game.secondsLeft / ROUND_SECONDS) * 100}%"></div></div>
        </div>
      </div>
      <p class="round-label">${game.label}</p>
      <div class="cauldron" aria-label="Letter cauldron">${tiles}</div>
      <div class="wordline" id="wordline">${word ? word.toUpperCase().split('').map((letter) => `<span>${letter}</span>`).join('') : '<span class="placeholder">type or tap letters…</span>'}</div>
      <p class="feedback ${game.feedback.kind}" id="feedback">${game.feedback.text}</p>
      <div class="actions">
        <button class="big primary" data-action="brew">⚗️ Brew (Enter)</button>
        <button data-action="shuffle">🔀 Shuffle</button>
        <button data-action="newrack">🆕 New rack −${NEW_RACK_COST}</button>
        <button data-action="clear">✕ Clear</button>
      </div>
      <section class="brewed">
        <h2>Recipe book — ${game.brewed.length} brewed</h2>
        <ul>${brewed || '<li class="empty">Nothing brewed yet.</li>'}</ul>
      </section>
      <p class="legend">🔥 Fire 💧 Water 🌿 Leaf ⚡ Spark — one element: <b>PURE BREW ×3</b> · all four: <b>RAINBOW BREW ×2</b> · all 7 tiles: <b>FULL CAULDRON +50</b></p>
    </main>`;
}

/** Only the clock, score and combo move every tick — touch those nodes alone. */
export function updateHud(game) {
  const clock = document.getElementById('clock');
  const fill = document.getElementById('timefill');
  const score = document.getElementById('score');
  const combo = document.getElementById('combo');
  if (clock) clock.textContent = formatTime(game.secondsLeft);
  if (fill) {
    fill.style.width = `${(game.secondsLeft / ROUND_SECONDS) * 100}%`;
    fill.classList.toggle('low', game.secondsLeft <= 10);
  }
  if (score) score.textContent = String(game.score);
  if (combo) combo.textContent = `×${game.combo}`;
}

/** The game-over screen: final score, the round's numbers, and replay. */
export function renderOver(root, game, { best, isNewBest, streak }) {
  const longest = longestWord(game);
  root.innerHTML = `
    ${header(best, streak)}
    <main class="screen over">
      <h1>⏰ Time's up!</h1>
      ${isNewBest ? '<p class="newbest">🎉 New best score!</p>' : ''}
      <p class="final-score">${game.score}</p>
      <p class="final-label">points · ${game.label}</p>
      <div class="stats">
        <div class="stat"><span class="stat-value">${game.brewed.length}</span><span class="stat-label">words brewed</span></div>
        <div class="stat"><span class="stat-value">${longest ? longest.toUpperCase() : '—'}</span><span class="stat-label">longest word</span></div>
        <div class="stat"><span class="stat-value">×${game.bestCombo}</span><span class="stat-label">best combo</span></div>
        <div class="stat"><span class="stat-value">${best}</span><span class="stat-label">best score</span></div>
      </div>
      <div class="start-row">
        <button class="big primary" data-action="daily">▶ Play again</button>
        <button class="big" data-action="free">🎲 Free Brew</button>
        <button class="big" data-action="title">🏠 How to play</button>
      </div>
    </main>`;
}
