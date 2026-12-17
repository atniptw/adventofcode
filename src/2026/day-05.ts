import { getOrThrow, sum } from '../utils/index.js';

const MAX_PRESSES = 3;
const DISPLAY_MAX = 9999;

export type Button = (value: number) => number;

export function parseButton(label: string): Button {
  if (!label.startsWith('[') || !label.endsWith(']')) {
    throw new Error('Invalid Input');
  }
  const rest = label.slice(1, -1);
  if (rest === 'oct') {
    return (value) => Number(value.toString(8));
  }
  if (rest === 'bksp') {
    return (value) => Number(`${value}`.slice(0, -1));
  }
  if (rest.startsWith('*')) {
    const a = Number(rest.slice(1));
    return (value) => value * a;
  }
  if (rest.startsWith('/')) {
    const a = Number(rest.slice(1));
    return (value) => Math.floor(value / a);
  }
  if (rest.includes('->')) {
    const [a, b] = rest.split('->');
    const from = getOrThrow(a);
    const to = getOrThrow(b);
    return (value) => Number(`${value}`.replaceAll(from, to));
  }
  return (value) => (value === 0 ? Number(rest) : Number(`${value}${rest}`));
}

export function parseButtons(line: string): Button[] {
  return line.trim().split(/\s+/).map(parseButton);
}

export function capped(button: Button, max: number): Button {
  return (value) => {
    const result = button(value);
    return result <= max ? result : value;
  };
}

export function reachable(buttons: Button[], presses: number): number[] {
  const seen = new Set([0]);
  let current = [0];

  for (let i = 0; i < presses && current.length > 0; i++) {
    const next = [];
    for (const button of buttons) {
      const result = current.map(button);
      for (const value of result) {
        if (!seen.has(value)) {
          seen.add(value);
          next.push(value);
        }
      }
    }
    current = next;
  }

  return [...seen].sort((a, b) => a - b);
}

export function part1(input: string[]): number {
  const line = input[0] ?? '';
  return sum(reachable(parseButtons(line), MAX_PRESSES));
}

export function part2(input: string[]): number {
  const line = input[0] ?? '';
  const cappedButtons = parseButtons(line).map((button) => capped(button, DISPLAY_MAX));
  return sum(reachable(cappedButtons, Infinity));
}
