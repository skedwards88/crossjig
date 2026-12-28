import {isLetter} from "@skedwards88/word_logic";
import type {LetterOrEmpty} from "../Types";
import {accessIndexSafely} from "@skedwards88/word_logic";

export default function getPatternsForRow(
  grid: LetterOrEmpty[][],
  rowIndex: number,
  minLength: number,
): [string, number][] {
  // For a specified row in the grid,
  // get the regex patterns that could make a new word in that row
  // in the form [[pattern, column index where pattern starts],...]
  const patterns: [string, number][] = [];
  const row = accessIndexSafely(grid, rowIndex);

  for (
    let startPosition = 0;
    startPosition < row.length - minLength + 1;
    startPosition++
  ) {
    // If the previous element was a letter, skip
    if (isLetter(row[startPosition - 1])) {
      continue;
    }

    let pattern = "";
    let includesLetter = false;
    let includesWild = false;

    for (
      let currentPosition = startPosition;
      currentPosition < row.length;
      currentPosition++
    ) {
      const currentCell = row[currentPosition];

      if (
        // If there isn't a letter at this position
        // and there is a letter above or below this position,
        // stop building the pattern
        !isLetter(currentCell) &&
        (Boolean(grid[rowIndex - 1]?.[currentPosition]) ||
          Boolean(grid[rowIndex + 1]?.[currentPosition]))
      ) {
        break;
      }

      // Add the element to the pattern
      // (the current letter if there is one, otherwise any letter)
      // and record whether the pattern includes a letter or wild
      if (isLetter(currentCell)) {
        pattern += currentCell;
        includesLetter = true;
      } else {
        pattern += "[A-Za-z]";
        includesWild = true;
      }

      // only push the pattern if
      // - it includes a letter AND a wild
      // - it is at least the minimum length
      // - the next element is not a letter
      if (
        includesLetter &&
        includesWild &&
        currentPosition - startPosition + 1 >= minLength &&
        !isLetter(row[currentPosition + 1])
      ) {
        patterns.push([pattern, startPosition]);
      }
    }
  }

  return patterns;
}
