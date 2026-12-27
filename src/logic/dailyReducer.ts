import {isDayNumber, type GameStateDaily, type Stats} from "../Types";
import {gameInit} from "./gameInit";
import {
  isYesterday,
  isToday,
} from "@skedwards88/shared-components/src/logic/isNDaysAgo";
import {gameReducer, type GameReducerPayload} from "./gameReducer";

function getNewDailyStats(
  updatedGameState: GameStateDaily,
  oldStats: Stats,
): Stats {
  const today = new Date();
  const lastDateWon = oldStats.lastDateWon;
  const wonYesterday = lastDateWon != null && isYesterday(lastDateWon);

  // exit early if we already recorded stats for today
  const wonToday = lastDateWon != null && isToday(lastDateWon);
  if (wonToday) {
    return oldStats;
  }

  // If won yesterday, add 1 to the streak
  // Otherwise, reset the streak to 1
  const newStreak = wonYesterday ? oldStats.streak + 1 : 1;

  const newMaxStreak = Math.max(newStreak, oldStats.maxStreak);

  // If didn't use any hints today, increment number of wins in the streak without hints
  const hintsUsedToday = updatedGameState.hintTally;
  const prevNumHintlessInStreak = wonYesterday
    ? oldStats.numHintlessInStreak
    : 0;
  const newNumHintlessInStreak = hintsUsedToday
    ? prevNumHintlessInStreak
    : prevNumHintlessInStreak + 1;

  // Tally the number of hints used in the streak
  const prevNumHintsInStreak = wonYesterday ? oldStats.numHintsInStreak : 0;
  const newNumHintsInStreak = prevNumHintsInStreak + hintsUsedToday;

  // Update the number of games won for this weekday
  const dayNumber = today.getDay();

  // shouldn't get hit but required for ts
  if (!isDayNumber(dayNumber)) {
    throw new Error("not day number");
  }

  const numWeekdayWon = oldStats.days[dayNumber].won + 1;

  const numWeekdayWonWithoutHints = hintsUsedToday
    ? oldStats.days[dayNumber].noHints
    : oldStats.days[dayNumber].noHints + 1;

  const newDays = {
    ...oldStats.days,
    [dayNumber]: {won: numWeekdayWon, noHints: numWeekdayWonWithoutHints},
  };

  return {
    ...oldStats,
    lastDateWon: today.toISOString(),
    streak: newStreak,
    maxStreak: newMaxStreak,
    numHintlessInStreak: newNumHintlessInStreak,
    numHintsInStreak: newNumHintsInStreak,
    days: newDays,
  };
}

export type DailyReducerPayload =
  | GameReducerPayload
  | {
      action: "newGame";
    }
  | {action: "clearStreakIfNeeded"};

type DailyPlusStats = {
  dailyGameState: GameStateDaily;
  dailyStats: Stats;
};

export function dailyReducer(
  currentComboState: DailyPlusStats,
  payload: DailyReducerPayload,
): DailyPlusStats {
  if (payload.action === "newGame") {
    return {
      dailyGameState: gameInit({
        useSaved: false,
        isDaily: true,
      }),
      dailyStats: currentComboState.dailyStats,
    };
  } else if (payload.action === "clearStreakIfNeeded") {
    const lastDateWon = currentComboState.dailyStats.lastDateWon;
    const wonYesterday = lastDateWon != null && isYesterday(lastDateWon);
    const wonToday = lastDateWon != null && isToday(lastDateWon);

    if (wonYesterday || wonToday) {
      // if won in the past day, don't need to clear the streak
      return currentComboState;
    }

    // otherwise clear the streak but leave other stats intact
    const newStats = {
      ...currentComboState.dailyStats,
      streak: 0,
      numHintlessInStreak: 0,
      numHintsInStreak: 0,
    };

    return {
      dailyGameState: currentComboState.dailyGameState,
      dailyStats: newStats,
    };
  }

  // use the core reducer for other game state updates, then update the stats as needed
  const updatedGameState = gameReducer(
    currentComboState.dailyGameState,
    payload,
  );

  if (
    updatedGameState.gameIsSolved &&
    !currentComboState.dailyGameState.gameIsSolved
  ) {
    const newStats = getNewDailyStats(
      updatedGameState,
      currentComboState.dailyStats,
    );

    return {
      dailyGameState: updatedGameState,
      dailyStats: newStats,
    };
  }

  return {
    dailyGameState: updatedGameState,
    dailyStats: currentComboState.dailyStats,
  };
}
