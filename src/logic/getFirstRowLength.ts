// helper to avoid constant error checking to satisfy ts
export function getFirstRowLength(grid: unknown[][]): number {
  const firstRow = grid[0];

  if (firstRow === undefined) {
    throw new Error("empty grid");
  }

  return firstRow.length;
}
