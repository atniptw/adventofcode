import { getOrThrow } from '../utils/index.js';

export function parseWires(input: string[]): Map<number, Set<number>> {
  const wires = new Map<number, Set<number>>();
  const connect = (a: number, b: number): void => {
    const set = wires.get(a) ?? new Set<number>();
    wires.set(a, set.add(b));
  };

  for (const line of input) {
    if (line.trim().length === 0) continue;
    const [a, b] = line.split('-');
    const from = Number(getOrThrow(a));
    const neighbors = getOrThrow(b?.split(',').map(Number));

    for (const node of neighbors) {
      connect(from, node);
      connect(node, from);
    }
  }

  return wires;
}

export function findCenter(wires: Map<number, Set<number>>): number {
  const remaining = new Map([...wires].map(([light, neighbours]) => [light, new Set(neighbours)]));

  const disconnect = (light: number): void => {
    for (const neighbour of remaining.get(light) ?? []) {
      remaining.get(neighbour)?.delete(light);
    }
    remaining.delete(light);
  };

  while (remaining.size > 1) {
    remaining
      .entries()
      .filter(([_, neighbors]) => neighbors.size < 4)
      .map(([light]) => light)
      .toArray()
      .forEach((light) => disconnect(light));
  }

  return getOrThrow(remaining.keys().next().value);
}

export function part1(input: string[]): number {
  return findCenter(parseWires(input));
}

/** A pair of coordinates: [row, col] from layout, [x, y] once placed. */
export type Point = [number, number];

export function layout(_wires: Map<number, Set<number>>): Map<number, Point> {
  throw new Error('Not implemented');
}

export function place(
  _wires: Map<number, Set<number>>,
  _anchors: Map<number, Point>
): Map<number, Point> {
  throw new Error('Not implemented');
}

export function part2(_input: string[]): string {
  throw new Error('Not implemented');
}
