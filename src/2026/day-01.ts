/** Counts each ID (blank lines skipped) and returns [id, count] pairs, most common first. */
function idsByCount(input: string[]): [string, number][] {
  const heatMap = new Map<string, number>();
  for (const id of input.filter((l) => l !== '')) {
    heatMap.set(id, (heatMap.get(id) ?? 0) + 1);
  }
  return [...heatMap].sort((a, b) => b[1] - a[1]);
}

function productOfIds(entries: [string, number][]): number {
  return entries.reduce((product, [id]) => product * Number(id), 1);
}

export function part1(input: string[]): number {
  return productOfIds(idsByCount(input).slice(0, 3));
}

export function part2(input: string[]): number {
  return productOfIds(idsByCount(input).slice(-3));
}
