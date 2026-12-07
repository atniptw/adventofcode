import { distanceTo, part1, part2, rearrange } from './day-02.js';

describe('Day 02', () => {
  describe('distanceTo', () => {
    test.each([
      // from red, each color in order (puzzle: o -> 1, r -> 6)
      { from: 'r', to: 'o', expected: 1 },
      { from: 'r', to: 'y', expected: 2 },
      { from: 'r', to: 'g', expected: 3 },
      { from: 'r', to: 'b', expected: 4 },
      { from: 'r', to: 'v', expected: 5 },
      { from: 'r', to: 'r', expected: 6 }, // same color -> full lap, never 0
      // steps from the obbvb walkthrough
      { from: 'o', to: 'b', expected: 3 },
      { from: 'b', to: 'b', expected: 6 },
      { from: 'b', to: 'v', expected: 1 },
      { from: 'v', to: 'b', expected: 5 },
      // wrapping past violet back around to red
      { from: 'v', to: 'r', expected: 1 },
      { from: 'v', to: 'o', expected: 2 },
      { from: 'y', to: 'r', expected: 4 },
      { from: 'g', to: 'o', expected: 4 },
    ])('distanceTo($from, $to) -> $expected', ({ from, to, expected }) => {
      expect(distanceTo(from, to)).toBe(expected);
    });
  });

  describe('part1', () => {
    test.each([
      { input: ['o'], expected: 1 }, // next waypoint directly ahead
      { input: ['v'], expected: 5 }, // farthest non-red from start
      { input: ['r'], expected: 6 }, // same color as current → full lap, never 0
      { input: ['rr'], expected: 12 }, // same-color repeats keep lapping
      { input: ['oooo'], expected: 19 }, // 1 + 6 + 6 + 6
      { input: [''], expected: 0 }, // empty program
      { input: ['obbvb'], expected: 16 }, // puzzle walkthrough: 1+3+6+1+5
      { input: ['roygbv'], expected: 11 }, // puzzle example
      { input: ['vbgyor'], expected: 30 }, // puzzle example
      { input: ['vvvvvv'], expected: 35 }, // puzzle example
      { input: ['obbvb', ''], expected: 16 }, // trailing blank line ignored
    ])('part1($input) -> $expected', ({ input, expected }) => {
      expect(part1(input)).toBe(expected);
    });

    test('does not mutate input', () => {
      const input = ['obbvb', ''];
      const copy = [...input];
      part1(input);
      expect(input).toEqual(copy);
    });
  });

  describe('rearrange', () => {
    test.each([
      { program: 'rybryb', expected: 'rrbbyy' }, // puzzle walkthrough
      { program: 'vrvbvg', expected: 'rvvvbg' }, // puzzle example
      { program: 'groovyyoyo', expected: 'rvgyyyoooo' }, // puzzle example (55)
      { program: 'roygbvroygbvroygbv', expected: 'rrrvvvbbbgggyyyooo' }, // puzzle example (103)
      { program: '', expected: '' }, // empty program
      { program: 'o', expected: 'o' }, // only one choice
      { program: 'ov', expected: 'vo' }, // from red, v (5) beats o (1)
      { program: 'obbvb', expected: 'vbbbo' }, // part 1 example, greedy order
      { program: 'vvvvvv', expected: 'vvvvvv' }, // single color stays as is
    ])('rearrange($program) -> $expected', ({ program, expected }) => {
      expect(rearrange(program)).toBe(expected);
    });

    test('keeps the same letters, just reordered', () => {
      const program = 'groovyyoyo';
      const sorted = (str: string): string => [...str].sort().join('');
      expect(sorted(rearrange(program))).toBe(sorted(program));
    });
  });

  describe('part2', () => {
    test.each([
      { input: ['rybryb'], expected: 32 }, // puzzle walkthrough
      { input: ['vrvbvg'], expected: 33 }, // puzzle example
      { input: ['groovyyoyo'], expected: 55 }, // puzzle example
      { input: ['roygbvroygbvroygbv'], expected: 103 }, // puzzle example
      { input: [''], expected: 0 }, // empty program
      { input: ['r'], expected: 6 }, // only r left -> full lap
      { input: ['ov'], expected: 7 }, // v (5) then o (2)
      { input: ['obbvb'], expected: 25 }, // part 1 gave 16 for the same letters
      { input: ['vbgyor'], expected: 31 }, // part 1 gave 30 for the same letters
      { input: ['rybryb', ''], expected: 32 }, // trailing blank line ignored
    ])('part2($input) -> $expected', ({ input, expected }) => {
      expect(part2(input)).toBe(expected);
    });

    test('does not mutate input', () => {
      const input = ['rybryb', ''];
      const copy = [...input];
      part2(input);
      expect(input).toEqual(copy);
    });
  });
});
