import {gameInit} from "./gameInit";
import type {
  GameState,
  GameStateAdventure,
  GameStateCustom,
  GameStateDaily,
  GameStateRandom,
} from "../Types";
import {gameSolvedQ} from "./gameSolvedQ";
import {dragReducer, type DragReducerPayload} from "./dragReducer";
import {giveHint} from "./giveHint";

export type GameReducerPayload =
  | {
      action: "newGame";
      numLetters: number;
    }
  | {
      action: "newGame";
      seed: string;
      isCustom: true;
    }
  | {action: "getHint"}
  | DragReducerPayload;

function getCompletionData(currentState: GameState): {
  allPiecesAreUsed: boolean;
  gameIsSolved: boolean;
  gameIsSolvedReason: string;
} {
  const {gameIsSolved, reason: gameIsSolvedReason} = gameSolvedQ(
    currentState.pieces,
    currentState.gridSize,
  );

  return {
    allPiecesAreUsed: gameIsSolvedReason !== "All pieces must be used",
    gameIsSolved,
    gameIsSolvedReason,
  };
}

export function updateCompletionState<S extends GameState>(gameState: S): S {
  return {
    ...gameState,
    ...getCompletionData(gameState),
  };
}

export function gameReducer(
  currentState: GameStateAdventure,
  payload: GameReducerPayload,
): GameStateAdventure;

export function gameReducer(
  currentState: GameStateDaily,
  payload: GameReducerPayload,
): GameStateDaily;

export function gameReducer(
  currentState: GameStateCustom,
  payload: GameReducerPayload,
): GameStateCustom;

export function gameReducer(
  currentState: GameStateRandom,
  payload: GameReducerPayload,
): GameStateRandom;

export function gameReducer(
  currentState: GameState,
  payload: GameReducerPayload,
): GameState;

export function gameReducer(
  currentState: GameState,
  payload: GameReducerPayload,
): GameState {
  if (payload.action === "newGame") {
    if ("isCustom" in payload) {
      return gameInit({
        isCustom: true,
        seed: payload.seed,
        useSaved: false,
      });
    }
    return gameInit({
      ...("numLetters" in payload && {numLetters: payload.numLetters}), // overly verbose checking for TS
      useSaved: false,
    });
  } else if (payload.action === "getHint") {
    const newPieces = giveHint(currentState);

    const updatedState = updateCompletionState({
      ...currentState,
      pieces: newPieces,
      hintTally: currentState.hintTally + 1,
    });

    return updatedState;
  }
  return dragReducer(currentState, payload);
}
