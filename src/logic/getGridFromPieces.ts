import type {LetterOrEmpty, PieceInGame, PieceWithoutLocation} from "../Types";
import type {PieceInCustom} from "./customCreationInit";

export function getGridFromPieces({
  pieces,
  gridSize,
  solution,
}:
  | {pieces: PieceWithoutLocation[]; gridSize: number; solution: true}
  | {
      pieces: (PieceInGame | PieceInCustom)[];
      gridSize: number;
      solution: false;
    }): LetterOrEmpty[][] {
  // Compiles a 2D array representing the letter locations on the board
  // If solution is true, uses the solutionTop/solutionLeft value of each piece
  // otherwise, uses the boardTop/boardLeft value

  const grid: LetterOrEmpty[][] = Array.from({length: gridSize}, () =>
    Array.from({length: gridSize}, () => ""),
  );

  for (const piece of pieces) {
    let pieceTop: number;
    let pieceLeft: number;
    if (solution) {
      // shouldn't get hit but required for ts
      if (!("solutionTop" in piece)) {
        throw new Error("not solution piece");
      }

      pieceTop = piece.solutionTop;
      pieceLeft = piece.solutionLeft;
    } else {
      if (!("boardTop" in piece) || piece.boardTop === undefined) {
        continue;
      }
      pieceTop = piece.boardTop;
      pieceLeft = piece.boardLeft;
    }

    let top = pieceTop;
    for (const letterRow of piece.letters) {
      let left = pieceLeft;
      for (const letter of letterRow) {
        if (letter) {
          const row = grid[top];
          if (row?.[left] === undefined) {
            throw new Error("A piece falls outside of the grid boundary.");
          }
          row[left] = letter;
        }
        left += 1;
      }
      top += 1;
    }
  }

  return grid;
}
