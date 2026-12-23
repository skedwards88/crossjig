import {generatePuzzle} from "./generatePuzzle";
import {getRandomSeed} from "@skedwards88/shared-components/src/logic/getRandomSeed";
import getDailySeed from "../logic/getDailySeed";
import {getNumLettersForDay} from "./getNumLettersForDay";
import {getGridSizeForLetters} from "./getGridSizeForLetters";
import {generatePuzzleFromRepresentativeString} from "./generatePuzzleFromRepresentativeString";
import {getFromStorage} from "@skedwards88/shared-components/src/logic/safeStorage";
import {ADVENTURE_LEVELS, generateAdventurePuzzle} from "./adventure";
import type {
  GameState,
  GameStateAdventure,
  GameStateCustom,
  GameStateDaily,
  GameStateRandom,
  Puzzle,
  Stats,
} from "../Types";
import {
  guardGameStateAdventure,
  guardGameStateCustom,
  guardGameStateDaily,
  guardGameStateRandom,
} from "./gameStateValidators";
import {accessIndexSafely} from "./accessIndexSafely";

type BaseArgs = {
  seed: string;
  puzzle: Puzzle;
  numLetters: number;
  stats?: Stats;
  totalHints?: number;
  currentLevel?: number;
  adventureComplete?: boolean;
  isCustom?: boolean;
  isDaily?: boolean;
  isAdventure?: boolean;
};

export function applyBaseState(
  args: BaseArgs & {isDaily: true; stats: Stats},
): GameStateDaily;

export function applyBaseState(
  args: BaseArgs & {isCustom: true},
): GameStateCustom;

export function applyBaseState(
  args: BaseArgs & {
    isAdventure: true;
    totalHints: number;
    currentLevel: number;
    adventureComplete: boolean;
  },
): GameStateAdventure;

export function applyBaseState(args: BaseArgs): GameStateRandom;

export function applyBaseState({
  seed,
  puzzle,
  numLetters,
  stats,
  totalHints,
  currentLevel,
  adventureComplete,
  isCustom = false,
  isDaily = false,
  isAdventure = false,
}: BaseArgs): GameState {
  const commonFields = {
    seed,
    ...puzzle,
    numLetters,
    allPiecesAreUsed: false,
    gameIsSolved: false,
    gameIsSolvedReason: "",
    hintTally: 0,
    dragCount: 0,
    dragState: undefined,
    isResumedFromSave: false,
  };

  if (isDaily) {
    if (!stats) {
      throw new Error("stats missing");
    }
    return {
      ...commonFields,
      stats,
      isDaily: true,
      isCustom,
      isAdventure: false,
    };
  }

  if (isAdventure) {
    if (
      totalHints === undefined ||
      currentLevel === undefined ||
      adventureComplete === undefined
    ) {
      throw new Error("adventure fields missing");
    }

    return {
      ...commonFields,
      isDaily: false,
      isCustom: false,
      isAdventure: true,
      totalHints,
      currentLevel,
      adventureComplete,
    };
  }

  if (isCustom) {
    return {
      ...commonFields,
      isDaily: false,
      isCustom: true,
      isAdventure: false,
    };
  }

  return {...commonFields, isDaily: false, isCustom: false, isAdventure: false};
}

function randomInit({
  numLetters,
  useSaved,
  seed,
}: {
  numLetters?: number;
  useSaved?: boolean;
  seed?: string;
}): GameStateRandom {
  const savedState = useSaved
    ? getFromStorage("crossjigState", guardGameStateRandom)
    : undefined;

  if (
    savedState &&
    // If a seed was given, it must match the saved seed in order to use saved state
    (seed == null || savedState.seed === seed) &&
    !savedState.gameIsSolved
  ) {
    return {...savedState, isResumedFromSave: true};
  }

  const resolvedSeed = seed ?? getRandomSeed();

  const minLetters = numLetters ?? savedState?.numLetters ?? 30;

  const gridSize = getGridSizeForLetters(minLetters);

  const puzzle = generatePuzzle({
    gridSize,
    minLetters,
    seed: resolvedSeed,
  });

  return applyBaseState({
    seed: resolvedSeed,
    puzzle,
    numLetters: minLetters,
  });
}

