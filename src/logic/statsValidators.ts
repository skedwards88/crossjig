import {
  isIsoDateString,
  isNonNegativeInteger,
  optional,
  validateObject,
  type Validators,
} from "@skedwards88/shared-components/src/logic/validators";
import type {DayStats, Stats} from "../Types";

const dayStatsValidators: Validators<DayStats> = {
  won: isNonNegativeInteger,
  noHints: isNonNegativeInteger,
};

function isDayStats(input: unknown): input is DayStats {
  return validateObject(input, dayStatsValidators);
}

const daysValidators: Validators<Stats["days"]> = {
  0: isDayStats,
  1: isDayStats,
  2: isDayStats,
  3: isDayStats,
  4: isDayStats,
  5: isDayStats,
  6: isDayStats,
};

function isDays(input: unknown): input is Stats["days"] {
  return validateObject(input, daysValidators);
}

const statsValidators: Validators<Stats> = {
  streak: isNonNegativeInteger,
  maxStreak: isNonNegativeInteger,
  numHintlessInStreak: isNonNegativeInteger,
  numHintsInStreak: isNonNegativeInteger,
  days: isDays,
  lastDateWon: (input) => optional(input, isIsoDateString),
};

export function isStats(input: unknown): input is Stats {
  return validateObject(input, statsValidators);
}

export function guardStats(input: unknown): Stats | undefined {
  return isStats(input) ? input : undefined;
}
