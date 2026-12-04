import { part1, part2 } from './day-01.js';

const example = [
  '57',
  '57',
  '55',
  '57',
  '76',
  '78',
  '57',
  '45',
  '43',
  '78',
  '43',
  '76',
  '43',
  '78',
  '57',
  '45',
  '57',
  '76',
  '43',
  '43',
  '76',
  '',
];

describe('Day 01', () => {
  describe('part1', () => {
    test.each([
      { input: ['1', '1', '1', '2', '2', '3'], expected: 6 }, // simplest top-3
      { input: ['3', '2', '1', '2', '1', '1'], expected: 6 }, // order doesn't matter
      { input: ['1', '1', '1', '2', '2', '3', ''], expected: 6 }, // trailing blank line ignored
      { input: ['10', '10', '10', '10', '20', '20', '20', '30', '30', '40'], expected: 6000 }, // multi-digit; 4th-most-common (40) excluded
      { input: example, expected: 186276 }, // puzzle example: 57×6, 43×5, 76×4
    ])('part1($input) -> $expected', ({ input, expected }) => {
      expect(part1(input)).toBe(expected);
    });

    test('does not mutate input', () => {
      const input = [...example];
      part1(input);
      expect(input).toEqual(example);
    });
  });

  describe('part2', () => {
    test.each([
      { input: ['1', '1', '1', '2', '2', '3'], expected: 6 }, // only 3 IDs, so all of them
      { input: ['3', '2', '1', '2', '1', '1'], expected: 6 }, // order doesn't matter
      { input: ['1', '1', '1', '2', '2', '3', ''], expected: 6 }, // trailing blank line ignored, not counted as an ID
      { input: ['10', '20', '20', '30', '30', '30', '40', '40', '40', '40'], expected: 6000 }, // multi-digit; most common (40) excluded
      { input: example, expected: 193050 }, // puzzle example: 55×1, 45×2, 78×3
    ])('part2($input) -> $expected', ({ input, expected }) => {
      expect(part2(input)).toBe(expected);
    });

    test('does not mutate input', () => {
      const input = [...example];
      part2(input);
      expect(input).toEqual(example);
    });
  });
});
