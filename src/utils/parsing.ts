/**
 * Parses one integer per line.
 *
 * Each line is trimmed and passed to `parseInt`, so blank or non-numeric
 * lines come back as `NaN`. Filter them out first if the input may contain any.
 *
 * @param input - Puzzle input lines, one number per line.
 * @returns One integer per input line.
 *
 * @example
 * parseNumbers(['1', ' 22 ', '-3']); // [1, 22, -3]
 */
export function parseNumbers(input: string[]): number[] {
  return input.map((line) => parseInt(line.trim()));
}

/**
 * Parses each line into a row of integers.
 *
 * Empty fields are dropped, so repeated separators (such as runs of spaces)
 * are treated as one. Rows may end up with different lengths.
 *
 * @param input - Puzzle input lines.
 * @param separator - The string that separates numbers on a line. Defaults to a single space.
 * @returns One array of integers per input line.
 *
 * @example
 * parseNumberGrid(['1  2 3', '4 5']); // [[1, 2, 3], [4, 5]]
 * parseNumberGrid(['1,2', '3,4'], ','); // [[1, 2], [3, 4]]
 */
export function parseNumberGrid(input: string[], separator: string = ' '): number[][] {
  return input.map((line) =>
    line
      .split(separator)
      .filter((s) => s.trim() !== '')
      .map((s) => parseInt(s.trim()))
  );
}

/**
 * Splits input into groups separated by blank lines.
 *
 * The lines inside each group are joined back together with `\n`.
 * A line that contains only whitespace does not count as a separator.
 *
 * @param input - Puzzle input lines, with blank lines between groups.
 * @returns One string per group.
 *
 * @example
 * parseGroups(['a', 'b', '', 'c']); // ['a\nb', 'c']
 */
export function parseGroups(input: string[]): string[] {
  return input.join('\n').split('\n\n');
}

/**
 * Parses lines of numbers into columns: the transpose of {@link parseNumberGrid}.
 *
 * Empty fields are dropped, so repeated separators are treated as one.
 * If rows have different lengths, later columns are shorter, holding only
 * the values from rows that reach that far.
 *
 * @param input - Puzzle input lines.
 * @param separator - The string that separates numbers on a line. Defaults to a single space.
 * @returns One array of integers per column, top to bottom.
 *
 * @example
 * parseNumberColumns(['1   2', '3   4']); // [[1, 3], [2, 4]]
 */
export function parseNumberColumns(input: string[], separator: string = ' '): number[][] {
  const columns: number[][] = [];

  input.forEach((line) => {
    const values = line.split(separator).filter((s) => s.trim() !== '');
    values.forEach((value, index) => {
      columns[index] ??= [];
      columns[index].push(parseInt(value.trim()));
    });
  });

  return columns;
}
