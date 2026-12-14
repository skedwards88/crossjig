import type {DragState} from "../Types";
import {isDragState} from "./dragStateValidators";

describe("isDragState", () => {
  const exampleValidDrag = {
    pieceIDs: [7],
    boardIsShifting: false,
    dragHasMoved: true,
    pointerID: 2,
    pointerStartPosition: {
      x: 303.875,
      y: 470.234375,
    },
    pointer: {
      x: 302.1875,
      y: 410.25,
    },
    pointerOffset: {
      x: 38.34375,
      y: 47.734375,
    },
    origin: {
      where: "pool",
      index: 3,
    },
    destination: {
      where: "board",
      top: 11,
      left: 10,
    },
  };

  test("demo state is valid", () => {
    expect(isDragState(exampleValidDrag)).toBe(true);
  });

  test("jsonified demo state is valid", () => {
    expect(isDragState(JSON.parse(JSON.stringify(exampleValidDrag)))).toBe(
      true,
    );
  });

   
  test.each([null, undefined, 1, "test", true, [], (): void => {}])(
    "non-object input is invalid: %p",
    (input) => {
      expect(isDragState(input)).toBe(false);
    },
  );

   
  test.each(Object.keys(exampleValidDrag) as (keyof DragState)[])(
    "missing key is invalid: %s",
    (key) => {
      const clone = structuredClone(exampleValidDrag);
       
      delete clone[key];
      expect(isDragState(clone)).toBe(false);
    },
  );

  test("extra key IS valid", () => {
    expect(isDragState({...exampleValidDrag, extra: 1})).toBe(true);
  });

  test("empty object is invalid", () => {
    expect(isDragState({})).toBe(false);
  });

  test.each<[keyof DragState, unknown]>([
    ["pieceIDs", []],
    ["pieceIDs", ["3"]],
    ["pieceIDs", [-3]],
    ["pieceIDs", [3.4]],
    ["pieceIDs", [1, "3"]],
    ["pieceIDs", [1, -3]],
    ["pieceIDs", [1, 3.4]],
    ["pieceIDs", [NaN]],
    ["pieceIDs", [Infinity]],
    ["pieceIDs", [null]],
    ["pieceIDs", [undefined]],
    ["pieceIDs", [1, NaN]],
    ["pieceIDs", [1, Infinity]],
    ["pieceIDs", [1, null]],
    ["pieceIDs", [1, undefined]],
    ["pieceIDs", NaN],
    ["pieceIDs", Infinity],
    ["pieceIDs", null],
    ["pieceIDs", undefined],
    ["boardIsShifting", "true"],
    ["boardIsShifting", null],
    ["boardIsShifting", undefined],
    ["boardIsShifting", [true]],
    ["dragHasMoved", "true"],
    ["dragHasMoved", null],
    ["dragHasMoved", undefined],
    ["dragHasMoved", [true]],
    ["pointerID", "3"],
    ["pointerID", -3],
    ["pointerID", 3.4],
    ["pointerID", NaN],
    ["pointerID", Infinity],
    ["pointerID", null],
    ["pointerID", undefined],
    ["pointerStartPosition", undefined],
    ["pointerStartPosition", null],
    ["pointerStartPosition", {}],
    ["pointerStartPosition", {x: 303.875}],
    ["pointerStartPosition", {x: -303.875, y: 470.234375}],
    ["pointerStartPosition", {x: 303.875, y: -470.234375}],
    ["pointer", undefined],
    ["pointer", null],
    ["pointer", {}],
    ["pointer", {x: 303.875}],
    ["pointer", {x: -303.875, y: 470.234375}],
    ["pointer", {x: 303.875, y: -470.234375}],
    ["pointerOffset", undefined],
    ["pointerOffset", null],
    ["pointerOffset", {}],
    ["pointerOffset", {x: 303.875}],
    ["pointerOffset", {x: -303.875, y: 470.234375}],
    ["pointerOffset", {x: 303.875, y: -470.234375}],
    ["origin", undefined],
    ["origin", null],
    ["origin", {}],
    ["origin", {where: "space"}],
    ["origin", {where: "space", index: 3}],
    ["origin", {where: "pool", index: "3"}],
    ["origin", {where: "pool", index: -3}],
    ["origin", {where: "pool", index: 3.4}],
    ["destination", {where: "space", index: 3}],
    ["destination", {where: "pool", index: "3"}],
    ["destination", {where: "pool", index: -3}],
    ["destination", {where: "pool", index: 3.4}],
    ["destination", {where: "pool", top: 3, left: 4}],
    ["destination", {where: "board", top: "3", left: 4}],
    ["destination", {where: "board", top: 3, left: "4"}],
    ["destination", {where: "board", top: -3, left: 4}],
    ["destination", {where: "board", top: 3, left: -4}],
    ["destination", {where: "board", top: 3.4, left: 4}],
    ["destination", {where: "board", top: 3, left: 4.4}],
    ["destination", {where: "space", top: 3, left: 4}],
  ])("wrong type is invalid: %s - %j", (key, value) => {
    expect(isDragState({...exampleValidDrag, [key]: value})).toBe(false);
  });

  test.each<[keyof DragState, unknown]>([
    ["pieceIDs", [1]],
    ["pieceIDs", [3, 4, 2]],
    ["boardIsShifting", true],
    ["boardIsShifting", false],
    ["dragHasMoved", true],
    ["dragHasMoved", false],
    ["pointerID", 3],
    ["pointerID", 0],
    ["pointerStartPosition", {x: 34, y: 42}],
    ["pointerStartPosition", {x: 303.875, y: 470.234375}],
    ["pointer", {x: 303.875, y: 470.234375}],
    ["pointer", {x: 34, y: 42}],
    ["pointerOffset", {x: 303.875, y: 470.234375}],
    ["pointerOffset", {x: 34, y: 42}],
    ["origin", {where: "pool", index: 3}],
    ["origin", {where: "board"}],
    ["destination", {where: "pool", index: 3}],
    ["destination", {where: "board", top: 3, left: 4}],
  ])("correct type is valid: %s - %j", (key, value) => {
    expect(isDragState({...exampleValidDrag, [key]: value})).toBe(true);
  });
});
