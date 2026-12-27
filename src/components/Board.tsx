import Piece from "./Piece";
import DragShadow from "./DragShadow";
import {getLetterCountPerSquare} from "../logic/getLetterCountPerSquare";
import {getWordValidityGrids} from "../logic/getWordValidityGrids";
import type {
  DragDestination,
  DragDestinationBoard,
  DragState,
  PieceInDrag,
  PieceInGame,
  Position,
} from "../Types";
import type {GameReducerPayload} from "../logic/gameReducer";
import type {
  PieceInCustomDrag,
  PieceInCustom,
} from "../logic/customCreationInit";
import type {CustomCreationReducerPayload} from "../logic/customCreationReducer";
import type {DailyReducerPayload} from "../logic/dailyReducer";
import type {AdventureReducerPayload} from "../logic/adventure";
import {getStringsFromPieces} from "../logic/getStringsFromPieces";
import {getFirstRowLength} from "../logic/getFirstRowLength";

function isPieceInGame(
  piece: PieceInGame | PieceInCustom,
): piece is PieceInGame {
  return "solutionTop" in piece;
}

export default function Board({
  pieces,
  gridSize,
  dragPieceIDs,
  dragDestination,
  gameIsSolved,
  dispatchGameState,
  indicateValidity,
  customCreation = false,
}: {
  pieces: (PieceInGame | PieceInCustom)[];
  gridSize: number;
  dragPieceIDs?: number[];
  dragDestination?: DragDestination;
  gameIsSolved: boolean;
  dispatchGameState:
    | React.Dispatch<GameReducerPayload>
    | React.Dispatch<AdventureReducerPayload>
    | React.Dispatch<DailyReducerPayload>
    | React.Dispatch<CustomCreationReducerPayload>;
  indicateValidity: boolean;
  customCreation?: boolean;
}): React.JSX.Element {
  const boardPieces = pieces.filter((piece) => piece.boardTop != null);

  const overlapGrid = customCreation
    ? undefined
    : getLetterCountPerSquare(gridSize, gridSize, boardPieces);

  const [horizontalValidityGrid, verticalValidityGrid] = (():
    [boolean[][], boolean[][]] | [undefined, undefined] => {
    if (!indicateValidity) {
      return [undefined, undefined];
    }

    const originalWords =
      !customCreation && pieces.every(isPieceInGame) // extra narrowing required for TS
        ? getStringsFromPieces({
            pieces,
            gridSize,
            solution: true,
          })
        : [];

    return getWordValidityGrids({
      pieces,
      gridSize,
      originalWords,
    });
  })();

  const pieceElements = boardPieces.map((piece) => (
    <Piece
      key={piece.id}
      piece={piece}
      where="board"
      overlapGrid={overlapGrid}
      gameIsSolved={gameIsSolved}
      dispatchGameState={dispatchGameState}
      horizontalValidityGrid={horizontalValidityGrid}
      verticalValidityGrid={verticalValidityGrid}
    />
  ));

  // Any pieces that are currently being dragged over the board will render on the board as a single drag shadow
  let dragShadow;
  if (dragDestination?.where === "board" && dragPieceIDs) {
    const draggedPieces = pieces.filter(
      (piece): piece is PieceInDrag | PieceInCustomDrag =>
        dragPieceIDs.includes(piece.id),
    );
    const grid = getLetterCountPerSquare(gridSize, gridSize, draggedPieces);
    dragShadow = (
      <DragShadow
        grid={grid}
        top={dragDestination.top}
        left={dragDestination.left}
      />
    );
  }

  return (
    <div
      id="board"
      onPointerDown={(event) => {
        event.preventDefault();
        dispatchGameState({
          action: "shiftStart",
          pointerID: event.pointerId,
          pointerStartPosition: {x: event.clientX, y: event.clientY},
        });
      }}
    >
      {pieceElements}
      {dragShadow}
    </div>
  );
}

export function dragDestinationOnBoard({
  dragState,
  pointer,
  gridSize,
  pieces,
}: {
  dragState: DragState;
  pointer: Position;
  gridSize: number;
  pieces: (PieceInGame | PieceInCustom)[];
}): DragDestinationBoard | undefined {
  const boardElement = document.getElementById("board");

  if (boardElement === null) {
    throw new Error("missing board element");
  }

  const boardRect = boardElement.getBoundingClientRect();

  if (
    dragState.destination.where === "board" ||
    (boardRect.left <= pointer.x &&
      pointer.x <= boardRect.right &&
      boardRect.top <= pointer.y &&
      pointer.y <= boardRect.bottom)
  ) {
    const draggedPieceIDs = dragState.pieceIDs;
    const draggedPieces = pieces.filter(
      (piece): piece is PieceInDrag | PieceInCustomDrag =>
        draggedPieceIDs.includes(piece.id),
    );

    const groupHeight = Math.max(
      ...draggedPieces.map(
        (piece) => piece.dragGroupTop + piece.letters.length,
      ),
    );

    const groupWidth = Math.max(
      ...draggedPieces.map(
        (piece) => piece.dragGroupLeft + getFirstRowLength(piece.letters),
      ),
    );
    const maxTop = gridSize - groupHeight;
    const maxLeft = gridSize - groupWidth;

    // Subtract 1 before dividing because the board is n squares wide, but has n+1 1px borders.
    // (It's admittedly silly to care about this, since the impact is only 1/n of a pixel!)
    const squareWidth = (boardRect.width - 1) / gridSize;
    const squareHeight = (boardRect.height - 1) / gridSize;
    const pointerOffset = dragState.pointerOffset;
    const unclampedLeft = Math.round(
      (pointer.x - pointerOffset.x - boardRect.left) / squareWidth,
    );
    const unclampedTop = Math.round(
      (pointer.y - pointerOffset.y - boardRect.top) / squareHeight,
    );
    const left = Math.max(0, Math.min(maxLeft, unclampedLeft));
    const top = Math.max(0, Math.min(maxTop, unclampedTop));

    return {where: "board", top, left};
  }

  return undefined;
}
