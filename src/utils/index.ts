export * from './parsing.js';
export * from './math.js';
export * from './grid.js';

/**
 * Returns a value, or throws if it is `undefined` or `null`.
 *
 * Use it in place of a non-null assertion (`!`) when indexing under
 * `noUncheckedIndexedAccess`, so a missing value fails loudly.
 *
 * @param value - The value to check.
 * @param message - Error message to throw. Defaults to `'Expected value to be defined'`.
 * @returns The value, narrowed to `NonNullable<T>`.
 * @throws {Error} If `value` is `undefined` or `null`.
 *
 * @example
 * const first = getOrThrow(lines[0], 'input is empty');
 */
export function getOrThrow<T>(value: T | undefined | null, message?: string): NonNullable<T> {
  if (value === undefined || value === null) {
    throw new Error(message ?? 'Expected value to be defined');
  }
  return value as NonNullable<T>;
}

/**
 * Type guard that checks a value is neither `undefined` nor `null`.
 *
 * Useful with `Array.prototype.filter` to drop missing entries and narrow the type.
 *
 * @param value - The value to check.
 * @returns `true` if `value` is defined, narrowing it to `NonNullable<T>`.
 *
 * @example
 * const present = [1, undefined, 3].filter(isDefined); // number[]
 */
export function isDefined<T>(value: T | undefined | null): value is NonNullable<T> {
  return value !== undefined && value !== null;
}
