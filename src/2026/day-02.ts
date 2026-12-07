import { getOrThrow } from '../utils/index.js';

const WAYPOINTS = ['r', 'o', 'y', 'g', 'b', 'v'];

export function distanceTo(from: string, to: string): number {
  let steps = 1;
  let index = WAYPOINTS.indexOf(from) + 1;
  while (WAYPOINTS.at(index % 6) !== to) {
    index++;
    steps++;
  }

  return steps;
}

export function rearrange(program: string): string {
  let newProgram = '';
  for (const point of ['r', 'v', 'b', 'g', 'y', 'o']) {
    newProgram = newProgram.concat(...program.split('').filter((p) => p === point));
  }
  return newProgram;
}

export function part1(input: string[]): number {
  let steps = 0;
  let point = 'r';

  for (const waypoint of getOrThrow(input[0])) {
    const distance = distanceTo(point, waypoint);
    steps = steps + distance;
    point = waypoint;
  }
  return steps;
}

export function part2(input: string[]): number {
  let steps = 0;
  let point = 'r';
  const optimized = rearrange(getOrThrow(input[0]));
  for (const waypoint of optimized) {
    const distance = distanceTo(point, waypoint);
    steps = steps + distance;
    point = waypoint;
  }
  return steps;
}
