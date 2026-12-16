import { capped, parseButton, parseButtons, part1, part2, reachable } from './day-05.js';

// Example buttons from the puzzle text.
const EXAMPLE = ['[9] [*9] [/2] [1->9] [oct] [bksp]'];
const EXAMPLE_LINE = EXAMPLE[0] ?? '';

describe('Day 05', () => {
  // One Button per space-separated label on the line, in order. Buttons are functions,
  // so each is checked by applying it to a sample value.
  describe('parseButtons', () => {
    test.each([
      { line: EXAMPLE_LINE, value: 81, expected: [819, 729, 40, 89, 121, 8] },
      { line: EXAMPLE_LINE, value: 0, expected: [9, 0, 0, 0, 0, 0] },
      { line: '[7]', value: 0, expected: [7] },
      { line: '[*5] [0->8] [/3]', value: 12, expected: [60, 12, 4] },
    ])('$line applied to $value -> $expected', ({ line, value, expected }) => {
      expect(parseButtons(line).map((button) => button(value))).toEqual(expected);
    });
  });

  // The Button for one bracketed label (as split from the line), applied to a displayed value.
  describe('parseButton', () => {
    test.each([
      // append; a displayed 0 is replaced
      { value: 0, button: '[3]', expected: 3 },
      { value: 3, button: '[3]', expected: 33 },
      { value: 5, button: '[12]', expected: 512 },
      { value: 0, button: '[12]', expected: 12 },
      // multiply
      { value: 0, button: '[*11]', expected: 0 },
      { value: 123, button: '[*11]', expected: 1353 },
      // divide, rounded down
      { value: 118, button: '[/7]', expected: 16 },
      { value: 16, button: '[/7]', expected: 2 },
      { value: 7, button: '[/7]', expected: 1 },
      { value: 6, button: '[/7]', expected: 0 },
      // replace every instance
      { value: 101, button: '[1->8]', expected: 808 },
      { value: 0, button: '[0->8]', expected: 8 },
      { value: 100, button: '[0->8]', expected: 188 },
      { value: 1212, button: '[12->3]', expected: 33 },
      // octal
      { value: 123, button: '[oct]', expected: 173 },
      { value: 173, button: '[oct]', expected: 255 },
      { value: 8, button: '[oct]', expected: 10 },
      { value: 0, button: '[oct]', expected: 0 },
      // backspace
      { value: 26, button: '[bksp]', expected: 2 },
      { value: 2, button: '[bksp]', expected: 0 },
      { value: 0, button: '[bksp]', expected: 0 },
    ])('$value $button -> $expected', ({ value, button, expected }) => {
      expect(parseButton(button)(value)).toBe(expected);
    });
  });

  // The same button, except a press that would push the value above `max` does nothing.
  describe('capped', () => {
    test.each([
      { label: '[*2]', value: 4096, expected: 8192 },
      // 16384 is over the limit, so the value stays put
      { label: '[*2]', value: 8192, expected: 8192 },
      { label: '[7]', value: 999, expected: 9997 },
      { label: '[7]', value: 9999, expected: 9999 },
      // exactly at the limit is allowed
      { label: '[*1]', value: 9999, expected: 9999 },
      { label: '[/2]', value: 9999, expected: 4999 },
      // octal of 4095 is 7777 (fits); octal of 4096 is 10000 (too long)
      { label: '[oct]', value: 4095, expected: 7777 },
      { label: '[oct]', value: 4096, expected: 4096 },
      { label: '[oct]', value: 9999, expected: 9999 },
    ])('$label on $value -> $expected', ({ label, value, expected }) => {
      expect(capped(parseButton(label), 9999)(value)).toBe(expected);
    });
  });

  // Every distinct value reachable from 0 in at most `presses` presses, sorted ascending.
  describe('reachable', () => {
    test.each([
      { line: EXAMPLE_LINE, presses: 0, expected: [0] },
      { line: EXAMPLE_LINE, presses: 1, expected: [0, 9] },
      { line: EXAMPLE_LINE, presses: 2, expected: [0, 4, 9, 11, 81, 99] },
      {
        line: EXAMPLE_LINE,
        presses: 3,
        expected: [
          0, 1, 2, 4, 5, 8, 9, 11, 13, 36, 40, 49, 81, 89, 99, 119, 121, 143, 729, 819, 891, 999,
        ],
      },
      // 0 itself counts, even with no way back to it
      { line: '[7]', presses: 3, expected: [0, 7, 77, 777] },
      { line: '[1] [2]', presses: 2, expected: [0, 1, 2, 11, 12, 21, 22] },
      { line: '[bksp]', presses: 3, expected: [0] },
    ])('$line in $presses -> $expected', ({ line, presses, expected }) => {
      expect(reachable(parseButtons(line), presses)).toEqual(expected);
    });

    // presses = Infinity keeps going until a round finds no new values
    test.each([
      { line: '[bksp]', max: 9999, expected: [0] },
      { line: '[7]', max: 9999, expected: [0, 7, 77, 777, 7777] },
      { line: '[7]', max: 99, expected: [0, 7, 77] },
    ])('$line capped at $max, unlimited presses -> $expected', ({ line, max, expected }) => {
      const buttons = parseButtons(line).map((button) => capped(button, max));
      expect(reachable(buttons, Infinity)).toEqual(expected);
    });
  });

  describe('part1', () => {
    test.each([
      { name: 'EXAMPLE', input: EXAMPLE, expected: 4268 },
      { name: 'trailing blank line', input: [...EXAMPLE, ''], expected: 4268 },
      { name: 'one append button', input: ['[7]'], expected: 861 },
      { name: 'two append buttons', input: ['[1] [2]'], expected: 1401 },
    ])('$name -> $expected', ({ input, expected }) => {
      expect(part1(input)).toBe(expected);
    });

    test('does not mutate the input', () => {
      const input = [...EXAMPLE];
      part1(input);
      expect(input).toEqual(EXAMPLE);
    });
  });

  // Unlimited presses, with the screen capped at four digits (at most 9999).
  describe('part2', () => {
    test.each([
      { name: 'EXAMPLE', input: EXAMPLE, expected: 35332647 },
      { name: 'trailing blank line', input: [...EXAMPLE, ''], expected: 35332647 },
      { name: 'one append button', input: ['[7]'], expected: 8638 },
      // every number of up to four digits, each 1 or 2
      { name: 'two append buttons', input: ['[1] [2]'], expected: 28065 },
    ])('$name -> $expected', ({ input, expected }) => {
      expect(part2(input)).toBe(expected);
    });

    test('does not mutate the input', () => {
      const input = [...EXAMPLE];
      part2(input);
      expect(input).toEqual(EXAMPLE);
    });
  });
});
