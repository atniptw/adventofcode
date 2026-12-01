import { parseNumberGrid } from '../utils/index.js';
import { findTrailheads, nextSteps, part1, part2, trailheadScore } from './day-10.js';

type Point = [row: number, col: number];

const toGrid = (rows: string[]): number[][] => parseNumberGrid(rows, '');

// nextSteps may return neighbors in any order
const sortPoints = (points: Point[]): Point[] =>
  [...points].sort(([r1, c1], [r2, c2]) => r1 - r2 || c1 - c2);

const example = [
  '89010123',
  '78121874',
  '87430965',
  '96549874',
  '45678903',
  '32019012',
  '01329801',
  '10456732',
];

const twoTrailheads = ['10..9..', '2...8..', '3...7..', '4567654', '...8..3', '...9..2', '.....01'];

describe('Day 10', () => {
  describe('findTrailheads', () => {
    test.each<{ rows: string[]; expected: Point[] }>([
      { rows: ['123'], expected: [] },
      { rows: ['0'], expected: [[0, 0]] },
      // '.' parses to NaN and is never a trailhead
      { rows: ['.0.'], expected: [[0, 1]] },
      {
        rows: twoTrailheads,
        expected: [
          [0, 1],
          [6, 5],
        ],
      },
      // reading order: row by row, left to right
      {
        rows: example,
        expected: [
          [0, 2],
          [0, 4],
          [2, 4],
          [4, 6],
          [5, 2],
          [5, 5],
          [6, 0],
          [6, 6],
          [7, 1],
        ],
      },
    ])('findTrailheads($rows) -> $expected', ({ rows, expected }) => {
      expect(findTrailheads(toGrid(rows))).toEqual(expected);
    });

    test('does not mutate the grid', () => {
      const grid = toGrid(example);
      const before = structuredClone(grid);
      findTrailheads(grid);
      expect(grid).toEqual(before);
    });
  });

  describe('nextSteps', () => {
    test.each<{ rows: string[]; pos: Point; expected: Point[] }>([
      // all four directions valid
      {
        rows: ['.3.', '323', '.3.'],
        pos: [1, 1],
        expected: [
          [0, 1],
          [1, 0],
          [1, 2],
          [2, 1],
        ],
      },
      // top-left corner: nothing off the grid
      {
        rows: ['01', '1.'],
        pos: [0, 0],
        expected: [
          [0, 1],
          [1, 0],
        ],
      },
      // bottom-right corner
      {
        rows: ['.1', '10'],
        pos: [1, 1],
        expected: [
          [0, 1],
          [1, 0],
        ],
      },
      // only exactly +1: up is +2, left is -1, down is the same height
      { rows: ['.7.', '456', '.5.'], pos: [1, 1], expected: [[1, 2]] },
      // diagonals never count
      { rows: ['1.1', '.0.', '1.1'], pos: [1, 1], expected: [] },
      // a 9 has nowhere to go
      { rows: ['898'], pos: [0, 1], expected: [] },
      { rows: ['0'], pos: [0, 0], expected: [] },
      // '.' (NaN) blocks the way
      { rows: ['0.1'], pos: [0, 0], expected: [] },
    ])('nextSteps($rows, $pos) -> $expected', ({ rows, pos, expected }) => {
      expect(sortPoints(nextSteps(toGrid(rows), pos))).toEqual(expected);
    });
  });

  describe('trailheadScore', () => {
    // per-trailhead scores from the puzzle text, in reading order
    test.todo.each<{ start: Point; expected: number }>([
      { start: [0, 2], expected: 5 },
      { start: [0, 4], expected: 6 },
      { start: [2, 4], expected: 5 },
      { start: [4, 6], expected: 3 },
      { start: [5, 2], expected: 1 },
      { start: [5, 5], expected: 3 },
      { start: [6, 0], expected: 5 },
      { start: [6, 6], expected: 3 },
      { start: [7, 1], expected: 5 },
    ])('example trailhead $start -> $expected', ({ start, expected }) => {
      expect(trailheadScore(toGrid(example), start)).toBe(expected);
    });

    test.todo.each<{ rows: string[]; start: Point; expected: number }>([
      {
        rows: ['..90..9', '...1.98', '...2..7', '6543456', '765.987', '876....', '987....'],
        start: [0, 3],
        expected: 4,
      },
      { rows: twoTrailheads, start: [0, 1], expected: 1 },
      { rows: twoTrailheads, start: [6, 5], expected: 2 },
      // many paths, but only 2 distinct 9s
      { rows: ['0123456789', '1234567898'], start: [0, 0], expected: 2 },
      // trails in both directions
      { rows: ['9876543210123456789'], start: [0, 9], expected: 2 },
      // dead end at 8
      { rows: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '8'], start: [0, 0], expected: 0 },
      // can't step across to the other row's 9 (no flat steps)
      { rows: ['0123456789', '0123456789'], start: [1, 0], expected: 1 },
    ])('trailheadScore($rows, $start) -> $expected', ({ rows, start, expected }) => {
      expect(trailheadScore(toGrid(rows), start)).toBe(expected);
    });
  });

  describe('part1', () => {
    test.todo.each([
      { input: ['0123', '1234', '8765', '9876'], expected: 1 },
      // '.' tiles are impassable (only appear in the puzzle's examples)
      {
        input: ['...0...', '...1...', '...2...', '6543456', '7.....7', '8.....8', '9.....9'],
        expected: 2,
      },
      {
        input: ['..90..9', '...1.98', '...2..7', '6543456', '765.987', '876....', '987....'],
        expected: 4,
      },
      // two trailheads: scores 1 + 2
      { input: twoTrailheads, expected: 3 },
      { input: example, expected: 36 },
      // no trail can be completed
      { input: ['0'], expected: 0 },
      { input: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '8'], expected: 0 },
      { input: ['0123456789'], expected: 1 },
      { input: ['9876543210'], expected: 1 },
      // one trailhead, two 9s reachable in both directions along a row
      { input: ['9876543210123456789'], expected: 2 },
      // many distinct paths, but score counts distinct 9s reached: 2, not the path count
      { input: ['0123456789', '1234567898'], expected: 2 },
      // two trailheads that can't reach each other's 9 (no flat steps): 1 + 1
      { input: ['0123456789', '0123456789'], expected: 2 },
    ])('part1($input) -> $expected', ({ input, expected }) => {
      expect(part1(input)).toBe(expected);
    });
  });

  describe('part2', () => {
    test.todo.each([{ input: example, expected: 0 }])(
      'part2($input) -> $expected',
      ({ input, expected }) => {
        expect(part2(input)).toBe(expected);
      }
    );
  });
});
