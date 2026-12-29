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

export type Point = [number, number];
const samePoint = (a: Point, b: Point): boolean => a[0] === b[0] && a[1] === b[1];

export function layout(wires: Map<number, Set<number>>): Map<number, Point> {
  const grid = new Map<number, Point>();

  const fewestWires = (lights: number[]): number =>
    getOrThrow(
      lights.toSorted((a, b) => getOrThrow(wires.get(a)).size - getOrThrow(wires.get(b)).size)[0]
    );

  const corner = fewestWires([...wires.keys()]);
  grid.set(corner, [0, 0]);

  const n = Math.sqrt(wires.size);

  const lightAt = (target: Point): number =>
    getOrThrow([...grid].find(([, point]) => samePoint(point, target)))[0];

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (r === 0 && c === 0) continue;

      const from = lightAt(r === 0 ? [r, c - 1] : [r - 1, c]);
      const unplaced = [...getOrThrow(wires.get(from))].filter((light) => !grid.has(light));
      grid.set(fewestWires(unplaced), [r, c]);
    }
  }

  return grid;
}

const ORIENTATIONS: ((p: Point) => Point)[] = [
  ([a, b]) => [a, b],
  ([a, b]) => [a, -b],
  ([a, b]) => [-a, b],
  ([a, b]) => [-a, -b],
  ([a, b]) => [b, a],
  ([a, b]) => [b, -a],
  ([a, b]) => [-b, a],
  ([a, b]) => [-b, -a],
];

export function findTransform(
  points: Map<number, Point>,
  anchors: Map<number, Point>
): (p: Point) => Point {
  for (const orientation of ORIENTATIONS) {
    const shifts = [...anchors].map(([light, target]): Point => {
      const oriented = orientation(getOrThrow(points.get(light)));
      return [target[0] - oriented[0], target[1] - oriented[1]];
    });

    const shift = getOrThrow(shifts[0]);
    if (shifts.every((s) => samePoint(shift, s)))
      return (p: Point) => {
        const oriented = orientation(p);
        return [oriented[0] + shift[0], oriented[1] + shift[1]];
      };
  }

  throw new Error('No solution found');
}

const ANCHORS = new Map<number, Point>([
  [1, [47, 30]],
  [2, [29, 59]],
  [3, [56, 35]],
]);
const TARGET_LIGHT = 2026;

export function part2(input: string[]): string {
  const grid = layout(parseWires(input));
  const transform = findTransform(grid, ANCHORS);
  const result = transform(getOrThrow(grid.get(TARGET_LIGHT)));
  return result.join(',');
}
