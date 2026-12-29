import { findCenter, findTransform, layout, parseWires, part1, part2 } from './day-06.js';
import type { Point } from './day-06.js';

// Example instruction manual from the puzzle text:
//   4--9--2
//   |  |  |
//   1--6--5
//   |  |  |
//   3--8--7
const EXAMPLE = ['7-8', '6-9,8', '1-4,6', '5-7,6,2', '9-2,4', '3-1', '8-3'];

// 3x3, with some connections listed from both ends (12-8 and 8-12, 22-86 only once):
//    8--12--11
//    |   |   |
//   47--22--86
//    |   |   |
//   40--33--78
const BOTH_ENDS_3X3 = [
  '12-8,11,22',
  '86-11,78',
  '47-22,40',
  '8-12,47',
  '33-22,40',
  '78-86,33',
  '40-47,33',
  '22-86',
];

// 5x5, each connection listed once, lines shuffled. Middle light: 167.
const GRID_5X5 = [
  '121-116,167,25',
  '8-229,156',
  '111-100',
  '229-202,245',
  '196-206,195',
  '31-217,127,167',
  '35-146,17',
  '195-202',
  '127-206,195,98',
  '146-66',
  '116-54',
  '98-202,8',
  '66-17,31,121',
  '214-100',
  '167-98',
  '17-116',
  '156-111,245',
  '217-146,206',
  '125-167,25,8,111',
  '25-100',
  '54-25,214',
];

// 7x7, each connection listed once, lines shuffled. Middle light: 204.
const GRID_7X7 = [
  '344-8,155',
  '475-33',
  '400-398,155,16',
  '310-469',
  '445-244,475',
  '283-120,204',
  '190-469,311',
  '321-298',
  '243-321',
  '99-120,368',
  '279-67',
  '34-67,283',
  '241-321,282',
  '466-310,368',
  '67-190',
  '119-8',
  '380-200',
  '268-328,475',
  '200-441,268,389',
  '22-155',
  '120-328',
  '33-16',
  '311-34,7,120',
  '282-326',
  '444-422,138',
  '244-282',
  '422-16',
  '326-119,445,344',
  '398-445,344,33',
  '429-243,241,277',
  '133-298,241,283,244',
  '389-303,444',
  '298-279,34',
  '7-469,466,99',
  '204-244,475',
  '122-243',
  '78-368,380',
  '8-22',
  '328-204,441',
  '304-122,279,321',
  '277-282,119',
  '303-380,138',
  '441-99,78',
  '82-268,33,389,422',
];

/**
 * Manual for a size x size grid whose lowest coordinates are `origin`, with the given lights
 * at the given "x,y" points and filler IDs (10000 and up) everywhere else.
 */
function buildManual(origin: Point, size: number, lights: Record<string, number>): string[] {
  const idAt = (dx: number, dy: number): number =>
    lights[`${origin[0] + dx},${origin[1] + dy}`] ?? 10000 + dx * size + dy;
  const lines: string[] = [];
  for (let dx = 0; dx < size; dx++) {
    for (let dy = 0; dy < size; dy++) {
      const neighbours: number[] = [];
      if (dx + 1 < size) neighbours.push(idAt(dx + 1, dy));
      if (dy + 1 < size) neighbours.push(idAt(dx, dy + 1));
      if (neighbours.length > 0) lines.push(`${idAt(dx, dy)}-${neighbours.join(',')}`);
    }
  }
  return lines;
}

/** Each light's neighbours as a sorted list, so the graph can be compared with toEqual. */
function sortedNeighbours(graph: Map<number, Set<number>>): Record<number, number[]> {
  return Object.fromEntries(
    [...graph].map(([light, neighbours]) => [light, [...neighbours].sort((a, b) => a - b)])
  );
}

/** Each light's point as "x,y", so placements can be compared with toEqual. */
function asCoords(points: Map<number, Point>): Record<number, string> {
  return Object.fromEntries([...points].map(([light, [x, y]]) => [light, `${x},${y}`]));
}

/** Lays out the grid, then moves every light with the transform found from the anchors. */
function transformAll(input: string[], anchors: Map<number, Point>): Map<number, Point> {
  const points = layout(parseWires(input));
  const transform = findTransform(points, anchors);
  return new Map([...points].map(([light, point]) => [light, transform(point)]));
}

/**
 * What's wrong with a layout, without caring which of the 8 orientations it chose: every
 * light must be placed, no two may share a spot, all must fit in an n x n square from 0 to
 * n-1, and every wire must join two lights exactly one step apart. Empty means valid.
 */
function layoutProblems(wires: Map<number, Set<number>>, points: Map<number, Point>): string[] {
  const n = Math.sqrt(wires.size);
  const problems: string[] = [];
  for (const light of wires.keys()) {
    if (!points.has(light)) problems.push(`${light} not placed`);
  }
  const spots = new Set([...points.values()].map(([r, c]) => `${r},${c}`));
  if (spots.size !== points.size) problems.push('two lights share a spot');
  for (const [light, [r, c]] of points) {
    if (r < 0 || r >= n || c < 0 || c >= n)
      problems.push(`${light} at ${r},${c} is outside the grid`);
  }
  for (const [light, neighbours] of wires) {
    const [r1, c1] = points.get(light) ?? [NaN, NaN];
    for (const neighbour of neighbours) {
      const [r2, c2] = points.get(neighbour) ?? [NaN, NaN];
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) {
        problems.push(`wire ${light}-${neighbour} is not one step long`);
      }
    }
  }
  return problems;
}

