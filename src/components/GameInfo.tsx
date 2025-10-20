import { motion } from 'framer-motion';
import { Clock, AlertCircle } from 'lucide-react';

interface GameInfoProps {
  time: number;
  mistakes: number;
}

export function GameInfo({ time, mistakes }: GameInfoProps) {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="game-info">
      <motion.div
        className="info-card"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Clock size={24} />
        <div className="info-content">
          <span className="info-label">Time</span>
          <span className="info-value">{formatTime(time)}</span>
        </div>
      </motion.div>

      <motion.div
        className="info-card"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <AlertCircle size={24} />
        <div className="info-content">
          <span className="info-label">Mistakes</span>
          <span className="info-value mistakes-value">{mistakes}</span>
        </div>
      </motion.div>
    </div>
  );
}
