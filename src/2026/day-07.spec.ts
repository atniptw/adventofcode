import { locate, parseLocation, part1, part2 } from './day-07.js';
import type { Description } from './day-07.js';

// Example location instructions from the puzzle text. Note that G depends on H,
// which is never described.
const EXAMPLE = [
  'A is at 10606,13707',
  'B is +17,-161 from A',
  'C is -91,+60 from D',
  'E is at 10379,13888',
  'G is +0,-0 from H',
  'SHOVEL is between F and C',
  'F is at 9960,13817',
  'D is between E and B',
];

describe('Day 07', () => {
  describe('parseLocation', () => {
    test.each([
      {
        line: 'A is at 10606,13707',
        expected: ['A', { kind: 'at', point: { x: 10606, y: 13707 } }],
      },
      {
        line: 'AB is at -10,4',
        expected: ['AB', { kind: 'at', point: { x: -10, y: 4 } }],
      },
      {
        line: 'B is +17,-161 from A',
        expected: ['B', { kind: 'offset', delta: { x: 17, y: -161 }, from: 'A' }],
      },
      {
        // closeTo accepts either 0 or -0 for the parsed "-0"
        line: 'G is +0,-0 from H',
        expected: ['G', { kind: 'offset', delta: { x: 0, y: expect.closeTo(0) }, from: 'H' }],
      },
      {
        line: 'SHOVEL is between F and C',
        expected: ['SHOVEL', { kind: 'between', a: 'F', b: 'C' }],
      },
    ])('$line', ({ line, expected }) => {
      expect(parseLocation(line)).toEqual(expected);
    });
  });

  describe('locate', () => {
    // C -> between A and B, D -> offset from C, so D is a chain through every kind.
    const descriptions = new Map<string, Description>([
      ['D', { kind: 'offset', delta: { x: 5, y: -7 }, from: 'C' }],
      ['C', { kind: 'between', a: 'A', b: 'B' }],
      ['B', { kind: 'offset', delta: { x: -20, y: 6 }, from: 'A' }],
      ['A', { kind: 'at', point: { x: 10, y: 4 } }],
      ['LOST', { kind: 'offset', delta: { x: 1, y: 1 }, from: 'NOWHERE' }],
    ]);

    test.each([
      { name: 'A', kind: 'at', expected: { x: 10, y: 4 } },
      { name: 'B', kind: 'offset', expected: { x: -10, y: 10 } },
      { name: 'C', kind: 'between', expected: { x: 0, y: 7 } },
      { name: 'D', kind: 'chain of all kinds', expected: { x: 5, y: 0 } },
    ])('$name ($kind) -> $expected', ({ name, expected }) => {
      expect(locate(name, descriptions)).toEqual(expected);
    });

    test('throws when a location is never described', () => {
      expect(() => locate('LOST', descriptions)).toThrow(/NOWHERE/);
    });
  });

  describe('part1', () => {
    test.each([
      { name: 'puzzle example', input: EXAMPLE, expected: '10185,13797' },
      { name: 'absolute location', input: ['SHOVEL is at 123,456'], expected: '123,456' },
      {
        name: 'offset from a location described later',
        input: ['SHOVEL is -2,+8 from X', 'X is at 123,456'],
        expected: '121,464',
      },
      {
        name: 'halfway between two locations',
        input: ['Z is at 121,464', 'X is at 123,456', 'SHOVEL is between X and Z'],
        expected: '122,460',
      },
      {
        name: 'negative coordinates',
        input: ['SHOVEL is between AB and BA', 'AB is at -10,4', 'BA is -20,-30 from AB'],
        expected: '-20,-11',
      },
      {
        name: 'both endpoints depend on the same location',
        input: [
          'SHOVEL is between P and Q',
          'P is +5,-3 from R',
          'Q is -5,+9 from R',
          'R is at 40,50',
        ],
        expected: '40,53',
      },
    ])('$name -> $expected', ({ input, expected }) => {
      expect(part1(input)).toBe(expected);
    });
  });

  // The puzzle gives no example for part 2, so these are hand-built. X is never
  // described directly; it only appears in descriptions of other locations.
  describe('part2', () => {
    test.each([
      {
        name: 'known location is an offset from X',
        input: ['Y is at 10,20', 'Y is +3,-4 from X'],
        expected: '7,24',
      },
      {
        name: 'known location is halfway to X',
        input: ['M is between A and X', 'A is at 2,8', 'M is at 5,-1'],
        expected: '8,-10',
      },
      {
        name: 'two descriptions of M, neither enough alone',
        input: ['M is between X and A', 'M is +3,+5 from X', 'A is at 10,20'],
        expected: '4,10',
      },
      {
        name: 'X and P depend on each other',
        input: [
          'P is between X and A',
          'Q is between P and B',
          'Q is +0,+0 from X',
          'A is at 10,1',
          'B is at 1,4',
        ],
        expected: '4,3',
      },
      {
        name: 'ignores locations that cannot be determined',
        input: ['G is +1,+1 from H', 'J is between G and K', 'Y is at 10,20', 'Y is +3,-4 from X'],
        expected: '7,24',
      },
    ])('$name -> $expected', ({ input, expected }) => {
      expect(part2(input)).toBe(expected);
    });
  });
});
