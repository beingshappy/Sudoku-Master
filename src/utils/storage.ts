import { Grid, Difficulty } from './sudoku';

export interface GameState {
  puzzle: Grid;
  solution: Grid;
  currentGrid: Grid;
  difficulty: Difficulty;
  mistakes: number;
  time: number;
  startTime: number;
}

const STORAGE_KEY = 'sudoku_game_state';

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save game state:', error);
  }
}

export function loadGameState(): GameState | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error('Failed to load game state:', error);
  }
  return null;
}

export function clearGameState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear game state:', error);
  }
}
