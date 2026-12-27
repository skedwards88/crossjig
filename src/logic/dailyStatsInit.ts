import {getFromStorage} from "@skedwards88/shared-components/src/logic/safeStorage";
import type {Stats} from "../Types";
import {guardStats} from "./statsValidators";

export function dailyStatsInit(): Stats {
  let savedStats = getFromStorage("crossjigDailyStats", guardStats);

  // ... start migration code (can be deleted after Jan 30 2027)...
  // if no saved stats, look in the game state which is where they used to live
  if (!savedStats) {
    const gameState = getFromStorage("dailyCrossjigState", (input) => input);

    if (
      typeof gameState === "object" &&
      gameState !== null &&
      "stats" in gameState
    ) {
      savedStats = guardStats(gameState.stats);
    }
  }
  // ... end migration code ...

  if (savedStats) {
    return savedStats;
  }

  return {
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
