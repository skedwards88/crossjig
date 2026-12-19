import {isPieceInGame, isPieceInCustom} from "./pieceValidators";

const locations = {
  pool: {poolIndex: 0},
  board: {boardTop: 5, boardLeft: 3},
  drag: {dragGroupTop: 1, dragGroupLeft: 0},
};

const allLocationKeys = Object.values(locations).flatMap((location) =>
  Object.keys(location),
);

const invalidNumbers = ["1", -1, 1.5, null, undefined, Infinity, NaN];

describe("isPieceInGame", () => {
  const nonCustomBase = {
    letters: [
      ["S", ""],
      ["T", "Y"],
      ["O", ""],
    ],
    id: 5,
    solutionTop: 4,
    solutionLeft: 6,
  };

  const invalidNonCustomLetters = [
    null,
    "TOF",
    [],
    [[]],
    ["T", "O", "F"], // not nested
    [["T", 1]],
    [["T", null]],
    [["A"], []],
    [["A", "B"], ["C"]], // jagged
    [["A"], ["B", "C"]], // jagged
    [["A"], ["B"], ["C"], ["D"]], // 4 rows
    [["A", "B", "C", "D"]], // 4 columns
    [["AB"]],
    [["QU"]],
    [["Qu"]],
    [["1"]],
    [[""]],
  ];

  const validNonCustomLetters = [
    [["A"]],
    [
      ["A", "B"],
      ["C", "D"],
    ],
    [
      ["S", ""],
      ["T", "Y"],
      ["O", ""],
    ],
    [
      ["R", "O", "O"],
      ["E", "", ""],
      ["G", "", ""],
    ],
  ];
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  test.each([null, undefined, 1, "test", true, [], (): void => {}])(
    "non-object input is invalid: %p",
    (input) => {
      expect(isPieceInGame(input)).toBe(false);
    },
  );

  test("empty object is invalid", () => {
    expect(isPieceInGame({})).toBe(false);
  });

  describe.each(Object.entries(locations))("%s piece", (_, location) => {
    const piece = {...nonCustomBase, ...location};
    const numericKeys = [
      "id",
      "solutionTop",
      "solutionLeft",
      ...Object.keys(location),
    ];
    const foreignKeys = allLocationKeys.filter((key) => !(key in location));

    test("valid piece", () => {
      expect(isPieceInGame(piece)).toBe(true);
    });

    test("jsonified valid piece", () => {
      const jsonified = JSON.parse(JSON.stringify(piece)) as unknown;
      expect(isPieceInGame(jsonified)).toBe(true);
    });

    test("extra key is valid", () => {
      expect(isPieceInGame({...piece, extra: 1})).toBe(true);
    });

    test.each(Object.keys(piece))("missing key is invalid: %s", (key) => {
      const clone: Record<string, unknown> = structuredClone(piece);
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete clone[key];
      expect(isPieceInGame(clone)).toBe(false);
    });

    test.each(foreignKeys)("foreign location key is invalid: %s", (key) => {
      expect(isPieceInGame({...piece, [key]: 0})).toBe(false);
    });

    describe.each(numericKeys)("%s", (key) => {
      test("zero is valid", () => {
        expect(isPieceInGame({...piece, [key]: 0})).toBe(true);
      });

      test.each(invalidNumbers.map((value) => [value]))(
        "%p is invalid",
        (value) => {
          expect(isPieceInGame({...piece, [key]: value})).toBe(false);
        },
      );
    });

    // Each value is wrapped in an array so test.each doesn't spread it
    test.each(invalidNonCustomLetters.map((letters) => [letters]))(
      "invalid letters: %j",
      (letters) => {
        expect(isPieceInGame({...piece, letters})).toBe(false);
      },
    );

    test.each(validNonCustomLetters.map((letters) => [letters]))(
      "valid letters: %j",
      (letters) => {
        expect(isPieceInGame({...piece, letters})).toBe(true);
      },
    );
  });
});

describe("isPieceInCustom", () => {
  const customBase = {
    letters: [["S"]],
    id: 5,
  };

  const invalidCustomLetters = [
    null,
    "TOF",
    [],
    [[]],
    ["T", "O", "F"], // not nested
    [["T", 1]],
    [["T", null]],
    [["A"], []],
    [["A", "B"], ["C"]], // jagged
    [["A"], ["B", "C"]], // jagged
    [["A"], ["B"], ["C"], ["D"]], // 4 rows
    [["A", "B", "C", "D"]], // 4 columns
    [["AB"]],
    [["QU"]],
    [["Qu"]],
    [["1"]],
    // valid for the game but not for custom:
    [
      ["A", "B"],
      ["C", "D"],
    ],
    [
      ["S", ""],
      ["T", "Y"],
      ["O", ""],
    ],
    [
      ["R", "O", "O"],
      ["E", "", ""],
      ["G", "", ""],
    ],
  ];

  const validCustomLetters = [[["A"]], [[""]]];

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  test.each([null, undefined, 1, "test", true, [], (): void => {}])(
    "non-object input is invalid: %p",
    (input) => {
      expect(isPieceInCustom(input)).toBe(false);
    },
  );

  test("empty object is invalid", () => {
    expect(isPieceInCustom({})).toBe(false);
  });

  describe.each(Object.entries(locations))("%s piece", (_, location) => {
    const piece = {...customBase, ...location};
    const numericKeys = ["id", ...Object.keys(location)];
    const foreignKeys = allLocationKeys.filter((key) => !(key in location));

    test("valid piece", () => {
      expect(isPieceInCustom(piece)).toBe(true);
    });

    test("jsonified valid piece", () => {
      const jsonified = JSON.parse(JSON.stringify(piece)) as unknown;
      expect(isPieceInCustom(jsonified)).toBe(true);
    });

    test("extra key is valid", () => {
      expect(isPieceInCustom({...piece, extra: 1})).toBe(true);
    });

    test.each(Object.keys(piece))("missing key is invalid: %s", (key) => {
      const clone: Record<string, unknown> = structuredClone(piece);
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete clone[key];
      expect(isPieceInCustom(clone)).toBe(false);
    });

    test.each(foreignKeys)("foreign location key is invalid: %s", (key) => {
      expect(isPieceInCustom({...piece, [key]: 0})).toBe(false);
    });

    describe.each(numericKeys)("%s", (key) => {
      test("zero is valid", () => {
        expect(isPieceInCustom({...piece, [key]: 0})).toBe(true);
      });

      test.each(invalidNumbers.map((value) => [value]))(
        "%p is invalid",
        (value) => {
          expect(isPieceInCustom({...piece, [key]: value})).toBe(false);
        },
      );
    });

    // Each value is wrapped in an array so test.each doesn't spread it
    test.each(invalidCustomLetters.map((letters) => [letters]))(
      "invalid letters: %j",
      (letters) => {
        expect(isPieceInCustom({...piece, letters})).toBe(false);
      },
    );

    test.each(validCustomLetters.map((letters) => [letters]))(
      "valid letters: %j",
      (letters) => {
        expect(isPieceInCustom({...piece, letters})).toBe(true);
      },
    );
  });
});
