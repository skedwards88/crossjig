import {getFirstRowLength} from "../logic/getFirstRowLength";
import type {CSSPropertiesWithVars} from "../Types";

function DragShadowSquare({
  rowIndex,
  colIndex,
}: {
  rowIndex: number;
  colIndex: number;
}): React.JSX.Element {
  return (
    <div
      className="shadow-square"
      style={{
        gridRow: rowIndex + 1, // CSS grid coordinates are 1-based
        gridColumn: colIndex + 1,
      }}
    />
  );
}

export default function DragShadow({
  grid,
  top,
  left,
}:
  | {
      grid: number[][];
      top?: never;
      left?: never;
    }
  | {
      grid: number[][];
      top: number;
      left: number;
    }): React.JSX.Element {
  const squares = [];
  for (const [rowIndex, row] of grid.entries()) {
    for (const [colIndex, cell] of row.entries()) {
      if (cell > 0) {
        squares.push(
          <DragShadowSquare
            key={`${String(rowIndex)}-${String(colIndex)}`}
            rowIndex={rowIndex}
            colIndex={colIndex}
          />,
        );
      }
    }
  }

  const styles = {
    "--grid-rows": grid.length,
    "--grid-columns": getFirstRowLength(grid),
  } as CSSPropertiesWithVars;
  // For the drag shadow on the board, need to specify the position of shadow on the board
  if (top !== undefined) {
    styles.gridRow = top + 1; // CSS grid coordinates are 1-based
    styles.gridColumn = left + 1;
  }

  return (
    <div className="piece drag-shadow" style={styles}>
      {squares}
    </div>
  );
}
