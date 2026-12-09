import { GAME } from '../data/game.js';
import { hydrateState } from './state.js';

export function loadState() {
  try { return hydrateState(JSON.parse(localStorage.getItem(GAME.saveKey))); }
  catch { return hydrateState(null); }
}

export function saveState(state) {
  state.updatedAt = new Date().toISOString();
  localStorage.setItem(GAME.saveKey, JSON.stringify(state));
}

export function clearState() { localStorage.removeItem(GAME.saveKey); }
