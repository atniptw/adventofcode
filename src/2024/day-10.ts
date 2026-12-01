import { getOrThrow, inBounds } from '../utils/index.js';
// import { parseNumberGrid } from '../utils/parsing.js'; // TODO: restore when part1 is implemented

type Point = [row: number, col: number];

const DIRECTIONS = [
  [-1, 0],
  [0, -1],
  [0, 1],
  [1, 0],
] as const;

export function findTrailheads(grid: number[][]): Point[] {
  const trailHeads: Point[] = [];
  for (let i = 0; i < grid.length; i++) {
    const row = getOrThrow(grid[i]);
    for (let j = 0; j < row.length; j++) {
      if (row[j] === 0) trailHeads.push([i, j]);
    }
  }
  return trailHeads;
}

export function nextSteps(grid: number[][], pos: Point): Point[] {
  const next: Point[] = [];
  const [r, c] = pos;
  for (const [dr, dc] of DIRECTIONS) {
    const row = r + dr;
    const col = c + dc;
    if (
      inBounds(grid, [row, col]) &&
      getOrThrow(grid[row])[col] === 1 + getOrThrow(getOrThrow(grid[r])[c])
    )
      next.push([row, col]);
  }
  return next;
}

// TODO: in progress — count distinct 9s reachable from start via nextSteps
export function trailheadScore(_grid: number[][], _start: Point): number {
  throw new Error('Not implemented');
}

export function part1(_input: string[]): number {
  // TODO: in progress
  // const map = parseNumberGrid(input, '');
  return 0;
}

export function part2(_input: string[]): number {
  // TODO: Implement part 2
  return 0;
}
