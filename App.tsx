import React, { useState, useEffect, useCallback } from 'react';
import Board from './components/Board';
import { Player, GameStatus, WinResult } from './types';
import { calculateWinner } from './utils/gameUtils';
import { getGeminiMove } from './services/geminiService';
import { GoogleGenAI } from '@google/genai';

// Ensure API Key is available or show error
const API_KEY = process.env.API_KEY;

const App: React.FC = () => {
  const [squares, setSquares] = useState<Player[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState<boolean>(true); // User is X
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.PLAYING);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [turnCount, setTurnCount] = useState<number>(0);

  // Reset Game
  const handleReset = useCallback(() => {
    setSquares(Array(9).fill(null));
    setXIsNext(true);
    setGameStatus(GameStatus.PLAYING);
    setWinningLine(null);
    setIsAiThinking(false);
    setTurnCount(0);
  }, []);

  // Handle User Move
  const handleSquareClick = (i: number) => {
    // If game over or square occupied or AI thinking, return
    if (squares[i] || gameStatus !== GameStatus.PLAYING || isAiThinking) {
      return;
    }

    const newSquares = [...squares];
    newSquares[i] = 'X';
    
    setSquares(newSquares);
    setXIsNext(false); // Pass turn to O (AI)
    setTurnCount(prev => prev + 1);
  };

  // Check for winner after every board update
  useEffect(() => {
    const result: WinResult = calculateWinner(squares);
    if (result.winner) {
      setGameStatus(GameStatus.WON);
      setWinningLine(result.line);
    } else if (result.isDraw) {
      setGameStatus(GameStatus.DRAW);
    }
  }, [squares]);

  // Handle AI Turn
  useEffect(() => {
    // If it's not X's turn (meaning it's O's turn), game is playing, and no winner yet
    if (!xIsNext && gameStatus === GameStatus.PLAYING) {
      const makeAiMove = async () => {
        setIsAiThinking(true);
        
        // Artificial delay for better UX (so moves don't happen instantly/jarringly)
        // unless it's the very late game where speed matters less.
        const minDelay = new Promise(resolve => setTimeout(resolve, 600));
        
        try {
          const moveIndex = await getGeminiMove(squares);
          
          await minDelay; // Wait for at least the min delay

          if (moveIndex !== -1) {
             setSquares(prev => {
                 const newSquares = [...prev];
                 // Ensure the spot is still empty (race condition check)
                 if (!newSquares[moveIndex]) {
                     newSquares[moveIndex] = 'O';
                 }
                 return newSquares;
             });
             setXIsNext(true);
             setTurnCount(c => c + 1);
          }
        } catch (error) {
            console.error("AI Move failed", error);
            // In a real app, you might handle this gracefully (e.g., toast error)
            // Here we might reset turn to user or auto-win user
        } finally {
          setIsAiThinking(false);
        }
      };

      makeAiMove();
    }
  }, [xIsNext, gameStatus, squares]);

  if (!API_KEY) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-3xl font-bold text-rose-500">Configuration Error</h1>
          <p className="text-slate-300">API Key is missing. Please check your environment variables.</p>
        </div>
      </div>
    );
  }

  // Helper to get status text
  const getStatusText = () => {
    if (gameStatus === GameStatus.WON) {
        return !xIsNext ? "User (X) Wins!" : "Gemini (O) Wins!"; // Inverted logic because turn flips after move
    }
    if (gameStatus === GameStatus.DRAW) return "It's a Draw!";
    if (isAiThinking) return "Gemini is thinking...";
    return xIsNext ? "Your Turn (X)" : "Gemini's Turn (O)";
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-100 p-4">
      
      {/* Header Section */}
      <div className="mb-8 text-center space-y-2">
        <div className="inline-flex items-center space-x-3 mb-2 bg-slate-900/80 px-4 py-2 rounded-full border border-slate-800">
            <span className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.8)]"></span>
            <span className="text-xs font-bold tracking-widest text-slate-400 uppercase">Gemini 2.5 Flash</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">Tic</span>
          <span className="mx-2 text-slate-600">-</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-purple-600">Tac</span>
          <span className="mx-2 text-slate-600">-</span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-600">Toe</span>
        </h1>
        <p className="text-slate-400 text-sm md:text-base max-w-xs mx-auto">
            Challenge Google's AI. Can you beat the machine?
        </p>
      </div>

      {/* Status Bar */}
      <div className={`mb-6 px-6 py-3 rounded-xl font-bold text-lg tracking-wide transition-all duration-300 border
        ${gameStatus === GameStatus.PLAYING 
            ? (xIsNext ? "bg-cyan-950/30 text-cyan-400 border-cyan-900/50" : "bg-rose-950/30 text-rose-400 border-rose-900/50") 
            : gameStatus === GameStatus.WON 
                ? "bg-emerald-950/50 text-emerald-400 border-emerald-500/50 scale-110 shadow-lg shadow-emerald-900/20" 
                : "bg-slate-800 text-slate-300 border-slate-700"
        }`}>
        {getStatusText()}
      </div>

      {/* Game Board */}
      <div className="mb-8">
        <Board 
            squares={squares} 
            onClick={handleSquareClick} 
            winningLine={winningLine}
            isAiThinking={isAiThinking}
        />
      </div>

      {/* Controls */}
      <button
        onClick={handleReset}
        className="group relative inline-flex items-center justify-center px-8 py-3 font-bold text-white transition-all duration-200 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-700 hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-600 focus:ring-offset-slate-900"
      >
        <span className="mr-2 text-xl transition-transform group-hover:-rotate-180">↻</span>
        {gameStatus === GameStatus.PLAYING ? "Restart Game" : "Play Again"}
        <div className="absolute inset-0 rounded-lg ring-1 ring-white/10 group-hover:ring-white/20" />
      </button>

        {/* Footer */}
      <footer className="mt-12 text-slate-600 text-xs">
         Powered by Google Gemini API
      </footer>

    </div>
  );
};

export default App;