function dailyInit({useSaved}: {useSaved: boolean}): GameStateDaily {
  const [seed, isCustom] = getDailySeed();

  const savedState = useSaved
    ? getFromStorage("dailyCrossjigState", guardGameStateDaily)
    : undefined;

  if (savedState?.seed === seed) {
    return {...savedState, isResumedFromSave: true};
  }

  const minLetters = getNumLettersForDay();

  const gridSize = getGridSizeForLetters(minLetters);

  const puzzle = generatePuzzle({
    gridSize,
    minLetters,
    seed,
  });

  // If there are already stats, use those
  let stats: Stats;
  if (savedState?.stats) {
    stats = savedState.stats;
  } else {
    stats = {
      // last date won (to calculate streak)
      lastDateWon: undefined,
      // consecutive games won
      streak: 0,
      // max consecutive games won
      maxStreak: 0,
      // of streak, games won without hints
      numHintlessInStreak: 0,
      // number of hints used during streak
      numHintsInStreak: 0,
      days: {
        // day: [total number of games won, total number of games won without hints]
        0: {won: 0, noHints: 0}, // Sunday
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    };
  }

  return applyBaseState({
    seed,
    puzzle,
    numLetters: minLetters,
    stats,
    isCustom,
    isDaily: true,
  });
}

function customInit({
  seed,
  useSaved,
  numLetters,
}: {
  seed?: string;
  useSaved?: boolean;
  numLetters?: number;
}): GameStateCustom | GameStateRandom {
  let isCustom = true;

  const savedState = useSaved
    ? getFromStorage("crossjigState", guardGameStateCustom)
    : undefined;

  if (
    savedState &&
    // If a seed was given, it must match the saved seed in order to use saved state
    (seed == null || savedState.seed === seed) &&
    !savedState.gameIsSolved
  ) {
    return {...savedState, isResumedFromSave: true};
  }

  // Custom puzzles can exceed the min/max letters used for a randomly generated game. Constrain minLetters in this cases so that future randomly generated games don't use these extreme values.
  const minLetters = ((): number => {
    if (numLetters != null) {
      return Math.min(Math.max(numLetters, 20), 60);
    }

    if (savedState != null) {
      return Math.min(Math.max(savedState.numLetters, 20), 60);
    }

    return 30;
  })();

  const gridSize = getGridSizeForLetters(minLetters);

  if (seed === undefined) {
    return randomInit({numLetters: minLetters, useSaved: false});
  }

  // Attempt to generate the custom puzzle represented by the seed.
  // If any errors are raised, catch them and just generate a random puzzle instead
  let puzzle;
  try {
    puzzle = generatePuzzleFromRepresentativeString({
      representativeString: seed,
    });
  } catch (error) {
    console.error(
      `Error generating custom puzzle from seed ${seed}. Will proceed to generate random game instead. Caught error: ${String(error)}`,
    );

    puzzle = generatePuzzle({
      gridSize,
      minLetters,
      seed,
    });

    isCustom = false;
  }

  return applyBaseState({
    seed,
    puzzle,
    numLetters: minLetters,
    isCustom,
  });
}

function adventureInit({
  useSaved,
  seed,
}: {
  useSaved?: boolean;
  seed?: string;
}): GameStateAdventure {
  if (useSaved) {
    const savedState = getFromStorage(
      "crossjigAdventureState",
      guardGameStateAdventure,
    );

    // If we have valid saved state with the same seed (or any seed if not specified), use it
    if (savedState && (seed == null || savedState.seed === seed)) {
      return {...savedState, isResumedFromSave: true};
    }
  }

  const resolvedSeed = seed ?? getRandomSeed();

  const levelIndex = 0;
  const puzzle = generateAdventurePuzzle(levelIndex, resolvedSeed);

  return {
    ...applyBaseState({
      seed: resolvedSeed,
      puzzle,
      numLetters: accessIndexSafely(ADVENTURE_LEVELS, levelIndex),
      isAdventure: true,
      currentLevel: levelIndex,
      totalHints: 0,
      adventureComplete: false,
    }),
  };
}

export function gameInit({
  numLetters,
  useSaved,
  isDaily,
  isCustom,
  isAdventure,
  seed,
}: {
  isDaily: true;
  useSaved?: boolean | undefined;
  isAdventure?: never;
  isCustom?: never;
  numLetters?: never;
  seed?: never;
}): GameStateDaily;

export function gameInit({
  numLetters,
  useSaved,
  isDaily,
  isCustom,
  isAdventure,
  seed,
}: {
  isCustom: true;
  useSaved?: boolean | undefined;
  seed?: string | undefined;
  numLetters?: number | undefined;
  isAdventure?: never;
  isDaily?: never;
}): GameStateCustom;

export function gameInit({
  numLetters,
  useSaved,
  isDaily,
  isCustom,
  isAdventure,
  seed,
}: {
  isAdventure: true;
  useSaved?: boolean | undefined;
  seed?: string | undefined;
  isDaily?: never;
  isCustom?: never;
  numLetters?: never;
}): GameStateAdventure;

export function gameInit({
  numLetters,
  useSaved,
  isDaily,
  isCustom,
  isAdventure,
  seed,
}: {
  isDaily?: false | undefined;
  isCustom?: false | undefined;
  isAdventure?: false | undefined;
  numLetters?: number | undefined;
  useSaved?: boolean | undefined;
  seed?: string | undefined;
}): GameStateRandom;

export function gameInit({
  numLetters,
  useSaved = true,
  isDaily = false,
  isCustom = false,
  isAdventure = false,
  seed,
}:
  | {
      isDaily: true;
      useSaved?: boolean | undefined;
      isAdventure?: never;
      isCustom?: never;
      numLetters?: never;
      seed?: never;
    }
  | {
      isCustom: true;
      useSaved?: boolean | undefined;
      seed?: string | undefined;
      numLetters?: number | undefined;
      isAdventure?: never;
      isDaily?: never;
    }
  | {
      isAdventure: true;
      useSaved?: boolean | undefined;
      seed?: string | undefined;
      isDaily?: never;
      isCustom?: never;
      numLetters?: never;
    }
  | {
      isDaily?: false | undefined;
      isCustom?: false | undefined;
      isAdventure?: false | undefined;
      numLetters?: number | undefined;
      useSaved?: boolean | undefined;
      seed?: string | undefined;
    }): GameState {
  if (isDaily) {
    return dailyInit({useSaved});
  } else if (isCustom) {
    return customInit({
      ...(seed != null && {seed}),
      ...(useSaved && {useSaved}),
      ...(numLetters != null && {numLetters}),
    });
  } else if (isAdventure) {
    return adventureInit({
      ...(seed != null && {seed}),
      ...(useSaved && {useSaved}),
    });
  }
  return randomInit({
    ...(seed != null && {seed}),
    ...(useSaved && {useSaved}),
    ...(numLetters != null && {numLetters}),
  });
}
