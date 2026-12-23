import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isArrayOfArrayOf,
  isNonNegativeInteger,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import type {
  PieceInCustom,
  PieceInCustomWithoutLocation,
} from "./customCreationInit";
import {isLetter} from "@skedwards88/word_logic";
import type {
  BoardLocation,
  DragLocation,
  LetterOrEmpty,
  PieceInGame,
  PieceWithoutLocation,
  PoolLocation,
} from "../Types";
import {getFirstRowLength} from "./getFirstRowLength";

function isUndefined(input: unknown): input is undefined {
  return input === undefined;
}

function isLetterOrEmpty(input: unknown): input is LetterOrEmpty {
  return input === "" || isLetter(input);
}

function isPieceLetters(
  input: unknown,
  maxPieceSize = 3,
  allowSoloEmpty = false,
): input is LetterOrEmpty[][] {
  // must be 1-maxPieceSize rows of 1-maxPieceSize columns of letter or ""
  // all rows must be same length, all columns must be same length
  // [[""]] not allowed unless allowSoloEmpty is true (custom builder adds this placeholder piece during drag)
  return (
    isArrayOfArrayOf(input, isLetterOrEmpty, false) &&
    input.length <= maxPieceSize &&
    input.every(
      (row) =>
        row.length <= maxPieceSize && row.length === getFirstRowLength(input),
    ) &&
    (allowSoloEmpty || input.some((row) => row.some((cell) => cell !== "")))
  );
}

const basePieceValidators: Validators<PieceWithoutLocation> = {
  letters: isPieceLetters,
  id: isNonNegativeInteger,
  solutionTop: isNonNegativeInteger,
  solutionLeft: isNonNegativeInteger,
};

const baseCustomPieceValidators: Validators<PieceInCustomWithoutLocation> = {
  letters: (input) => isPieceLetters(input, 1, true),
  id: isNonNegativeInteger,
};

const poolLocationValidators: Validators<PoolLocation> = {
  poolIndex: isNonNegativeInteger,
  boardTop: isUndefined,
  boardLeft: isUndefined,
  dragGroupTop: isUndefined,
  dragGroupLeft: isUndefined,
};

const boardLocationValidators: Validators<BoardLocation> = {
  poolIndex: isUndefined,
  boardTop: isNonNegativeInteger,
  boardLeft: isNonNegativeInteger,
  dragGroupTop: isUndefined,
  dragGroupLeft: isUndefined,
};

const dragLocationValidators: Validators<DragLocation> = {
  poolIndex: isUndefined,
  boardTop: isUndefined,
  boardLeft: isUndefined,
  dragGroupTop: isNonNegativeInteger,
  dragGroupLeft: isNonNegativeInteger,
};

export function isPieceInGame(input: unknown): input is PieceInGame {
  return (
    validateObject(input, {
      ...basePieceValidators,
      ...poolLocationValidators,
    }) ||
    validateObject(input, {
      ...basePieceValidators,
      ...boardLocationValidators,
    }) ||
    validateObject(input, {...basePieceValidators, ...dragLocationValidators})
  );
}

export function isPieceInCustom(input: unknown): input is PieceInCustom {
  return (
    validateObject(input, {
      ...baseCustomPieceValidators,
      ...poolLocationValidators,
    }) ||
    validateObject(input, {
      ...baseCustomPieceValidators,
      ...boardLocationValidators,
    }) ||
    validateObject(input, {
      ...baseCustomPieceValidators,
      ...dragLocationValidators,
    })
  );
}
