import type { Point } from '../utils/index.js';
import { countDiamondsAt, countSquaresAt, part1, part2 } from './day-03.js';

// Examples from the puzzle text. Expected counts were brute-force verified.
const ONE_CORNERS = ['#...#', '.....', '.....', '.....', '#...#'];
const ONE_OFFSET = ['.#..#', '.....', '.....', '.#..#', '.....'];
const ONE_SMALL = ['.....', '.....', '.##..', '.##..', '.....'];
const ONE_DENSE = ['#.###', '.##.#', '##.##', '.#.#.', '.##.#'];
const TWO_NESTED = ['#..#', '.##.', '.##.', '#..#'];
const TWO_SHARED = ['#...#', '.....', '..#.#', '.....', '#.#.#'];
const TWO_SEVEN = ['#...#..', '.......', '..#...#', '.......', '#...#..', '.......', '..#...#'];
const TWO_APART = ['.##..', '.##.#', '.....', '#.##.', '..##.'];
const FIVE = ['#.#.#', '.....', '#.#.#', '.....', '#.#.#'];
const THIRTY = ['#####', '#####', '#####', '#####', '#####'];

// Non-square grids, to catch row/column bounds mix-ups.
const TALL = ['##', '##', '##'];
const WIDE = ['###', '###'];
// Squares only reachable if rows and columns aren't swapped while scanning.
const WIDE_RIGHT = ['..##', '..##'];
const TALL_BOTTOM = ['..', '..', '##', '##'];

// Part 2 examples from the puzzle text (rotated squares count too).
const P2_TILTED = ['.#...', '....#', '.....', '#....', '...#.'];
const P2_DIAMOND = ['..#..', '.....', '#...#', '.....', '..#..'];
const P2_SEVEN = ['....#..', '.......', '#......', '.......', '......#', '.......', '..#....'];
const P2_GRID9 = ['#..#..#', '.......', '.......', '#..#..#', '.......', '.......', '#..#..#'];
const P2_TILTED9 = ['..#....', '....#..', '.#....#', '...#...', '#....#.', '..#....', '....#..'];
const SOLID7 = ['#######', '#######', '#######', '#######', '#######', '#######', '#######'];

// Smallest tilted square (side √2), alone and on non-square grids.
const PLUS = ['.#.', '###', '.#.'];
const DIAMOND_WIDE = ['.#.....', '#.#....', '.#.....'];
const DIAMOND_RIGHT = ['.....#.', '....#.#', '.....#.'];
const DIAMOND_BOTTOM = ['...', '...', '...', '...', '.#.', '#.#', '.#.'];
const EMPTY = ['...', '...'];

