import type {PieceInBoard, PieceInDrag} from "../Types";
import type {PieceInCustomBoard, PieceInCustomDrag} from "./customCreationInit";

// Returns a grid with the number of letters at each location in the grid
export function getLetterCountPerSquare(
  height: number,
  width: number,
  pieces: (
    PieceInBoard | PieceInDrag | PieceInCustomBoard | PieceInCustomDrag
  )[],
): number[][] {
  const grid = Array(height)
    .fill(undefined)
    .map(() => Array<number>(width).fill(0));

  for (const piece of pieces) {
    const letters = piece.letters;
    let top = piece.boardTop ?? piece.dragGroupTop;
    for (const letterRow of letters) {
      let left = piece.boardLeft ?? piece.dragGroupLeft;
      for (const letter of letterRow) {
        if (letter) {
          grid[top][left]++;
        }
        left++;
      }
      top++;
    }
  }
  return grid;
}
