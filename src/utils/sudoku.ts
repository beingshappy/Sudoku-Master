export type Grid = (number | null)[][];
export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export const EMPTY_GRID: Grid = Array(9).fill(null).map(() => Array(9).fill(null));

export function isValid(grid: Grid, row: number, col: number, num: number): boolean {
  for (let x = 0; x < 9; x++) {
    if (grid[row][x] === num || grid[x][col] === num) {
      return false;
    }
  }

  const startRow = row - (row % 3);
  const startCol = col - (col % 3);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (grid[i + startRow][j + startCol] === num) {
        return false;
      }
    }
  }

  return true;
}

export function solveSudoku(grid: Grid): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === null) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(grid, row, col, num)) {
            grid[row][col] = num;
            if (solveSudoku(grid)) {
              return true;
            }
            grid[row][col] = null;
          }
        }
        return false;
      }
    }
  }
  return true;
}

export function generateSolvedGrid(): Grid {
  const grid: Grid = Array(9).fill(null).map(() => Array(9).fill(null));

  function fillGrid(grid: Grid): boolean {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === null) {
          const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
          for (const num of numbers) {
            if (isValid(grid, row, col, num)) {
              grid[row][col] = num;
              if (fillGrid(grid)) {
                return true;
              }
              grid[row][col] = null;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  fillGrid(grid);
  return grid;
}

export function generatePuzzle(difficulty: Difficulty): { puzzle: Grid; solution: Grid } {
  const solution = generateSolvedGrid();
  const puzzle = solution.map(row => [...row]);

  const cellsToRemove: Record<Difficulty, number> = {
    easy: 35,
    medium: 45,
    hard: 52,
    expert: 58,
  };

  const toRemove = cellsToRemove[difficulty];
  let removed = 0;

  while (removed < toRemove) {
    const row = Math.floor(Math.random() * 9);
    const col = Math.floor(Math.random() * 9);

    if (puzzle[row][col] !== null) {
      puzzle[row][col] = null;
      removed++;
    }
  }

  return { puzzle, solution };
}

export function checkGrid(grid: Grid, solution: Grid): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] !== null && grid[row][col] !== solution[row][col]) {
        return false;
      }
    }
  }
  return true;
}

export function isGridComplete(grid: Grid): boolean {
  return grid.every(row => row.every(cell => cell !== null));
}

export function isGridValid(grid: Grid): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] !== null) {
        const num = grid[row][col];
        grid[row][col] = null;
        if (!isValid(grid, row, col, num!)) {
          grid[row][col] = num;
          return false;
        }
        grid[row][col] = num;
      }
    }
  }
  return true;
}

export function cloneGrid(grid: Grid): Grid {
  return grid.map(row => [...row]);
}

export interface SolverStep {
  row: number;
  col: number;
  value: number;
  isBacktrack?: boolean;
}

export function* solveSudokuSteps(grid: Grid): Generator<SolverStep> {
  function* solve(grid: Grid): Generator<SolverStep, boolean> {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === null) {
          for (let num = 1; num <= 9; num++) {
            if (isValid(grid, row, col, num)) {
              grid[row][col] = num;
              yield { row, col, value: num };

              const result = yield* solve(grid);
              if (result) {
                return true;
              }

              grid[row][col] = null;
              yield { row, col, value: 0, isBacktrack: true };
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  yield* solve(grid);
}
