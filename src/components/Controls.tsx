import { motion } from 'framer-motion';
import { Play, RotateCcw, Lightbulb, CheckCircle, Pause } from 'lucide-react';
import { Difficulty } from '../utils/sudoku';

interface ControlsProps {
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onNewGame: () => void;
  onReset: () => void;
  onHint: () => void;
  onSolve: () => void;
  onValidate: () => void;
  isSolving: boolean;
  onPauseSolving: () => void;
}

const difficulties: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

export function Controls({
  difficulty,
  onDifficultyChange,
  onNewGame,
  onReset,
  onHint,
  onSolve,
  onValidate,
  isSolving,
  onPauseSolving
}: ControlsProps) {
  return (
    <div className="controls">
      <div className="difficulty-selector">
        {difficulties.map((diff) => (
          <motion.button
            key={diff}
            className={`difficulty-btn ${difficulty === diff ? 'active' : ''}`}
            onClick={() => {
              onDifficultyChange(diff);
              onNewGame();
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {diff.charAt(0).toUpperCase() + diff.slice(1)}
          </motion.button>
        ))}
      </div>

      <div className="action-buttons">
        <motion.button
          className="btn btn-primary"
          onClick={onNewGame}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <RotateCcw size={20} />
          New Game
        </motion.button>

        <motion.button
          className="btn btn-secondary"
          onClick={onReset}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <RotateCcw size={20} />
          Reset
        </motion.button>

        <motion.button
          className="btn btn-hint"
          onClick={onHint}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Lightbulb size={20} />
          Hint
        </motion.button>

        <motion.button
          className="btn btn-validate"
          onClick={onValidate}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <CheckCircle size={20} />
          Validate
        </motion.button>

        <motion.button
          className={`btn ${isSolving ? 'btn-pause' : 'btn-solve'}`}
          onClick={isSolving ? onPauseSolving : onSolve}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {isSolving ? <Pause size={20} /> : <Play size={20} />}
          {isSolving ? 'Pause' : 'Solve'}
        </motion.button>
      </div>
    </div>
  );
}
