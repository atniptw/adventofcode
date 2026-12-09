import { inBounds, type Point } from '../utils/index.js';

function isTree(grid: string[], p: Point): boolean {
  return inBounds(grid, p) && grid.at(p[0])?.at(p[1]) === '#';
}

export function countSquaresAt(grid: string[], point: Point): number {
  if (!isTree(grid, point)) return 0;
  const [row, col] = point;
  let count = 0;
  for (let size = 1; row + size < grid.length; size++) {
    if (
      isTree(grid, [row + size, col]) &&
      isTree(grid, [row, col + size]) &&
      isTree(grid, [row + size, col + size])
    ) {
      count++;
    }
  }
  return count;
}

export function countDiamondsAt(grid: string[], point: Point): number {
  if (!isTree(grid, point)) return 0;
  const [row, col] = point;
  let count = 0;
  for (let down = 1; row + down + 1 < grid.length; down++) {
    for (let right = 1; row + down + right < grid.length; right++) {
      if (
        isTree(grid, [row + down, col + right]) &&
        isTree(grid, [row + right, col - down]) &&
        isTree(grid, [row + down + right, col + right - down])
      ) {
        count++;
      }
    }
  }
  return count;
}

function sumOverCells(grid: string[], countAt: (point: Point) => number): number {
  let count = 0;
  grid.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      count += countAt([row, col]);
    }
  });
  return count;
}

export function part1(input: string[]): number {
  return sumOverCells(input, (p) => countSquaresAt(input, p));
}

export function part2(input: string[]): number {
  return sumOverCells(input, (p) => countSquaresAt(input, p) + countDiamondsAt(input, p));
}
