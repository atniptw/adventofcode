/**
 * Adds up a list of numbers.
 *
 * @param numbers - The numbers to add.
 * @returns The total, or `0` for an empty list.
 */
export function sum(numbers: number[]): number {
  return numbers.reduce((acc, n) => acc + n, 0);
}

/**
 * Multiplies a list of numbers together.
 *
 * @param numbers - The numbers to multiply.
 * @returns The product, or `1` for an empty list.
 */
export function product(numbers: number[]): number {
  return numbers.reduce((acc, n) => acc * n, 1);
}
