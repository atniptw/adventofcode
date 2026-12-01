export type Point = [row: number, col: number];

// Works for string[] (each line is a row), string[][], and number[][]
export function inBounds(grid: readonly ArrayLike<unknown>[], [r, c]: Point): boolean {
  const row = grid[r];
  return row !== undefined && c >= 0 && c < row.length;
}
