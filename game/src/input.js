// Word Brew's controls: keyboard and mouse/touch, both feeding the same actions.
// main.js owns what each action does; this file only translates events into them.
export const ACTION_BREW = 'brew';
export const ACTION_SHUFFLE = 'shuffle';
export const ACTION_NEW_RACK = 'newrack';
export const ACTION_CLEAR = 'clear';
export const ACTION_DAILY = 'daily';
export const ACTION_FREE = 'free';
export const ACTION_TITLE = 'title';

/**
 * Wire the page: `onAction(action)` fires for every button and key,
 * `onLetter(detail)` for letter keys and tile taps (a tile index or a letter).
 */
export function createInput({ onAction, onLetter, onBackspace }) {
  function onKey(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      event.preventDefault();
      onLetter(key.toLowerCase());
    } else if (key === 'Enter') {
      event.preventDefault();
      onAction(ACTION_BREW);
    } else if (key === 'Backspace') {
      event.preventDefault();
      onBackspace();
    } else if (key === 'Escape') {
      event.preventDefault();
      onAction(ACTION_CLEAR);
    }
  }

  function onClick(event) {
    const actionButton = event.target.closest('[data-action]');
    if (actionButton) {
      onAction(actionButton.dataset.action);
      return;
    }
    const tile = event.target.closest('[data-tile]');
    if (tile) onLetter(tile.dataset.tile);
  }

  window.addEventListener('keydown', onKey);
  document.addEventListener('click', onClick);
}
