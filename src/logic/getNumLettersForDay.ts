const numLettersByDay: Record<number, number> = {
  0: 60, // Sunday
  1: 20,
  2: 25,
  3: 30,
  4: 35,
  5: 40,
  6: 50,
};

export function getNumLettersForDay(
  dayNumber: number = new Date().getDay(),
): number {
  const numLetters = numLettersByDay[dayNumber];

  // shouldn't get hit but required for ts
  if (numLetters === undefined) {
    throw new Error("invalid day");
  }

  return numLetters;
}
