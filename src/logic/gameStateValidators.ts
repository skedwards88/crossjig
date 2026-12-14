import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isArrayOf,
  isBoolean,
  isNonNegativeInteger,
  isString,
  optional,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import type {
  BaseGameState,
  GameStateAdventure,
  GameStateCustom,
  GameStateDaily,
  GameStateRandom,
} from "../Types";
import {isDragState} from "./dragStateValidators";
import {isPieceInGame} from "./pieceValidators";
import {isStats} from "./statsValidators";

const baseGameStateValidators: Validators<BaseGameState> = {
  seed: isString,
  maxShiftLeft: isNonNegativeInteger,
  maxShiftRight: isNonNegativeInteger,
  maxShiftUp: isNonNegativeInteger,
  maxShiftDown: isNonNegativeInteger,
  numLetters: isNonNegativeInteger,
  dragCount: isNonNegativeInteger,
  gridSize: isNonNegativeInteger,
  hintTally: isNonNegativeInteger,
  allPiecesAreUsed: isBoolean,
  isResumedFromSave: isBoolean,
  gameIsSolved: isBoolean,
  gameIsSolvedReason: isString,
  pieces: (input) => isArrayOf(input, isPieceInGame, false),
  dragState: (input) => optional(input, isDragState),
  isCustomCreating: (input) => optional(input, (input) => input === false),
};

const gameStateRandomValidators: Validators<GameStateRandom> = {
  ...baseGameStateValidators,
  isCustom: (input) => input === false,
  isDaily: (input) => input === false,
  isAdventure: (input) => input === false,
};

const gameStateCustomValidators: Validators<GameStateCustom> = {
  ...baseGameStateValidators,
  isCustom: (input) => input === true,
  isDaily: (input) => input === false,
  isAdventure: (input) => input === false,
};

const gameStateDailyValidators: Validators<GameStateDaily> = {
  ...baseGameStateValidators,
  isCustom: (input) => input === false,
  isDaily: (input) => input === true,
  isAdventure: (input) => input === false,
  stats: isStats,
};

const gameStateAdventureValidators: Validators<GameStateAdventure> = {
  ...baseGameStateValidators,
  isCustom: (input) => input === false,
  isDaily: (input) => input === false,
  isAdventure: (input) => input === true,
  currentLevel: isNonNegativeInteger,
  totalHints: isNonNegativeInteger,
  adventureComplete: isBoolean,
};

export function guardGameStateRandom(
  gameState: unknown,
): GameStateRandom | undefined {
  return validateObject(gameState, gameStateRandomValidators)
    ? gameState
    : undefined;
}

export function guardGameStateCustom(
  gameState: unknown,
): GameStateCustom | undefined {
  return validateObject(gameState, gameStateCustomValidators)
    ? gameState
    : undefined;
}

export function guardGameStateDaily(
  gameState: unknown,
): GameStateDaily | undefined {
  return validateObject(gameState, gameStateDailyValidators)
    ? gameState
    : undefined;
}

export function guardGameStateAdventure(
  gameState: unknown,
): GameStateAdventure | undefined {
  return validateObject(gameState, gameStateAdventureValidators)
    ? gameState
    : undefined;
}
