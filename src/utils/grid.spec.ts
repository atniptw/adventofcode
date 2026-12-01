import { inBounds, type Point } from './grid.js';

describe('grid', () => {
  describe('inBounds', () => {
    const lines = ['abc', 'def'];

    test.each<{ pos: Point; expected: boolean }>([
      { pos: [0, 0], expected: true },
      { pos: [1, 2], expected: true },
      { pos: [-1, 0], expected: false },
      { pos: [0, -1], expected: false },
      { pos: [2, 0], expected: false },
      { pos: [0, 3], expected: false },
    ])('string[] $pos -> $expected', ({ pos, expected }) => {
      expect(inBounds(lines, pos)).toBe(expected);
    });

    test('works on number[][] and string[][]', () => {
      expect(inBounds([[1, 2]], [0, 1])).toBe(true);
      expect(inBounds([[1, 2]], [0, 2])).toBe(false);
      expect(inBounds([['a'], ['b']], [1, 0])).toBe(true);
    });

    // rows can differ in length
    test('checks the column against its own row', () => {
      const ragged = [[1, 2, 3], [1]];
      expect(inBounds(ragged, [0, 2])).toBe(true);
      expect(inBounds(ragged, [1, 2])).toBe(false);
    });

    test('empty grid has no valid positions', () => {
      expect(inBounds([], [0, 0])).toBe(false);
    });
  });
});
