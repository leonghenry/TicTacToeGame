import { GoogleGenAI, Type } from "@google/genai";
import { Player } from "../types";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API Key is missing");
    }
    return new GoogleGenAI({ apiKey });
};

export const getGeminiMove = async (board: Player[]): Promise<number> => {
  const ai = getClient();

  // Map the board to a friendly string format for the prompt
  const boardRepresentation = board.map((cell, index) => {
      return cell === null ? `(${index}: empty)` : `(${index}: ${cell})`;
  }).join(', ');

  const prompt = `
    You are playing a game of Tic-Tac-Toe. You are player 'O'. 
    The human opponent is player 'X'.
    
    The current board state is:
    [${boardRepresentation}]
    
    The board indices are 0 through 8 (0 is top-left, 8 is bottom-right).
    
    Your goal is to WIN. If you cannot win immediately, you MUST BLOCK the opponent from winning. 
    If neither is possible, choose the strategically best available move (center or corners are usually best).
    
    Analyze the board carefully. Return the index (0-8) of your next move.
    Ensure the chosen index is currently marked as 'empty'.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            moveIndex: {
              type: Type.INTEGER,
              description: "The index (0-8) of the best move.",
            },
            reasoning: {
                type: Type.STRING,
                description: "Short explanation of why this move was chosen."
            }
          },
          required: ["moveIndex"],
        },
        temperature: 0.1, // Low temperature for deterministic/logical play
      },
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");

    const resultJson = JSON.parse(resultText);
    
    // Basic validation to ensure AI didn't hallucinate an occupied spot
    const move = resultJson.moveIndex;
    if (move < 0 || move > 8 || board[move] !== null) {
        console.warn(`AI attempted invalid move ${move}. Finding fallback.`);
        // Fallback: find first empty slot
        const fallback = board.findIndex(cell => cell === null);
        return fallback;
    }

    return move;

  } catch (error) {
    console.error("Error getting AI move:", error);
    // Fallback if API fails: pick a random empty spot
    const emptyIndices = board.map((val, idx) => val === null ? idx : -1).filter(val => val !== -1);
    if (emptyIndices.length > 0) {
        const randomIndex = Math.floor(Math.random() * emptyIndices.length);
        return emptyIndices[randomIndex];
    }
    return -1; // Should not happen if game check is done before call
  }
};