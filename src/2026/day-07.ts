import { getOrThrow } from '../utils/index.js';

export type Point = { x: number; y: number };

export type Description =
  | { kind: 'at'; point: Point }
  | { kind: 'offset'; delta: Point; from: string }
  | { kind: 'between'; a: string; b: string };

const AT = /^(?<name>[A-Z]+) is at (?<x>-?\d+),(?<y>-?\d+)$/;
const OFFSET = /^(?<name>[A-Z]+) is (?<dx>[+-]\d+),(?<dy>[+-]\d+) from (?<from>[A-Z]+)$/;
const BETWEEN = /^(?<name>[A-Z]+) is between (?<a>[A-Z]+) and (?<b>[A-Z]+)$/;

export function parseLocation(line: string): [name: string, description: Description] {
  const at = AT.exec(line)?.groups;
  if (at) {
    const { name, x, y } = at;
    return [getOrThrow(name), { kind: 'at', point: { x: Number(x), y: Number(y) } }];
  }

  const offset = OFFSET.exec(line)?.groups;
  if (offset) {
    const { name, dx, dy, from } = offset;
    return [
      getOrThrow(name),
      {
        kind: 'offset',
        delta: { x: Number(dx), y: Number(dy) },
        from: getOrThrow(from),
      },
    ];
  }

  const between = BETWEEN.exec(line)?.groups;
  if (between) {
    const { name, a, b } = between;
    return [getOrThrow(name), { kind: 'between', a: getOrThrow(a), b: getOrThrow(b) }];
  }

  throw new Error(`Unparseable line: ${line}`);
}

function addPoints(a: Point, b: Point): Point {
  return { x: a.x + b.x, y: a.y + b.y };
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function locate(name: string, descriptions: Map<string, Description>): Point {
  const description = getOrThrow(descriptions.get(name), `Unknown location: ${name}`);

  switch (description.kind) {
    case 'at':
      return description.point;
    case 'offset':
      return addPoints(description.delta, locate(description.from, descriptions));
    case 'between':
      return midpoint(locate(description.a, descriptions), locate(description.b, descriptions));
  }
}

export function part1(input: string[]): string {
  const locationMap = new Map(input.map(parseLocation));
  const result = locate('SHOVEL', locationMap);
  return [result.x, result.y].join(',');
}

export function part2(_input: string[]): number {
  // TODO: Implement part 2
  return 0;
}
