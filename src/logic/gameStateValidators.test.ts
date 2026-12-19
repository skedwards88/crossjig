import type {GameState} from "../Types";
import {gameInit} from "./gameInit";
import {
  guardGameStateAdventure,
  guardGameStateCustom,
  guardGameStateDaily,
  guardGameStateRandom,
} from "./gameStateValidators";

const freshRandomGame = gameInit({
  isCustom: false,
  isAdventure: false,
  isDaily: false,
  useSaved: false,
});

const freshDailyGame = gameInit({isDaily: true, useSaved: false});

const freshAdventureGame = gameInit({isAdventure: true, useSaved: false});

const freshCustomGame = gameInit({
  isCustom: true,
  useSaved: false,
  seed: "32ABCDE6F1G5HIJKLM4N1O1P5Q1R1S5T2U6VWXYZA4B2C9DEFGH5I5",
});

const freshGames = [
  freshRandomGame,
  freshDailyGame,
  freshCustomGame,
  freshAdventureGame,
];

describe.each<{
  name: string;
  guard: (input: unknown) => unknown;
  freshGame: GameState;
  extraInvalidTests: [string, unknown][];
}>([
  {
    name: "guardGameStateRandom",
    guard: guardGameStateRandom,
    freshGame: freshRandomGame,
    extraInvalidTests: [["isCustom", true]],
  },
  {
    name: "guardGameStateDaily",
    guard: guardGameStateDaily,
    freshGame: freshDailyGame,
    extraInvalidTests: [["stats", null]],
  },
  {
    name: "guardGameStateCustom",
    guard: guardGameStateCustom,
    freshGame: freshCustomGame,
    extraInvalidTests: [["isCustom", false]],
  },
  {
    name: "guardGameStateAdventure",
    guard: guardGameStateAdventure,
    freshGame: freshAdventureGame,
    extraInvalidTests: [
      ["currentLevel", -1],
      ["totalHints", 1.5],
      ["adventureComplete", "false"],
      ["isCustom", true],
    ],
  },
])("$name", ({guard, freshGame, extraInvalidTests}) => {
  test("fresh state is valid", () => {
    expect(guard(freshGame)).toStrictEqual(freshGame);
  });

  test("jsonified fresh state is valid", () => {
    const jsonified = JSON.parse(JSON.stringify(freshGame)) as unknown;
    expect(guard(jsonified)).toStrictEqual(jsonified);
  });

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  test.each([null, undefined, 1, "test", true, [], (): void => {}, {}])(
    "non-object or empty object is invalid: %p",
    (input) => {
      expect(guard(input)).toStrictEqual(undefined);
    },
  );

  test("other game types are invalid", () => {
    for (const other of freshGames.filter((game) => game !== freshGame)) {
      expect(guard(other)).toStrictEqual(undefined);
    }
  });

  test.each(
    Object.keys(freshGame).filter(
      (key) => !["dragState", "isCustomCreating"].includes(key),
    ),
  )("missing non-optional key is invalid: %s", (key) => {
    const clone: Record<string, unknown> = structuredClone(freshGame);

    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
    delete clone[key];
    expect(guard(clone)).toStrictEqual(undefined);
  });

  test("extra key IS valid", () => {
    const withExtra = {...freshGame, extra: 1};
    expect(guard(withExtra)).toStrictEqual(withExtra);
  });

  test.each<[string, unknown]>([
    ["seed", 1],
    ["seed", undefined],
    ["seed", null],
    ["seed", true],
    ["gameIsSolvedReason", 1],
    ["gameIsSolvedReason", undefined],
    ["gameIsSolvedReason", null],
    ["gameIsSolvedReason", true],
    ["pieces", []],
    ["pieces", {}],
    ["pieces", [null]],
    ["pieces", [{}]],
    ["dragState", null],
    ["dragState", {}],
    ["isCustomCreating", true],
    ["isDaily", !freshGame.isDaily],
    ["isAdventure", !freshGame.isAdventure],
    ...extraInvalidTests,
  ])("wrong type is invalid: %s - %j", (key, value) => {
    expect(guard({...freshGame, [key]: value})).toStrictEqual(undefined);
  });

  describe.each([
    "maxShiftLeft",
    "maxShiftRight",
    "maxShiftUp",
    "maxShiftDown",
    "numLetters",
    "dragCount",
    "gridSize",
    "hintTally",
  ])("key: %s", (numericKey) => {
    test.each(["1", -1, 1.5, null, undefined, Infinity, NaN])(
      "invalid number: %s",
      (value) => {
        expect(guard({...freshGame, [numericKey]: value})).toStrictEqual(
          undefined,
        );
      },
    );
  });

  describe.each(["allPiecesAreUsed", "isResumedFromSave", "gameIsSolved"])(
    "key: %s",
    (boolKey) => {
      test.each([0, 1, "true", "false", null, undefined])(
        "invalid number: %s",
        (value) => {
          expect(guard({...freshGame, [boolKey]: value})).toStrictEqual(
            undefined,
          );
        },
      );
    },
  );

  test.each<[string, unknown]>([
    ["seed", "another seed"],
    ["maxShiftLeft", 0],
    ["maxShiftRight", 3],
    ["dragCount", 10],
    ["hintTally", 2],
    ["allPiecesAreUsed", true],
    ["isResumedFromSave", true],
    ["gameIsSolved", true],
    ["gameIsSolvedReason", "solved"],
    ["dragState", undefined],
    ["isCustomCreating", false],
    ["isCustomCreating", undefined],
  ])("correct type is valid: %s - %j", (key, value) => {
    const gameState = {...freshGame, [key]: value};
    expect(guard(gameState)).toStrictEqual(gameState);
  });
});
