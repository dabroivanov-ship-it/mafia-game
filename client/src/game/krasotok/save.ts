import { GAME } from '../../content/krasotok/game';
import { hydrateState, type KrasotokState } from './state';

export function loadState(): KrasotokState {
  try {
    const raw = localStorage.getItem(GAME.saveKey);
    return hydrateState(raw ? JSON.parse(raw) : null);
  } catch {
    return hydrateState(null);
  }
}

export function saveState(state: KrasotokState): void {
  state.updatedAt = new Date().toISOString();
  localStorage.setItem(GAME.saveKey, JSON.stringify(state));
}

export function clearState(): void {
  localStorage.removeItem(GAME.saveKey);
}
