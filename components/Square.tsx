import React from 'react';
import { Player } from '../types';

interface SquareProps {
  value: Player;
  onClick: () => void;
  disabled: boolean;
  isWinningSquare: boolean;
}

const Square: React.FC<SquareProps> = ({ value, onClick, disabled, isWinningSquare }) => {
  
  // Determine styling based on value and state
  const baseClasses = "h-24 w-24 sm:h-32 sm:w-32 rounded-xl text-5xl sm:text-6xl font-bold flex items-center justify-center transition-all duration-200 shadow-lg";
  
  let colorClasses = "bg-slate-800 hover:bg-slate-700 text-transparent"; // Default empty state
  
  if (value === 'X') {
    colorClasses = "bg-slate-800 text-cyan-400 shadow-cyan-500/20";
  } else if (value === 'O') {
    colorClasses = "bg-slate-800 text-rose-400 shadow-rose-500/20";
  }

  if (isWinningSquare) {
    if (value === 'X') {
        colorClasses = "bg-cyan-900/50 text-cyan-300 border-2 border-cyan-400 shadow-cyan-400/50 scale-105 z-10";
    } else {
        colorClasses = "bg-rose-900/50 text-rose-300 border-2 border-rose-400 shadow-rose-400/50 scale-105 z-10";
    }
  }

  return (
    <button
      className={`${baseClasses} ${colorClasses} ${disabled ? 'cursor-default' : 'cursor-pointer hover:scale-105'}`}
      onClick={onClick}
      disabled={disabled}
    >
      {value && <span className="animate-pop">{value}</span>}
    </button>
  );
};

export default Square;