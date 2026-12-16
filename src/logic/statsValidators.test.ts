import type {Stats} from "../Types";
import {isStats} from "./statsValidators";

describe("isStats", () => {
  const validBlankStats = {
    lastDateWon: undefined,
    streak: 0,
    maxStreak: 0,
    numHintlessInStreak: 0,
    numHintsInStreak: 0,
    days: {
      0: {won: 0, noHints: 0},
      1: {won: 0, noHints: 0},
      2: {won: 0, noHints: 0},
      3: {won: 0, noHints: 0},
      4: {won: 0, noHints: 0},
      5: {won: 0, noHints: 0},
      6: {won: 0, noHints: 0},
    },
  };

  const validStats = {
    lastDateWon: new Date().toISOString(),
    streak: 2,
    maxStreak: 5,
    numHintlessInStreak: 1,
    numHintsInStreak: 5,
    days: {
      0: {won: 1, noHints: 0},
      1: {won: 0, noHints: 0},
      2: {won: 4, noHints: 2},
      3: {won: 0, noHints: 0},
      4: {won: 0, noHints: 0},
      5: {won: 0, noHints: 0},
      6: {won: 0, noHints: 0},
    },
  };

  test("new blank stats is valid", () => {
    expect(isStats(validBlankStats)).toBe(true);
  });

  test("jsonified new blank stats is valid", () => {
    expect(isStats(JSON.parse(JSON.stringify(validBlankStats)))).toBe(true);
  });

  test("stats is valid", () => {
    expect(isStats(validStats)).toBe(true);
  });

  test("jsonified stats is valid", () => {
    expect(isStats(JSON.parse(JSON.stringify(validStats)))).toBe(true);
  });

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  test.each([null, undefined, 1, "test", true, [], (): void => {}])(
    "non-object input is invalid: %p",
    (input) => {
      expect(isStats(input)).toBe(false);
    },
  );

  test.each(
    // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion
    Object.keys(validStats).filter(
      (key) => key !== "lastDateWon",
    ) as (keyof Stats)[],
  )("missing non-optional key is invalid: %s", (key) => {
    const clone = structuredClone(validStats);

    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
    delete clone[key];
    expect(isStats(clone)).toBe(false);
  });

  test("extra key IS valid", () => {
    expect(isStats({...validStats, extra: 1})).toBe(true);
  });

  test("empty object is invalid", () => {
    expect(isStats({})).toBe(false);
  });

  test.each<[keyof Stats, unknown]>([
    ["streak", "3"],
    ["streak", -3],
    ["streak", 3.4],
    ["streak", NaN],
    ["streak", Infinity],
    ["streak", null],
    ["streak", undefined],
    ["maxStreak", "3"],
    ["maxStreak", -3],
    ["maxStreak", 3.4],
    ["maxStreak", NaN],
    ["maxStreak", Infinity],
    ["maxStreak", null],
    ["maxStreak", undefined],
    ["numHintlessInStreak", "3"],
    ["numHintlessInStreak", -3],
    ["numHintlessInStreak", 3.4],
    ["numHintlessInStreak", NaN],
    ["numHintlessInStreak", Infinity],
    ["numHintlessInStreak", null],
    ["numHintlessInStreak", undefined],
    ["numHintsInStreak", "3"],
    ["numHintsInStreak", -3],
    ["numHintsInStreak", 3.4],
    ["numHintsInStreak", NaN],
    ["numHintsInStreak", Infinity],
    ["numHintsInStreak", null],
    ["numHintsInStreak", undefined],
    ["lastDateWon", null],
    ["lastDateWon", 1988],
    ["lastDateWon", "1988"],
    ["lastDateWon", ""],
    ["lastDateWon", Date.now()],
    ["lastDateWon", new Date()],
    ["lastDateWon", "today"],
    ["days", null],
    ["days", undefined],
    ["days", true],
    ["days", {}],
    [
      "days",
      {
        0: {won: 0, noHints: 0},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: 0, noHints: 0},
        1: {won: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],

    [
      "days",
      {
        0: {won: 0, noHints: "3"},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: 0, noHints: -3},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: 0, noHints: 3.4},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: 0, noHints: NaN},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: 0, noHints: Infinity},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: 0, noHints: null},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: 0, noHints: undefined},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],

    [
      "days",
      {
        0: {won: "3", noHints: 0},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: -3, noHints: 0},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: 3.4, noHints: 0},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: NaN, noHints: 0},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: Infinity, noHints: 0},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: null, noHints: 0},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
    [
      "days",
      {
        0: {won: undefined, noHints: 0},
        1: {won: 0, noHints: 0},
        2: {won: 0, noHints: 0},
        3: {won: 0, noHints: 0},
        4: {won: 0, noHints: 0},
        5: {won: 0, noHints: 0},
        6: {won: 0, noHints: 0},
      },
    ],
  ])("wrong type is invalid: %s - %j", (key, value) => {
    expect(isStats({...validStats, [key]: value})).toBe(false);
  });

  test("lastDateWon can be undefined", () => {
    expect(isStats({...validStats, lastDateWon: undefined})).toBe(true);
  });
});
