/**
 * A position in a 2D grid, as a `[row, col]` tuple (zero-based).
 * Row comes first so it matches `grid[row][col]` indexing.
 */
export type Point = [row: number, col: number];

/**
 * Checks whether a position lies inside a grid.
 *
 * Works for `string[]` (each line is a row), `string[][]`, and `number[][]`.
 * The column is checked against the length of its own row, so ragged grids
 * (rows of different lengths) are handled correctly.
 *
 * @param grid - The grid, as an array of rows.
 * @param point - The `[row, col]` position to check.
 * @returns `true` if `grid[row][col]` exists, otherwise `false`.
 *
 * @example
 * inBounds(['abc', 'def'], [1, 2]); // true
 * inBounds(['abc', 'def'], [2, 0]); // false
 */
export function inBounds(grid: readonly ArrayLike<unknown>[], [r, c]: Point): boolean {
  const row = grid[r];
  return row !== undefined && c >= 0 && c < row.length;
}