describe('Day 06', () => {
  // Every light mapped to the set of lights it is wired to. Wires go both ways,
  // so a light that only ever appears after the dash still gets an entry.
  describe('parseWires', () => {
    test('EXAMPLE', () => {
      expect(sortedNeighbours(parseWires(EXAMPLE))).toEqual({
        1: [3, 4, 6],
        2: [5, 9],
        3: [1, 8],
        4: [1, 9],
        5: [2, 6, 7],
        6: [1, 5, 8, 9],
        7: [5, 8],
        8: [3, 6, 7],
        9: [2, 4, 6],
      });
    });

    test('ignores a trailing blank line', () => {
      expect(sortedNeighbours(parseWires([...EXAMPLE, '']))).toEqual(
        sortedNeighbours(parseWires(EXAMPLE))
      );
    });

    test('a connection listed from both ends is stored once', () => {
      expect(sortedNeighbours(parseWires(BOTH_ENDS_3X3))).toEqual({
        8: [12, 47],
        11: [12, 86],
        12: [8, 11, 22],
        22: [12, 33, 47, 86],
        33: [22, 40, 78],
        40: [33, 47],
        47: [8, 22, 40],
        78: [33, 86],
        86: [11, 22, 78],
      });
    });

    test('does not mutate the input', () => {
      const input = [...EXAMPLE];
      parseWires(input);
      expect(input).toEqual(EXAMPLE);
    });
  });

  // The light in the middle of an already-parsed, odd-sized square grid.
  describe('findCenter', () => {
    test.each([
      { name: 'EXAMPLE', input: EXAMPLE, expected: 6 },
      { name: '3x3', input: BOTH_ENDS_3X3, expected: 22 },
      { name: '5x5', input: GRID_5X5, expected: 167 },
      { name: '7x7', input: GRID_7X7, expected: 204 },
    ])('$name -> $expected', ({ input, expected }) => {
      expect(findCenter(parseWires(input))).toBe(expected);
    });

    // A single light has 0 wires (fewer than 4), but it is already the middle:
    // stop when one light is left rather than peeling it away too.
    test('1x1: a lone light is its own middle', () => {
      expect(findCenter(new Map([[42, new Set<number>()]]))).toBe(42);
    });

    // Peeling removes lights; it must work on a copy, not the caller's map.
    test('does not mutate the wires', () => {
      const wires = parseWires(GRID_5X5);
      const before = sortedNeighbours(wires);
      findCenter(wires);
      expect(sortedNeighbours(wires)).toEqual(before);
    });
  });

  // The ID of the light exactly in the middle of the (odd-sized, square) grid.
  describe('part1', () => {
    test.each([
      { name: 'EXAMPLE', input: EXAMPLE, expected: 6 },
      { name: 'trailing blank line', input: [...EXAMPLE, ''], expected: 6 },
      { name: '3x3 with connections listed from both ends', input: BOTH_ENDS_3X3, expected: 22 },
      { name: '5x5', input: GRID_5X5, expected: 167 },
      { name: '7x7', input: GRID_7X7, expected: 204 },
    ])('$name -> $expected', ({ input, expected }) => {
      expect(part1(input)).toBe(expected);
    });

    test('does not mutate the input', () => {
      const input = [...EXAMPLE];
      part1(input);
      expect(input).toEqual(EXAMPLE);
    });
  });

  // A [row, col] for every light, 0..n-1, in any of the 8 rotations/flips.
  describe('layout', () => {
    test.each([
      { name: 'EXAMPLE', input: EXAMPLE },
      { name: '3x3', input: BOTH_ENDS_3X3 },
      { name: '5x5', input: GRID_5X5 },
      { name: '7x7', input: GRID_7X7 },
    ])('$name is a valid layout', ({ input }) => {
      const wires = parseWires(input);
      expect(layoutProblems(wires, layout(wires))).toEqual([]);
    });

    test('1x1: a lone light goes at 0,0', () => {
      expect(asCoords(layout(new Map([[42, new Set<number>()]])))).toEqual({ 42: '0,0' });
    });

    test('does not mutate the wires', () => {
      const wires = parseWires(GRID_5X5);
      const before = sortedNeighbours(wires);
      layout(wires);
      expect(sortedNeighbours(wires)).toEqual(before);
    });
  });

  // The function that rotates/flips and shifts a layout point to its final point, chosen so
  // each anchor light lands on its given point. Checked by applying it to every light.
  describe('findTransform', () => {
    test("EXAMPLE with the puzzle's example anchors", () => {
      const anchors = new Map<number, Point>([
        [1, [11, 20]],
        [2, [10, 22]],
        [3, [12, 20]],
      ]);
      expect(asCoords(transformAll(EXAMPLE, anchors))).toEqual({
        1: '11,20',
        2: '10,22',
        3: '12,20',
        4: '10,20',
        5: '11,22',
        6: '11,21',
        7: '12,22',
        8: '12,21',
        9: '10,21',
      });
    });

    // rotated a quarter turn
    test('3x3', () => {
      const anchors = new Map<number, Point>([
        [8, [5, 7]],
        [11, [7, 7]],
        [40, [5, 5]],
      ]);
      expect(asCoords(transformAll(BOTH_ENDS_3X3, anchors))).toEqual({
        8: '5,7',
        11: '7,7',
        12: '6,7',
        22: '6,6',
        33: '6,5',
        40: '5,5',
        47: '5,6',
        78: '7,5',
        86: '7,6',
      });
    });

    // rotated a half turn; anchors are inner lights, not corners
    test('5x5', () => {
      const anchors = new Map<number, Point>([
        [66, [39, 59]],
        [127, [39, 57]],
        [25, [37, 59]],
      ]);
      expect(asCoords(transformAll(GRID_5X5, anchors))).toEqual({
        8: '37,57',
        17: '39,60',
        25: '37,59',
        31: '39,58',
        35: '40,60',
        54: '37,60',
        66: '39,59',
        98: '38,57',
        100: '36,59',
        111: '36,58',
        116: '38,60',
        121: '38,59',
        125: '37,58',
        127: '39,57',
        146: '40,59',
        156: '36,57',
        167: '38,58',
        195: '39,56',
        196: '40,56',
        202: '38,56',
        206: '40,57',
        214: '36,60',
        217: '40,58',
        229: '37,56',
        245: '36,56',
      });
    });

    // flipped (mirror image, not just rotated), and some points are negative
    test('7x7', () => {
      const anchors = new Map<number, Point>([
        [321, [-2, 11]],
        [7, [2, 11]],
        [344, [-2, 15]],
      ]);
      expect(asCoords(transformAll(GRID_7X7, anchors))).toEqual({
        7: '2,11',
        8: '-3,15',
        16: '0,16',
        22: '-3,16',
        33: '0,15',
        34: '0,11',
        67: '0,10',
        78: '3,13',
        82: '1,15',
        99: '2,12',
        119: '-3,14',
        120: '1,12',
        122: '-3,10',
        133: '-1,12',
        138: '3,16',
        155: '-2,16',
        190: '1,10',
        200: '2,14',
        204: '0,13',
        241: '-2,12',
        243: '-3,11',
        244: '-1,13',
        268: '1,14',
        277: '-3,13',
        279: '-1,10',
        282: '-2,13',
        283: '0,12',
        298: '-1,11',
        303: '3,15',
        304: '-2,10',
        310: '3,10',
        311: '1,11',
        321: '-2,11',
        326: '-2,14',
        328: '1,13',
        344: '-2,15',
        368: '3,12',
        380: '3,14',
        389: '2,15',
        398: '-1,15',
        400: '-1,16',
        422: '1,16',
        429: '-3,12',
        441: '2,13',
        444: '2,16',
        445: '-1,14',
        466: '3,11',
        469: '2,10',
        475: '0,14',
      });
    });

    test('does not mutate the points or the anchors', () => {
      const points = layout(parseWires(EXAMPLE));
      const anchors = new Map<number, Point>([
        [1, [11, 20]],
        [2, [10, 22]],
        [3, [12, 20]],
      ]);
      const pointsBefore = asCoords(points);
      const anchorsBefore = asCoords(anchors);
      findTransform(points, anchors)([0, 0]);
      expect(asCoords(points)).toEqual(pointsBefore);
      expect(asCoords(anchors)).toEqual(anchorsBefore);
    });
  });

  // "x,y" of light 2026, using the puzzle's anchors for lights 1, 2 and 3. The anchors are
  // ~30 apart, so these grids are generated with every light already at its final point.
  describe('part2', () => {
    const ANCHOR_LIGHTS = { '47,30': 1, '29,59': 2, '56,35': 3 };

    test.each([
      { name: '31x31', origin: [29, 30] as Point, size: 31, reversed: false, expected: '33,41' },
      {
        name: '31x31, lines reversed',
        origin: [29, 30] as Point,
        size: 31,
        reversed: true,
        expected: '33,41',
      },
      {
        name: '61x61 with a negative point',
        origin: [18, -1] as Point,
        size: 61,
        reversed: false,
        expected: '70,-1',
      },
    ])('$name -> $expected', ({ origin, size, reversed, expected }) => {
      const manual = buildManual(origin, size, { ...ANCHOR_LIGHTS, [expected]: 2026 });
      expect(part2(reversed ? manual.toReversed() : manual)).toBe(expected);
    });

    test('does not mutate the input', () => {
      const input = buildManual([29, 30], 31, { ...ANCHOR_LIGHTS, '33,41': 2026 });
      const before = [...input];
      part2(input);
      expect(input).toEqual(before);
    });
  });
});
