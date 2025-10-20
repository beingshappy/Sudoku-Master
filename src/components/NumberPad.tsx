import { motion } from 'framer-motion';
import { Eraser } from 'lucide-react';

interface NumberPadProps {
  onNumberSelect: (num: number | null) => void;
}

export function NumberPad({ onNumberSelect }: NumberPadProps) {
  return (
    <div className="number-pad">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
        <motion.button
          key={num}
          className="number-btn"
          onClick={() => onNumberSelect(num)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {num}
        </motion.button>
      ))}
      <motion.button
        className="number-btn erase-btn"
        onClick={() => onNumberSelect(null)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Eraser size={20} />
      </motion.button>
    </div>
  );
}
