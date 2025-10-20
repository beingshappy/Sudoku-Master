import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X } from 'lucide-react';
import { SudokuGrid } from './components/SudokuGrid';
import { Controls } from './components/Controls';
import { NumberPad } from './components/NumberPad';
import { GameInfo } from './components/GameInfo';
import {
  Grid,
  Difficulty,
  generatePuzzle,
  cloneGrid,
  isValid,
  checkGrid,
  isGridComplete,
  solveSudokuSteps,
  SolverStep,
} from './utils/sudoku';
import { saveGameState, loadGameState, clearGameState } from './utils/storage';

function App() {
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [puzzle, setPuzzle] = useState<Grid>([]);
  const [solution, setSolution] = useState<Grid>([]);
  const [currentGrid, setCurrentGrid] = useState<Grid>([]);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [time, setTime] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [conflicts, setConflicts] = useState<Set<string>>(new Set());
  const [isComplete, setIsComplete] = useState(false);
  const [showValidation, setShowValidation] = useState(false);
  const [validationMessage, setValidationMessage] = useState('');
  const [isSolving, setIsSolving] = useState(false);
  const [solverHighlight, setSolverHighlight] = useState<{ row: number; col: number } | null>(null);
  const solverGeneratorRef = useRef<Generator<SolverStep> | null>(null);
  const solverIntervalRef = useRef<number | null>(null);

  const initializeGame = useCallback((diff: Difficulty = difficulty, loadSaved = true) => {
    if (loadSaved) {
      const saved = loadGameState();
      if (saved && saved.difficulty === diff) {
        setPuzzle(saved.puzzle);
        setSolution(saved.solution);
        setCurrentGrid(saved.currentGrid);
        setMistakes(saved.mistakes);
        const elapsed = Math.floor((Date.now() - saved.startTime) / 1000);
        setTime(saved.time + elapsed);
        setStartTime(saved.startTime);
        setConflicts(new Set());
        setIsComplete(false);
        return;
      }
    }

    const { puzzle: newPuzzle, solution: newSolution } = generatePuzzle(diff);
    setPuzzle(newPuzzle);
    setSolution(newSolution);
    setCurrentGrid(cloneGrid(newPuzzle));
    setMistakes(0);
    setTime(0);
    setStartTime(Date.now());
    setSelectedCell(null);
    setConflicts(new Set());
    setIsComplete(false);
    clearGameState();
  }, [difficulty]);

  useEffect(() => {
    initializeGame(difficulty, true);
  }, []);

  useEffect(() => {
    if (isComplete || isSolving) return;

    const interval = setInterval(() => {
      setTime((prevTime) => prevTime + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isComplete, isSolving]);

  useEffect(() => {
    if (!isComplete && !isSolving && currentGrid.length > 0) {
      saveGameState({
        puzzle,
        solution,
        currentGrid,
        difficulty,
        mistakes,
        time,
        startTime,
      });
    }
  }, [currentGrid, puzzle, solution, difficulty, mistakes, time, startTime, isComplete, isSolving]);

  const handleCellClick = (row: number, col: number) => {
    if (puzzle[row][col] === null && !isSolving) {
      setSelectedCell({ row, col });
    }
  };

  const handleNumberSelect = (num: number | null) => {
    if (!selectedCell || isSolving) return;

    const { row, col } = selectedCell;
    if (puzzle[row][col] !== null) return;

    const newGrid = cloneGrid(currentGrid);
    newGrid[row][col] = num;

    if (num !== null && solution[row][col] !== num) {
      setMistakes((prev) => prev + 1);
      setConflicts((prev) => new Set(prev).add(`${row}-${col}`));
      setTimeout(() => {
        setConflicts((prev) => {
          const newConflicts = new Set(prev);
          newConflicts.delete(`${row}-${col}`);
          return newConflicts;
        });
      }, 1000);
    } else if (num !== null) {
      setConflicts((prev) => {
        const newConflicts = new Set(prev);
        newConflicts.delete(`${row}-${col}`);
        return newConflicts;
      });
    }

    setCurrentGrid(newGrid);

    if (num !== null && isGridComplete(newGrid) && checkGrid(newGrid, solution)) {
      setIsComplete(true);
      clearGameState();
    }
  };

  const handleNewGame = () => {
    stopSolver();
    initializeGame(difficulty, false);
  };

  const handleReset = () => {
    stopSolver();
    setCurrentGrid(cloneGrid(puzzle));
    setMistakes(0);
    setTime(0);
    setStartTime(Date.now());
    setSelectedCell(null);
    setConflicts(new Set());
    setIsComplete(false);
    clearGameState();
  };

  const handleHint = () => {
    if (isSolving) return;

    const emptyCells: { row: number; col: number }[] = [];
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (currentGrid[row][col] === null) {
          emptyCells.push({ row, col });
        }
      }
    }

    if (emptyCells.length === 0) return;

    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const newGrid = cloneGrid(currentGrid);
    newGrid[randomCell.row][randomCell.col] = solution[randomCell.row][randomCell.col];
    setCurrentGrid(newGrid);
    setSelectedCell(randomCell);

    if (isGridComplete(newGrid) && checkGrid(newGrid, solution)) {
      setIsComplete(true);
      clearGameState();
    }
  };

  const stopSolver = () => {
    if (solverIntervalRef.current) {
      clearInterval(solverIntervalRef.current);
      solverIntervalRef.current = null;
    }
    solverGeneratorRef.current = null;
    setIsSolving(false);
    setSolverHighlight(null);
  };

  const handleSolve = () => {
    const gridToSolve = cloneGrid(currentGrid);
    solverGeneratorRef.current = solveSudokuSteps(gridToSolve);
    setIsSolving(true);

    solverIntervalRef.current = window.setInterval(() => {
      if (!solverGeneratorRef.current) {
        stopSolver();
        return;
      }

      const result = solverGeneratorRef.current.next();

      if (result.done) {
        stopSolver();
        setCurrentGrid(gridToSolve);
        setIsComplete(true);
        clearGameState();
      } else {
        const step = result.value;
        setSolverHighlight({ row: step.row, col: step.col });

        if (!step.isBacktrack) {
          setCurrentGrid(cloneGrid(gridToSolve));
        }
      }
    }, 50);
  };

  const handlePauseSolving = () => {
    stopSolver();
  };

  const handleValidate = () => {
    if (isSolving) return;

    const isValid = checkGrid(currentGrid, solution);
    setValidationMessage(isValid ? 'Looking good! Keep going!' : 'Some numbers are incorrect!');
    setShowValidation(true);
    setTimeout(() => setShowValidation(false), 2000);
  };

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!selectedCell || isSolving) return;

      if (e.key >= '1' && e.key <= '9') {
        handleNumberSelect(parseInt(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        handleNumberSelect(null);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [selectedCell, handleNumberSelect, isSolving]);

  if (puzzle.length === 0) {
    return (
      <div className="app loading">
        <motion.div
          className="loader"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
    );
  }

  return (
    <div className="app">
      <motion.header
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1>Sudoku Solver</h1>
      </motion.header>

      <main>
        <GameInfo time={time} mistakes={mistakes} />

        <motion.div
          className="game-container"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <SudokuGrid
            grid={currentGrid}
            puzzle={puzzle}
            selectedCell={selectedCell}
            onCellClick={handleCellClick}
            conflicts={conflicts}
            solverHighlight={solverHighlight}
          />

          <NumberPad onNumberSelect={handleNumberSelect} />
        </motion.div>

        <Controls
          difficulty={difficulty}
          onDifficultyChange={handleDifficultyChange}
          onNewGame={handleNewGame}
          onReset={handleReset}
          onHint={handleHint}
          onSolve={handleSolve}
          onValidate={handleValidate}
          isSolving={isSolving}
          onPauseSolving={handlePauseSolving}
        />
      </main>

      <AnimatePresence>
        {isComplete && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsComplete(false)}
          >
            <motion.div
              className="modal"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Trophy size={64} className="trophy-icon" />
              <h2>Congratulations!</h2>
              <p>You completed the puzzle!</p>
              <div className="modal-stats">
                <div>Time: {Math.floor(time / 60)}:{(time % 60).toString().padStart(2, '0')}</div>
                <div>Mistakes: {mistakes}</div>
              </div>
              <motion.button
                className="btn btn-primary"
                onClick={() => {
                  setIsComplete(false);
                  handleNewGame();
                }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                New Game
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showValidation && (
          <motion.div
            className="notification"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
          >
            <span>{validationMessage}</span>
            <button onClick={() => setShowValidation(false)}>
              <X size={20} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
