import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isArrayOf,
  isNonNegativeInteger,
  isString,
  optional,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import type {CustomCreationState} from "./customCreationInit";
import {isDragState} from "./dragStateValidators";
import {isPieceInCustom} from "./pieceValidators";

const customCreationValidators: Validators<CustomCreationState> = {
  representativeString: isString,
  invalidReason: isString,
  dragCount: isNonNegativeInteger,
  gridSize: (input) => input === 12,
  isCustomCreating: (input) => input === true,
  pieces: (input) => isArrayOf(input, isPieceInCustom, false),
  dragState: (input) => optional(input, isDragState),
};

export function guardCustomCreationState(
  customCreationState: unknown,
): CustomCreationState | undefined {
  return validateObject(customCreationState, customCreationValidators)
    ? customCreationState
    : undefined;
}
