import type {AdventureReducerPayload} from "../logic/adventure";
import type {PieceInCustom} from "../logic/customCreationInit";
import type {CustomCreationReducerPayload} from "../logic/customCreationReducer";
import type {DailyReducerPayload} from "../logic/dailyReducer";
import type {GameReducerPayload} from "../logic/gameReducer";
import {
  getFirstRowLength,
  type Letter as LetterType,
} from "@skedwards88/word_logic";
import type {PieceInGame, CSSPropertiesWithVars} from "../Types";

function Letter({
  pieceID,
  letter,
  pieceRowIndex,
  pieceColIndex,
  overlapping,
  isHorizontallyValid,
  isVerticallyValid,
  gameIsSolved,
  dispatchGameState,
}: {
  pieceID: number;
  letter: LetterType;
  pieceRowIndex: number;
  pieceColIndex: number;
  overlapping: boolean;
  isHorizontallyValid: boolean;
  isVerticallyValid: boolean;
  gameIsSolved: boolean;
  dispatchGameState:
    | React.Dispatch<GameReducerPayload>
    | React.Dispatch<AdventureReducerPayload>
    | React.Dispatch<DailyReducerPayload>
    | React.Dispatch<CustomCreationReducerPayload>;
}): React.JSX.Element {
  let className = "letter";
  if (gameIsSolved) {
    className += " filled";
  }
  if (overlapping) {
    className += " overlapping";
  }
  if (isHorizontallyValid) {
    className += " horizontalValid";
  }
  if (isVerticallyValid) {
    className += " verticalValid";
  }

  return (
    <div
      className={className}
      style={{
        gridRow: pieceRowIndex + 1, // CSS grid coordinates are 1-based
        gridColumn: pieceColIndex + 1,
      }}
      onPointerDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
        const pointerStartPosition = {x: event.clientX, y: event.clientY};
        dispatchGameState({
          action: "dragStart",
          pieceID,
          pointerID: event.pointerId,
          pointerStartPosition,
        });
      }}
      onContextMenu={(event) => {
        event.preventDefault();
      }}
    >
      {letter}
    </div>
  );
}

function LetterBorder({
  rowIndex,
  colIndex,
  border,
}: {
  rowIndex: number;
  colIndex: number;
  border: {
    top: boolean;
    bottom: boolean;
    left: boolean;
    right: boolean;
  };
}): React.JSX.Element {
  let className = "letter-border";
  if (border.top) {
    className += " borderTop";
  }
  if (border.bottom) {
    className += " borderBottom";
  }
  if (border.left) {
    className += " borderLeft";
  }
  if (border.right) {
    className += " borderRight";
  }
  return (
    <div
      className={className}
      style={{
        gridRow: rowIndex + 1, // CSS grid coordinates are 1-based
        gridColumn: colIndex + 1,
      }}
    />
  );
}

export default function Piece({
  piece,
  where,
  overlapGrid,
  horizontalValidityGrid,
  verticalValidityGrid,
  gameIsSolved,
  dispatchGameState,
}: {
  piece: PieceInGame | PieceInCustom;
  where: "pool" | "board" | "drag";
  overlapGrid?: number[][] | undefined;
  horizontalValidityGrid?: boolean[][] | undefined;
  verticalValidityGrid?: boolean[][] | undefined;
  gameIsSolved: boolean;
  dispatchGameState:
    | React.Dispatch<GameReducerPayload>
    | React.Dispatch<AdventureReducerPayload>
    | React.Dispatch<DailyReducerPayload>
    | React.Dispatch<CustomCreationReducerPayload>;
}): React.JSX.Element {
  const isOnBoard = where === "board";
  const isDragging = where === "drag";
  const letters = piece.letters;
  const letterElements = [];
  const borderElements = [];

  for (const [rowIndex, letterRow] of letters.entries()) {
    for (const [colIndex, letter] of letterRow.entries()) {
      if (letter) {
        letterElements.push(
          <Letter
            key={`${String(piece.id)}-${String(rowIndex)}-${String(colIndex)}`}
            pieceID={piece.id}
            letter={letter}
            pieceRowIndex={rowIndex}
            pieceColIndex={colIndex}
            overlapping={((): boolean => {
              if (
                isOnBoard &&
                overlapGrid &&
                piece.boardTop != null // the extra boardTop check is required for TS
              ) {
                const overlapValue =
                  overlapGrid[piece.boardTop + rowIndex]?.[
                    piece.boardLeft + colIndex
                  ];

                // shouldn't get hit but required for ts
                if (overlapValue === undefined) {
                  throw new Error("out of bounds");
                }

                return overlapValue > 1;
              }

              return false;
            })()}
            isHorizontallyValid={((): boolean => {
              if (isOnBoard && piece.boardTop != null) {
                return (
                  horizontalValidityGrid?.[piece.boardTop + rowIndex]?.[
                    piece.boardLeft + colIndex
                  ] ?? false
                );
              }
              return false;
            })()}
            isVerticallyValid={((): boolean => {
              if (isOnBoard && piece.boardTop != null) {
                return (
                  verticalValidityGrid?.[piece.boardTop + rowIndex]?.[
                    piece.boardLeft + colIndex
                  ] ?? false
                );
              }
              return false;
            })()}
            gameIsSolved={gameIsSolved}
            dispatchGameState={dispatchGameState}
          />,
        );
        borderElements.push(
          <LetterBorder
            key={`border-${String(piece.id)}-${String(rowIndex)}-${String(colIndex)}`}
            rowIndex={rowIndex}
            colIndex={colIndex}
            border={{
              top: (letters[rowIndex - 1]?.[colIndex] ?? "") === "",
              bottom: (letters[rowIndex + 1]?.[colIndex] ?? "") === "",
              left: (letters[rowIndex]?.[colIndex - 1] ?? "") === "",
              right: (letters[rowIndex]?.[colIndex + 1] ?? "") === "",
            }}
          />,
        );
      }
    }
  }

  const layoutStyle: {gridRow: string; gridColumn: string} = {
    gridRow: "",
    gridColumn: "",
  };
  const numRows = letters.length;
  const numCols = getFirstRowLength(letters);
  if (isOnBoard) {
    // shouldn't get hit but required for ts
    if (piece.boardTop == null) {
      throw new Error("piece missing board props");
    }
    layoutStyle.gridRow = `${String(
      piece.boardTop + 1,
    )} / span ${String(numRows)}`;
    layoutStyle.gridColumn = `${String(
      piece.boardLeft + 1,
    )} / span ${String(numCols)}`;
  } else if (isDragging) {
    // shouldn't get hit but required for ts
    if (piece.dragGroupTop == null) {
      throw new Error("piece missing drag props");
    }
    layoutStyle.gridRow = `${String(
      piece.dragGroupTop + 1,
    )} / span ${String(numRows)}`;
    layoutStyle.gridColumn = `${String(
      piece.dragGroupLeft + 1,
    )} / span ${String(numCols)}`;
  }

  return (
    <div
      id={`piece-${String(piece.id)}`}
      className="piece"
      style={
        {
          "--grid-rows": String(numRows),
          "--grid-columns": String(numCols),
          ...layoutStyle,
        } as CSSPropertiesWithVars
      }
    >
      {letterElements}
      {borderElements}
    </div>
  );
}
