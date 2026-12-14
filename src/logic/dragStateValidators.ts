import type {Validators} from "@skedwards88/shared-components/src/logic/validators";
import {
  isArrayOf,
  isBoolean,
  isNonNegativeInteger,
  isNonNegativeNumber,
  validateObject,
} from "@skedwards88/shared-components/src/logic/validators";
import type {
  DragDestinationBoard,
  DragDestinationPool,
  DragOrigin,
  DragState,
  Position,
} from "../Types";

const positionValidators: Validators<Position> = {
  x: isNonNegativeNumber,
  y: isNonNegativeNumber,
};

function isPosition(input: unknown): input is Position {
  return validateObject(input, positionValidators);
}

const dragOriginPoolValidators: Validators<DragOrigin> = {
  where: (input) => input === "pool",
  index: isNonNegativeInteger,
};

const dragOriginBoardValidators: Validators<DragOrigin> = {
  where: (input) => input === "board",
};

function isDragOrigin(input: unknown): input is DragOrigin {
  return (
    validateObject(input, dragOriginPoolValidators) ||
    validateObject(input, dragOriginBoardValidators)
  );
}

const dragDestinationPoolValidators: Validators<DragDestinationPool> = {
  where: (input) => input === "pool",
  index: isNonNegativeInteger,
};

function isDragDestinationPool(input: unknown): input is DragDestinationPool {
  return validateObject(input, dragDestinationPoolValidators);
}

const dragDestinationBoardValidators: Validators<DragDestinationBoard> = {
  where: (input) => input === "board",
  top: isNonNegativeInteger,
  left: isNonNegativeInteger,
};

function isDragDestinationBoard(input: unknown): input is DragDestinationBoard {
  return validateObject(input, dragDestinationBoardValidators);
}

const dragStateValidators: Validators<DragState> = {
  boardIsShifting: isBoolean,
  dragHasMoved: isBoolean,
  pointerID: isNonNegativeInteger,
  pieceIDs: (input) => isArrayOf(input, isNonNegativeInteger, false),
  pointerStartPosition: isPosition,
  pointer: isPosition,
  pointerOffset: isPosition,
  origin: isDragOrigin,
  destination: (input) =>
    isDragDestinationBoard(input) || isDragDestinationPool(input),
};

export function isDragState(input: unknown): input is DragState {
  return validateObject(input, dragStateValidators);
}
