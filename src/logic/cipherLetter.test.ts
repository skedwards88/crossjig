import {cipherLetter} from "./cipherLetter";

describe("cipherLetter", () => {
  test("correctly shifts a middle letter with a positive shift", () => {
    expect(cipherLetter("M", 5)).toBe("R");
  });

  test("correctly shifts a middle letter with a negative shift", () => {
    expect(cipherLetter("M", -5)).toBe("H");
  });

  test("returns the same letter when shifted by 26", () => {
    expect(cipherLetter("M", 26)).toBe("M");
  });

  test("correctly shifts for shifts > 26", () => {
    expect(cipherLetter("M", 31)).toBe("R");
  });

  test("correctly shifts for shifts < -26", () => {
    expect(cipherLetter("M", -31)).toBe("H");
  });

  test("ciphering a letter and then deciphering it with the negative shift returns the original letter", () => {
    const letter = "M";
    const shift = 5;
    const cipheredLetter = cipherLetter(letter, shift);
    const decipheredLetter = cipherLetter(cipheredLetter, -shift);
    expect(decipheredLetter).toBe(letter);
  });

  test("wraps from 'Z' to 'A' with a positive shift", () => {
    expect(cipherLetter("Z", 1)).toBe("A");
  });

  test("wraps from 'A' to 'Z' with a negative shift", () => {
    expect(cipherLetter("A", -1)).toBe("Z");
  });

  test("errors for non-integer shifts", () => {
    expect(() => cipherLetter("A", 1.5)).toThrow(
      "Input shift must be an integer",
    );
  });

  test("errors for non-number shifts", () => {
    // @ts-expect-error intentionally testing invalid input
    expect(() => cipherLetter("A", "4")).toThrow(
      "Input shift must be an integer",
    );
  });
});
