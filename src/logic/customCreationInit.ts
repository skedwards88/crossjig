import {getFromStorage} from "@skedwards88/shared-components/src/logic/safeStorage";
import type {
  BoardLocation,
  DragLocation,
  GameStateRandom,
  LetterOrEmpty,
  PoolLocation,
} from "../Types";
import {guardCustomCreationState} from "./customCreationStateValidation";
import {letters} from "@skedwards88/word_logic";

export type CustomCreationState = Omit<
  GameStateRandom,
  | "seed"
  | "maxShiftLeft"
  | "maxShiftRight"
  | "maxShiftUp"
  | "maxShiftDown"
  | "numLetters"
  | "allPiecesAreUsed"
  | "gameIsSolved"
  | "gameIsSolvedReason"
  | "hintTally"
  | "isResumedFromSave"
  | "isCustom"
  | "isDaily"
  | "isAdventure"
  // omitted to change type:
  | "gridSize"
  | "pieces"
  | "isCustomCreating"
> & {
  gridSize: 12;
  pieces: PieceInCustom[];
  isCustomCreating: true;
  representativeString: string;
  invalidReason: string;
};

// Unlike a puzzle piece:
// - no solution top/left
// - letters is [] instead of [][]
export type PieceInCustomWithoutLocation = {
  letters: LetterOrEmpty[][];
  id: number;
};

export type PieceInCustomPool = PieceInCustomWithoutLocation & PoolLocation;

export type PieceInCustomBoard = PieceInCustomWithoutLocation & BoardLocation;

export type PieceInCustomDrag = PieceInCustomWithoutLocation & DragLocation;

export type PieceInCustom =
  PieceInCustomPool | PieceInCustomBoard | PieceInCustomDrag;

export function customCreationInit({
  useSaved = true,
}: {
  useSaved?: boolean;
}): CustomCreationState {
  const savedState = useSaved
    ? getFromStorage("crossjigCustomCreation", guardCustomCreationState)
    : undefined;

  if (savedState) {
    return savedState;
  }

  const pieces: PieceInCustomPool[] = letters.map((letter, index) => {
    return {
      letters: [[letter]],
      boardTop: undefined,
      boardLeft: undefined,
      dragGroupTop: undefined,
      dragGroupLeft: undefined,
      id: index,
      poolIndex: index,
    };
  });

  return {
    pieces,
    gridSize: 12,
    dragCount: 0,
    representativeString: "",
    invalidReason: "",
    isCustomCreating: true,
  };
}
