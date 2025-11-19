import React from 'react';
import Square from './Square';
import { Player } from '../types';

interface BoardProps {
  squares: Player[];
  onClick: (i: number) => void;
  winningLine: number[] | null;
  isAiThinking: boolean;
}

const Board: React.FC<BoardProps> = ({ squares, onClick, winningLine, isAiThinking }) => {
  
  const renderSquare = (i: number) => {
    const isWinningSquare = winningLine?.includes(i) ?? false;
    const isOccupied = squares[i] !== null;
    
    // Disable clicking if it's occupied, if game won, or if AI is thinking
    const isDisabled = isOccupied || (winningLine !== null) || isAiThinking;

    return (
      <Square
        key={i}
        value={squares[i]}
        onClick={() => onClick(i)}
        disabled={isDisabled}
        isWinningSquare={isWinningSquare}
      />
    );
  };

  return (
    <div className="relative p-4 bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-slate-800 shadow-2xl">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {squares.map((_, i) => renderSquare(i))}
      </div>
      
      {/* Loading Overlay */}
      {isAiThinking && (
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] rounded-3xl z-20 flex items-center justify-center">
           <div className="flex flex-col items-center space-y-3">
              <div className="w-12 h-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-rose-300 font-semibold tracking-wider text-sm animate-pulse">GEMINI IS THINKING</span>
           </div>
        </div>
      )}
    </div>
  );
};

export default Board;