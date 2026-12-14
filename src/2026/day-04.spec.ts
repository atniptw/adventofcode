import {
  fewestInstructions,
  fitsPeriod,
  instructionColors,
  isConsistent,
  part1,
  part2,
} from './day-04.js';

// Example barcodes from the puzzle text.
const EXAMPLE = ['rgbrgbrgbr', '?rv', 'o??v???y', '??bg?v??', '??b?????', '???'];

// Part 2's example: one barcode broken across lines, ending in a blank line.
const EXAMPLE_2 = [
  'rro??',
  '?g',
  '?g???',
  '??r?????',
  '??g?',
  '??',
  'yy?v?o',
  '???v',
  'b?g??',
  '?y??v?or',
  '????r?o',
  '??',
  '?????',
  '?r??v?r',
  '',
];

describe('Day 04', () => {
  // The colors a printer with `period` instructions would print using
  // instruction number `offset`: positions offset, offset + period, offset + 2*period, …
  describe('instructionColors', () => {
    test.each([
      { barcode: 'rgbrgbrgbr', period: 3, offset: 0, expected: 'rrrr' },
      { barcode: 'rgbrgbrgbr', period: 3, offset: 1, expected: 'ggg' },
      { barcode: 'rgbrgbrgbr', period: 3, offset: 2, expected: 'bbb' },
      { barcode: 'o??v???y', period: 5, offset: 0, expected: 'o?' },
      { barcode: 'o??v???y', period: 5, offset: 2, expected: '?y' },
      // the last repeat is cut off before reaching this offset a second time
      { barcode: 'o??v???y', period: 5, offset: 3, expected: 'v' },
      { barcode: 'r', period: 1, offset: 0, expected: 'r' },
      { barcode: 'r?g?r', period: 2, offset: 0, expected: 'rgr' },
      { barcode: 'r?g?r', period: 2, offset: 1, expected: '??' },
      { barcode: 'rgb', period: 3, offset: 1, expected: 'g' },
    ])(
      '$barcode, period $period, offset $offset -> $expected',
      ({ barcode, period, offset, expected }) => {
        expect(instructionColors(barcode, period, offset)).toBe(expected);
      }
    );
  });

  // Can one instruction print every one of these colors? Only if at most one
  // distinct known color appears; ? matches anything.
  describe('isConsistent', () => {
    test.each([
      { colors: '', expected: true },
      { colors: 'r', expected: true },
      { colors: '?', expected: true },
      { colors: '???', expected: true },
      { colors: 'rrrr', expected: true },
      { colors: 'r??r', expected: true },
      { colors: '?g?', expected: true },
      { colors: 'rg', expected: false },
      // a ? between two different colors doesn't bridge them
      { colors: 'r?g', expected: false },
      { colors: '?r?g', expected: false },
      { colors: 'rgr', expected: false },
    ])('"$colors" -> $expected', ({ colors, expected }) => {
      expect(isConsistent(colors)).toBe(expected);
    });
  });

  // Can a printer with `period` instructions reproduce the barcode?
  describe('fitsPeriod', () => {
    test.each([
      { barcode: 'rgbrgbrgbr', period: 1, expected: false },
      { barcode: 'rgbrgbrgbr', period: 2, expected: false },
      { barcode: 'rgbrgbrgbr', period: 3, expected: true },
      // multiples of a working period work too
      { barcode: 'rgbrgbrgbr', period: 6, expected: true },
      // neighbors each match through the ?, but r and g share an instruction
      { barcode: 'r?g', period: 1, expected: false },
      { barcode: 'r?g?r', period: 2, expected: false },
      { barcode: 'r?g?r', period: 3, expected: true },
      { barcode: 'rg?gr', period: 2, expected: true },
      { barcode: '???', period: 1, expected: true },
      { barcode: 'o??v???y', period: 4, expected: false },
      { barcode: 'o??v???y', period: 5, expected: true },
      // period == length always fits: the barcode is its own instructions
      { barcode: 'rgb', period: 3, expected: true },
      { barcode: 'rgb', period: 2, expected: false },
    ])('$barcode, period $period -> $expected', ({ barcode, period, expected }) => {
      expect(fitsPeriod(barcode, period)).toBe(expected);
    });
  });

  describe('fewestInstructions', () => {
    test.each([
      // puzzle examples
      { barcode: 'rgbrgbrgbr', expected: 3 },
      { barcode: '?rv', expected: 2 },
      { barcode: 'o??v???y', expected: 5 },
      { barcode: '??bg?v??', expected: 4 },
      { barcode: '??b?????', expected: 1 },
      { barcode: '???', expected: 1 },

      // shortest barcodes
      { barcode: 'r', expected: 1 },
      { barcode: '?', expected: 1 },
      { barcode: 'rr', expected: 1 },
      { barcode: 'rg', expected: 2 },

      // no repetition at all: the whole barcode is the instructions
      { barcode: 'rgb', expected: 3 },
      { barcode: 'rgbo', expected: 4 },
      { barcode: 'rrrrrrrg', expected: 8 },

      // the last repeat is cut off partway (period doesn't divide the length)
      { barcode: 'rgr', expected: 2 },
      { barcode: 'bob', expected: 2 },
      { barcode: 'ro?y?ro', expected: 5 },

      // ? matches anything, on either side of a comparison
      { barcode: 'rg?gr', expected: 2 },
      { barcode: 'r??????g', expected: 2 },
      { barcode: 'g?????g', expected: 1 },

      // a smaller period fails, but a larger one that isn't its multiple works
      { barcode: 'r?g?r', expected: 3 },
      { barcode: '?r?r?g', expected: 3 },

      // fully known, evenly repeating
      { barcode: 'yryryryr', expected: 2 },
    ])('$barcode -> $expected', ({ barcode, expected }) => {
      expect(fewestInstructions(barcode)).toBe(expected);
    });
  });

  describe('part1', () => {
    test.each([
      { name: 'EXAMPLE', input: EXAMPLE, expected: 16 },
      { name: 'one barcode', input: ['rgbrgbrgbr'], expected: 3 },
      { name: 'all illegible', input: ['?', '??', '???'], expected: 3 },
      { name: 'no input', input: [], expected: 0 },
    ])('$name -> $expected', ({ input, expected }) => {
      expect(part1(input)).toBe(expected);
    });

    test('does not mutate the input', () => {
      const input = [...EXAMPLE];
      part1(input);
      expect(input).toEqual(EXAMPLE);
    });
  });

  // The lines are pieces of one barcode: join them, then find its fewest instructions.
  describe('part2', () => {
    test.each([
      { name: 'EXAMPLE_2', input: EXAMPLE_2, expected: 16 },
      { name: 'one line', input: ['rgbrgbrgbr'], expected: 3 },
      // per line this would be 2 + 3 + 1 = 6; joined it is 'rgbrgb'
      { name: 'repeat split across lines', input: ['rg', 'brg', 'b'], expected: 3 },
      // joined: 'r??r', which one 'r' instruction can print
      { name: 'line breaks inside a run', input: ['r?', '?r'], expected: 1 },
      { name: 'blank lines ignored', input: ['', 'rg', '', 'rg', ''], expected: 2 },
      { name: 'all illegible', input: ['?', '??', '???'], expected: 1 },
    ])('$name -> $expected', ({ input, expected }) => {
      expect(part2(input)).toBe(expected);
    });

    test('does not mutate the input', () => {
      const input = [...EXAMPLE_2];
      part2(input);
      expect(input).toEqual(EXAMPLE_2);
    });
  });
});
