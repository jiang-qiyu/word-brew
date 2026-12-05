// Every tuning number, colour and label for Word Brew lives here.
// The playfield is a fixed 1120px-wide column; CSS scales it to the window,
// so no rule below depends on the screen size.
export const ROUND_SECONDS = 120;
export const RACK_SIZE = 7;
export const MIN_WORD = 3;
export const NEW_RACK_COST = 25;
export const FULL_CAULDRON_BONUS = 50;

/** Length bonus added on top of the letters' values. */
export const LENGTH_BONUS = { 3: 0, 4: 2, 5: 5, 6: 9, 7: 14, 8: 20 };

/** Pure brew (every letter one element) and rainbow brew (all four elements). */
export const PURE_MULTIPLIER = 3;
export const RAINBOW_MULTIPLIER = 2;

/** Combo bonus: +5 per combo level above the first, capped here. */
export const COMBO_STEP = 5;
export const COMBO_CAP = 25;

/** Letter values, Scrabble-style: rare letters are worth more. */
export const LETTER_VALUES = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5,
  l: 1, m: 3, n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4,
  w: 4, x: 8, y: 4, z: 10,
};

/** The letter bag fresh tiles bubble up from, weighted by English frequency. */
export const LETTER_BAG = 'aaaaaaaaabbccddeeeeeeeeeeeeffgghhiijjkkllllmmnnnnooooooooppqrrrrrrssssttttttuuuuvvwwxyyz';

export const ELEMENTS = [
  { id: 'fire', icon: '🔥', name: 'Fire', colour: '#ff7a59' },
  { id: 'water', icon: '💧', name: 'Water', colour: '#4fc3f7' },
  { id: 'leaf', icon: '🌿', name: 'Leaf', colour: '#7ed957' },
  { id: 'spark', icon: '⚡', name: 'Spark', colour: '#c792ea' },
];

export const PALETTE = {
  backdrop: '#171224',
  panel: '#221b33',
  panel2: '#2b2342',
  ink: '#f5efe6',
  muted: '#b3a8c9',
  gold: '#f2c94c',
  good: '#7ed957',
  bad: '#ff6b6b',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score, daily streak and last daily date live (this browser only). */
export const BEST_KEY = 'word-brew.best';
export const STREAK_KEY = 'word-brew.streak';
export const LAST_DAILY_KEY = 'word-brew.last-daily';
