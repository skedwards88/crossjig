import {crosswordValidQ} from "@skedwards88/word_logic";
import {trie} from "../logic/trie";
import {getStringsFromPieces} from "./getStringsFromPieces";
import type {PieceInGame, PieceInBoard, LetterOrEmpty} from "../Types";

function getPieceOverlaps(
  boardPieces: PieceInBoard[],
  gridSize: number,
): {piecesOverlap: boolean; grid: LetterOrEmpty[][]} {
  let overlappingPiecesQ = false;

  const grid: LetterOrEmpty[][] = Array.from({length: gridSize}, () =>
    Array.from({length: gridSize}, () => ""),
  );

  for (const boardPiece of boardPieces) {
    const letters = boardPiece.letters;
    let top = boardPiece.boardTop;
    for (const letterRow of letters) {
      let left = boardPiece.boardLeft;
      for (const letter of letterRow) {
        if (letter) {
          if (grid[top][left]) {
            overlappingPiecesQ = true;
            break;
          }
          grid[top][left] = letter;
        }
        left += 1;
      }
      if (overlappingPiecesQ) {
        break;
      }
      top += 1;
    }
    if (overlappingPiecesQ) {
      break;
    }
  }
  return {piecesOverlap: overlappingPiecesQ, grid};
}

export function gameSolvedQ(
  pieces: PieceInGame[],
  gridSize: number,
): {
  gameIsSolved: boolean;
  reason: string;
} {
  const allPiecesAreUsed = pieces.every(
    (piece) => piece.boardTop != null && piece.boardLeft != null,
  );

  if (!allPiecesAreUsed) {
    return {
      gameIsSolved: false,
      reason: "All pieces must be used",
    };
  }

  const {piecesOverlap, grid} = getPieceOverlaps(pieces, gridSize);

  if (piecesOverlap) {
    return {
      gameIsSolved: false,
      reason: "No pieces may overlap",
    };
  }

  const originalWords = getStringsFromPieces({
    pieces,
    gridSize,
    solution: true,
  });

  const {gameIsSolved, reason} = crosswordValidQ({
    grid,
    trie,
    exceptedWords: originalWords,
  });

  return {
    gameIsSolved,
    reason,
  };
}