describe('Day 03', () => {
  describe('countSquaresAt', () => {
    test.each<{ name: string; grid: string[]; point: Point; expected: number }>([
      // the one corner that starts a square
      { name: 'ONE_CORNERS', grid: ONE_CORNERS, point: [0, 0], expected: 1 },
      { name: 'ONE_OFFSET', grid: ONE_OFFSET, point: [0, 1], expected: 1 },
      { name: 'ONE_SMALL', grid: ONE_SMALL, point: [2, 1], expected: 1 },
      { name: 'ONE_DENSE', grid: ONE_DENSE, point: [1, 1], expected: 1 },

      // trees that are corners of a square, but not its top-left
      { name: 'ONE_CORNERS', grid: ONE_CORNERS, point: [0, 4], expected: 0 },
      { name: 'ONE_CORNERS', grid: ONE_CORNERS, point: [4, 0], expected: 0 },
      { name: 'ONE_CORNERS', grid: ONE_CORNERS, point: [4, 4], expected: 0 },

      // dense map: trees that start no square
      { name: 'ONE_DENSE', grid: ONE_DENSE, point: [0, 0], expected: 0 },
      { name: 'ONE_DENSE', grid: ONE_DENSE, point: [0, 2], expected: 0 },
      { name: 'ONE_DENSE', grid: ONE_DENSE, point: [2, 0], expected: 0 },
      { name: 'ONE_DENSE', grid: ONE_DENSE, point: [2, 3], expected: 0 },

      // ground is never a corner
      { name: 'ONE_CORNERS', grid: ONE_CORNERS, point: [0, 1], expected: 0 },
      { name: 'ONE_DENSE', grid: ONE_DENSE, point: [0, 1], expected: 0 },

      // nested squares each have their own top-left
      { name: 'TWO_NESTED', grid: TWO_NESTED, point: [0, 0], expected: 1 },
      { name: 'TWO_NESTED', grid: TWO_NESTED, point: [1, 1], expected: 1 },
      { name: 'TWO_SHARED', grid: TWO_SHARED, point: [0, 0], expected: 1 },
      { name: 'TWO_SHARED', grid: TWO_SHARED, point: [2, 2], expected: 1 },
      { name: 'TWO_SEVEN', grid: TWO_SEVEN, point: [0, 0], expected: 1 },
      { name: 'TWO_SEVEN', grid: TWO_SEVEN, point: [2, 2], expected: 1 },
      { name: 'TWO_APART', grid: TWO_APART, point: [0, 1], expected: 1 },
      { name: 'TWO_APART', grid: TWO_APART, point: [3, 2], expected: 1 },

      // multiple sizes from one corner
      { name: 'FIVE', grid: FIVE, point: [0, 0], expected: 2 },
      { name: 'FIVE', grid: FIVE, point: [0, 2], expected: 1 },
      { name: 'FIVE', grid: FIVE, point: [2, 2], expected: 1 },
      { name: 'THIRTY', grid: THIRTY, point: [0, 0], expected: 4 },
      { name: 'THIRTY', grid: THIRTY, point: [1, 1], expected: 3 },
      { name: 'THIRTY', grid: THIRTY, point: [2, 2], expected: 2 },
      { name: 'THIRTY', grid: THIRTY, point: [3, 1], expected: 1 },

      // edges: a square can't extend past the last row or column
      { name: 'THIRTY', grid: THIRTY, point: [4, 4], expected: 0 },
      { name: 'THIRTY', grid: THIRTY, point: [0, 4], expected: 0 },
      { name: 'THIRTY', grid: THIRTY, point: [4, 0], expected: 0 },
      { name: 'TALL', grid: TALL, point: [0, 0], expected: 1 },
      { name: 'TALL', grid: TALL, point: [1, 0], expected: 1 },
      { name: 'TALL', grid: TALL, point: [2, 0], expected: 0 },
      { name: 'WIDE', grid: WIDE, point: [0, 0], expected: 1 },
      { name: 'WIDE', grid: WIDE, point: [0, 1], expected: 1 },
      { name: 'WIDE', grid: WIDE, point: [0, 2], expected: 0 },

      // a corner whose row index and column index differ, on a non-square grid
      { name: 'WIDE_RIGHT', grid: WIDE_RIGHT, point: [0, 2], expected: 1 },
      { name: 'TALL_BOTTOM', grid: TALL_BOTTOM, point: [2, 0], expected: 1 },
    ])('$name at $point -> $expected', ({ grid, point, expected }) => {
      expect(countSquaresAt(grid, point)).toBe(expected);
    });

    test('does not mutate the grid', () => {
      const grid = [...FIVE];
      countSquaresAt(grid, [0, 0]);
      expect(grid).toEqual(FIVE);
    });
  });

  // A diamond is a tilted square (no horizontal edge), counted at its unique top corner.
  // Axis-aligned squares are countSquaresAt's job and never count here.
  describe('countDiamondsAt', () => {
    test.each<{ name: string; grid: string[]; point: Point; expected: number }>([
      // the top corner starts the diamond
      { name: 'PLUS', grid: PLUS, point: [0, 1], expected: 1 },
      { name: 'P2_DIAMOND', grid: P2_DIAMOND, point: [0, 2], expected: 1 },
      { name: 'P2_TILTED', grid: P2_TILTED, point: [0, 1], expected: 1 },
      { name: 'P2_SEVEN', grid: P2_SEVEN, point: [0, 4], expected: 1 },
      { name: 'FIVE', grid: FIVE, point: [0, 2], expected: 1 },

      // the left, right and bottom corners don't
      { name: 'PLUS', grid: PLUS, point: [1, 0], expected: 0 },
      { name: 'PLUS', grid: PLUS, point: [1, 2], expected: 0 },
      { name: 'PLUS', grid: PLUS, point: [2, 1], expected: 0 },
      { name: 'P2_DIAMOND', grid: P2_DIAMOND, point: [2, 0], expected: 0 },
      { name: 'P2_DIAMOND', grid: P2_DIAMOND, point: [2, 4], expected: 0 },
      { name: 'P2_DIAMOND', grid: P2_DIAMOND, point: [4, 2], expected: 0 },
      { name: 'P2_TILTED', grid: P2_TILTED, point: [1, 4], expected: 0 },
      { name: 'P2_TILTED', grid: P2_TILTED, point: [3, 0], expected: 0 },
      { name: 'P2_SEVEN', grid: P2_SEVEN, point: [2, 0], expected: 0 },

      // ground is never a corner
      { name: 'PLUS', grid: PLUS, point: [0, 0], expected: 0 },

      // axis-aligned squares are not diamonds
      { name: 'ONE_CORNERS', grid: ONE_CORNERS, point: [0, 0], expected: 0 },
      { name: 'ONE_SMALL', grid: ONE_SMALL, point: [2, 1], expected: 0 },
      { name: 'FIVE', grid: FIVE, point: [0, 0], expected: 0 },
      { name: 'FIVE', grid: FIVE, point: [2, 2], expected: 0 },

      // multiple sizes and tilts from one corner
      { name: 'THIRTY', grid: THIRTY, point: [0, 1], expected: 3 },
      { name: 'THIRTY', grid: THIRTY, point: [0, 2], expected: 4 },
      { name: 'THIRTY', grid: THIRTY, point: [0, 3], expected: 3 },
      { name: 'THIRTY', grid: THIRTY, point: [1, 2], expected: 3 },
      { name: 'THIRTY', grid: THIRTY, point: [2, 2], expected: 1 },
      { name: 'SOLID7', grid: SOLID7, point: [0, 3], expected: 9 },
      { name: 'SOLID7', grid: SOLID7, point: [1, 3], expected: 8 },
      { name: 'SOLID7', grid: SOLID7, point: [0, 1], expected: 5 },

      // edges: left, right or bottom corner would fall off the grid
      { name: 'THIRTY', grid: THIRTY, point: [0, 0], expected: 0 },
      { name: 'THIRTY', grid: THIRTY, point: [3, 2], expected: 0 },
      { name: 'THIRTY', grid: THIRTY, point: [4, 2], expected: 0 },
      { name: 'WIDE', grid: WIDE, point: [0, 1], expected: 0 },
      { name: 'TALL', grid: TALL, point: [0, 0], expected: 0 },
      { name: 'TALL', grid: TALL, point: [0, 1], expected: 0 },

      // non-square grids, to catch row/column mix-ups
      { name: 'DIAMOND_WIDE', grid: DIAMOND_WIDE, point: [0, 1], expected: 1 },
      { name: 'DIAMOND_RIGHT', grid: DIAMOND_RIGHT, point: [0, 5], expected: 1 },
      { name: 'DIAMOND_BOTTOM', grid: DIAMOND_BOTTOM, point: [4, 1], expected: 1 },
    ])('$name at $point -> $expected', ({ grid, point, expected }) => {
      expect(countDiamondsAt(grid, point)).toBe(expected);
    });

    test('does not mutate the grid', () => {
      const grid = [...SOLID7];
      countDiamondsAt(grid, [0, 3]);
      expect(grid).toEqual(SOLID7);
    });
  });

  describe('part1', () => {
    test.each([
      { name: 'ONE_CORNERS', input: ONE_CORNERS, expected: 1 },
      { name: 'ONE_OFFSET', input: ONE_OFFSET, expected: 1 },
      { name: 'ONE_SMALL', input: ONE_SMALL, expected: 1 },
      { name: 'ONE_DENSE', input: ONE_DENSE, expected: 1 },
      { name: 'TWO_NESTED', input: TWO_NESTED, expected: 2 },
      { name: 'TWO_SHARED', input: TWO_SHARED, expected: 2 },
      { name: 'TWO_SEVEN', input: TWO_SEVEN, expected: 2 },
      { name: 'TWO_APART', input: TWO_APART, expected: 2 },
      { name: 'FIVE', input: FIVE, expected: 5 },
      { name: 'THIRTY', input: THIRTY, expected: 30 },
      { name: 'TALL', input: TALL, expected: 2 },
      { name: 'WIDE', input: WIDE, expected: 2 },
      { name: 'WIDE_RIGHT', input: WIDE_RIGHT, expected: 1 },
      { name: 'TALL_BOTTOM', input: TALL_BOTTOM, expected: 1 },
    ])('$name -> $expected', ({ input, expected }) => {
      expect(part1(input)).toBe(expected);
    });
  });

  describe('part2', () => {
    test.each([
      // puzzle examples: one square each
      { name: 'P2_AXIS', input: ONE_CORNERS, expected: 1 },
      { name: 'P2_TILTED', input: P2_TILTED, expected: 1 },
      { name: 'P2_DIAMOND', input: P2_DIAMOND, expected: 1 },
      { name: 'P2_SEVEN', input: P2_SEVEN, expected: 1 },
      // puzzle examples: several squares
      { name: 'P2_GRID9', input: P2_GRID9, expected: 6 },
      { name: 'P2_TILTED9', input: P2_TILTED9, expected: 6 },
      { name: 'ONE_DENSE', input: ONE_DENSE, expected: 5 },
      { name: 'SOLID7', input: SOLID7, expected: 196 },

      // part 1 fixtures, recounted with rotations allowed
      { name: 'ONE_OFFSET', input: ONE_OFFSET, expected: 1 },
      { name: 'ONE_SMALL', input: ONE_SMALL, expected: 1 },
      { name: 'TWO_NESTED', input: TWO_NESTED, expected: 2 },
      { name: 'TWO_SHARED', input: TWO_SHARED, expected: 2 },
      { name: 'TWO_SEVEN', input: TWO_SEVEN, expected: 4 },
      { name: 'TWO_APART', input: TWO_APART, expected: 3 },
      { name: 'FIVE', input: FIVE, expected: 6 },
      { name: 'THIRTY', input: THIRTY, expected: 50 },
      { name: 'TALL', input: TALL, expected: 2 },
      { name: 'WIDE', input: WIDE, expected: 2 },
      { name: 'WIDE_RIGHT', input: WIDE_RIGHT, expected: 1 },
      { name: 'TALL_BOTTOM', input: TALL_BOTTOM, expected: 1 },

      // smallest tilted square, and where a row/column swap would miss it
      { name: 'PLUS', input: PLUS, expected: 1 },
      { name: 'DIAMOND_WIDE', input: DIAMOND_WIDE, expected: 1 },
      { name: 'DIAMOND_RIGHT', input: DIAMOND_RIGHT, expected: 1 },
      { name: 'DIAMOND_BOTTOM', input: DIAMOND_BOTTOM, expected: 1 },

      // no trees, no squares
      { name: 'EMPTY', input: EMPTY, expected: 0 },
    ])('$name -> $expected', ({ input, expected }) => {
      expect(part2(input)).toBe(expected);
    });

    test('does not mutate the input', () => {
      const input = [...SOLID7];
      part2(input);
      expect(input).toEqual(SOLID7);
    });
  });
});
