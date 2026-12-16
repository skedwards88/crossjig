import {customCreationInit} from "./customCreationInit";
import {guardCustomCreationState} from "./customCreationStateValidation";

const freshCustomCreation = customCreationInit({useSaved: false});

describe("guardCustomCreationState", () => {
  test("fresh state is valid", () => {
    expect(guardCustomCreationState(freshCustomCreation)).toStrictEqual(
      freshCustomCreation,
    );
  });

  test("jsonified fresh state is valid", () => {
    const jsonified = JSON.parse(
      JSON.stringify(freshCustomCreation),
    ) as unknown;
    expect(guardCustomCreationState(jsonified)).toStrictEqual(jsonified);
  });

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  test.each([null, undefined, 1, "test", true, [], (): void => {}, {}])(
    "non-object or empty input is invalid: %p",
    (input) => {
      expect(guardCustomCreationState(input)).toStrictEqual(undefined);
    },
  );

  test.each(Object.keys(freshCustomCreation))(
    "missing non-optional key is invalid: %s",
    (key) => {
      const clone: Record<string, unknown> =
        structuredClone(freshCustomCreation);

      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
      delete clone[key];
      expect(guardCustomCreationState(clone)).toStrictEqual(undefined);
    },
  );

  test("extra key IS valid", () => {
    const withExtra = {...freshCustomCreation, extra: 1};
    expect(guardCustomCreationState(withExtra)).toStrictEqual(withExtra);
  });

  test.each<[string, unknown]>([
    ["representativeString", null],
    ["representativeString", undefined],
    ["representativeString", 1],
    ["representativeString", true],
    ["representativeString", false],
    ["invalidReason", null],
    ["invalidReason", undefined],
    ["invalidReason", 1],
    ["invalidReason", true],
    ["invalidReason", false],
    ["dragCount", -1],
    ["dragCount", "1"],
    ["dragCount", 1.5],
    ["dragCount", null],
    ["dragCount", undefined],
    ["gridSize", null],
    ["gridSize", undefined],
    ["gridSize", 11],
    ["gridSize", "12"],
    ["isCustomCreating", false],
    ["pieces", []],
    ["pieces", {}],
    ["pieces", [null]],
    ["pieces", [{}]],
    ["dragState", null],
    ["dragState", {}],
  ])("wrong type is invalid: %s - %j", (key, value) => {
    expect(
      guardCustomCreationState({...freshCustomCreation, [key]: value}),
    ).toStrictEqual(undefined);
  });

  test.each<[string, unknown]>([
    ["representativeString", "AB12C0"],
    ["invalidReason", "some reason"],
    ["dragCount", 10],
    ["dragState", undefined],
  ])("correct type is valid: %s - %j", (key, value) => {
    const state = {...freshCustomCreation, [key]: value};
    expect(guardCustomCreationState(state)).toStrictEqual(state);
  });
});
