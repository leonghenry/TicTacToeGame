import { Player, WinResult } from '../types';

export const calculateWinner = (squares: Player[]): WinResult => {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], line: lines[i], isDraw: false };
    }
  }

  const isDraw = squares.every((square) => square !== null);
  
  return {
    winner: null,
    line: null,
    isDraw: isDraw,
  };
};

export const isBoardEmpty = (squares: Player[]): boolean => {
    return squares.every(s => s === null);
}