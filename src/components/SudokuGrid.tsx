import { motion } from 'framer-motion';
import { Grid } from '../utils/sudoku';

interface SudokuGridProps {
  grid: Grid;
  puzzle: Grid;
  selectedCell: { row: number; col: number } | null;
  onCellClick: (row: number, col: number) => void;
  conflicts: Set<string>;
  solverHighlight: { row: number; col: number } | null;
}

export function SudokuGrid({
  grid,
  puzzle,
  selectedCell,
  onCellClick,
  conflicts,
  solverHighlight
}: SudokuGridProps) {
  const getCellClass = (row: number, col: number): string => {
    const classes: string[] = ['cell'];

    if (puzzle[row][col] !== null) {
      classes.push('cell-fixed');
    }

    if (selectedCell?.row === row && selectedCell?.col === col) {
      classes.push('cell-selected');
    }

    if (conflicts.has(`${row}-${col}`)) {
      classes.push('cell-error');
    }

    if (solverHighlight?.row === row && solverHighlight?.col === col) {
      classes.push('cell-solver-highlight');
    }

    return classes.join(' ');
  };

  return (
    <div className="sudoku-grid">
      {grid.map((row, rowIndex) => (
        <div key={rowIndex} className="sudoku-row">
          {row.map((cell, colIndex) => (
            <motion.button
              key={`${rowIndex}-${colIndex}`}
              className={getCellClass(rowIndex, colIndex)}
              onClick={() => onCellClick(rowIndex, colIndex)}
              disabled={puzzle[rowIndex][colIndex] !== null}
              whileHover={{ scale: puzzle[rowIndex][colIndex] === null ? 1.05 : 1 }}
              whileTap={{ scale: puzzle[rowIndex][colIndex] === null ? 0.95 : 1 }}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.2,
                delay: (rowIndex * 9 + colIndex) * 0.005
              }}
            >
              {cell !== null && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  {cell}
                </motion.span>
              )}
            </motion.button>
          ))}
        </div>
      ))}
    </div>
  );
}
