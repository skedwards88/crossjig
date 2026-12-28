import {type Letter, letters} from "@skedwards88/word_logic";

export function cipherLetter(letter: Letter, shift: number): Letter {
  // Error if the shift is not an integer
  if (!Number.isInteger(shift)) {
    throw new Error("Input shift must be an integer");
  }

  // Shift by the shift amount, wrapping around if necessary.
  // number between 0 and 25 (corresponding to alphabet position)
  const letterIndex = letters.indexOf(letter);
  const shiftedIndex = (((letterIndex + shift) % 26) + 26) % 26;

  const cipheredLetter = letters[shiftedIndex];

  // shouldn't get hit due to the math above, but required for ts
  if (cipheredLetter === undefined) {
    throw new Error("invalid cipher");
  }

  return cipheredLetter;
}
