export type Player = 'X' | 'O' | null;

export interface BoardState {
  squares: Player[];
}

export interface WinResult {
  winner: Player;
  line: number[] | null; // Indices of the winning line
  isDraw: boolean;
}

export enum GameStatus {
  PLAYING = 'PLAYING',
  WON = 'WON',
  DRAW = 'DRAW',
}