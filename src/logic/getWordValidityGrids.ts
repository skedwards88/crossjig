import {getGridFromPieces} from "../logic/getGridFromPieces";
import {transposeGrid} from "@skedwards88/word_logic";
import {isKnown} from "@skedwards88/word_logic";
import {trie} from "../logic/trie";
import type {LetterOrEmpty, PieceInGame} from "../Types";
import type {PieceInCustom} from "./customCreationInit";

function getHorizontalValidityGrid({
  grid,
  originalWords,
}: {
  grid: LetterOrEmpty[][];
  originalWords: string[];
}): boolean[][] {
  // return a 2D array of bools indicating whether
  // the position corresponds to a letter on the board
  // that is part of a valid horizontal word

  return grid.map((row) => {
    const validityRow = Array<boolean>(row.length).fill(false);
    let word = "";
    let startIndex = 0;

    // append a "" to the row to force a word ending at the end of the row
    for (const [columnIndex, letter] of [...row, ""].entries()) {
      // If there is a letter at the spot,
      // record the word start index if needed
      // and append the letter to the current word
      if (letter !== "") {
        if (word === "") {
          startIndex = columnIndex;
        }
        word += letter;
        continue;
      }

      // If there isn't a letter at the spot,
      // if the word is longer than 1 letter
      // and is one of the original words (in case the dictionary changed) or is a word in the dictionary
      // fill in the validity row.
      // Either way, reset the word
      if (
        word.length > 1 &&
        (originalWords.includes(word) || isKnown(word, trie).isWord)
      ) {
        validityRow.fill(true, startIndex, columnIndex);
      }
      word = "";
    }
    return validityRow;
  });
}

export function getWordValidityGrids({
  pieces,
  gridSize,
  originalWords = [],
}: {
  pieces: (PieceInGame | PieceInCustom)[];
  gridSize: number;
  originalWords?: string[];
}): [boolean[][], boolean[][]] {
  const grid = getGridFromPieces({pieces, gridSize, solution: false});

  const horizontalValidityGrid = getHorizontalValidityGrid({
    grid,
    originalWords,
  });

  const transposedGrid = transposeGrid(grid);
  const horizontalTransposedValidityGrid = getHorizontalValidityGrid({
    grid: transposedGrid,
    originalWords,
  });
  const verticalValidityGrid = transposeGrid(horizontalTransposedValidityGrid);

  return [horizontalValidityGrid, verticalValidityGrid];
}
