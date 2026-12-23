import {customDailyPuzzles} from "./customDailyPuzzles";
import {getSeedFromDate} from "@skedwards88/shared-components/src/logic/getSeedFromDate";

export default function getDailySeed(): [string, boolean] {
  const seedFromDate = getSeedFromDate();

  // Check if there is a custom puzzle for today
  // Otherwise, use the date as the seed
  const customDaily = customDailyPuzzles[seedFromDate];

  if (customDaily != null) {
    return [customDaily, true];
  }

  return [seedFromDate, false];
}
