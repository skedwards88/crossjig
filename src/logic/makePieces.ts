import type {LetterOrEmpty, PieceWithoutLocation} from "../Types";
import {assemblePiece} from "./assemblePiece";
import {getPieceDimension} from "./getPieceDimension";

export function makePieces(grid: LetterOrEmpty[][]): PieceWithoutLocation[] {
  const maxPieceLetters = 5;
  const maxPieceDimension = 3;
  const remainingGrid = structuredClone(grid);
  const piecesData = [];

  for (const [rowIndex, row] of remainingGrid.entries()) {
    for (const [colIndex, letter] of row.entries()) {
      if (!letter) {
        continue;
      }

      // if there is a letter at this index in the remaining grid,
      // remove the letter from the remaining grid and start a piece
      const pieceData = [
        {
          letter,
          top: 0,
          left: 0,
        },
      ];
      row[colIndex] = "";

      // from this starting point, look in each direction for a letter
      const directions: [number, number][] = [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ]; //todo can randomize order

      // Keep adding letters to the piece
      // until the piece has the max number of letters
      // or until we have searched around all of the letters in the piece
      for (const pieceDatum of pieceData) {
        for (const [rowOffset, colOffset] of directions) {
          if (pieceData.length >= maxPieceLetters) {
            break;
          }

          const top = pieceDatum.top;
          const left = pieceDatum.left;

          const newTop = top + rowOffset;
          const newLeft = left + colOffset;

          const neighborRow = remainingGrid[rowIndex + newTop];
          const neighbor = neighborRow?.[colIndex + newLeft];

          // skip if not a letter
          if (
            neighborRow === undefined ||
            neighbor === undefined ||
            neighbor === ""
          ) {
            continue;
          }

          const {numCols, numRows} = getPieceDimension([
            ...pieceData,
            {
              top: newTop,
              left: newLeft,
            },
          ]);

          // if adding this letter to the piece would exceed the max piece dimension, skip

          if (numCols > maxPieceDimension || numRows > maxPieceDimension) {
            continue;
          }

          // remove the letter from the remaining grid and add it to the piece
          pieceData.push({
            letter: neighbor,
            top: newTop,
            left: newLeft,
          });

          neighborRow[colIndex + newLeft] = "";
        }
      }
      piecesData.push({
        pieceData,
        rowIndex,
        colIndex,
      });
    }
  }

  const pieces = piecesData.map((data, index) =>
    assemblePiece({
      pieceData: data.pieceData,
      id: index,
      rowIndex: data.rowIndex,
      colIndex: data.colIndex,
    }),
  );
  return pieces;
}
