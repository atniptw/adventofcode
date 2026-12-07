import { getOrThrow } from '../utils/index.js';

const WAYPOINTS = ['r', 'o', 'y', 'g', 'b', 'v'];
const GREEDY_ORDER = ['r', 'v', 'b', 'g', 'y', 'o'];

export function distanceTo(from: string, to: string): number {
  const diff = WAYPOINTS.indexOf(to) - WAYPOINTS.indexOf(from);
  return ((diff + 5) % 6) + 1;
}

export function rearrange(program: string): string {
  let optimizedProgram = '';
  for (const point of GREEDY_ORDER) {
    optimizedProgram = optimizedProgram.concat(...[...program].filter((p) => p === point));
  }
  return optimizedProgram;
}

function totalDistance(program: string): number {
  let steps = 0;
  let point = 'r';
  for (const waypoint of program) {
    steps += distanceTo(point, waypoint);
    point = waypoint;
  }
  return steps;
}

export function part1(input: string[]): number {
  return totalDistance(getOrThrow(input[0]));
}

export function part2(input: string[]): number {
  return totalDistance(rearrange(getOrThrow(input[0])));
}
