export function instructionColors(barcode: string, period: number, offset: number): string {
  let colors = '';
  for (let i = offset; i < barcode.length; i += period) {
    colors += barcode.charAt(i);
  }
  return colors;
}

export function isConsistent(colors: string): boolean {
  return new Set(colors.split('').filter((c) => c !== '?')).size <= 1;
}

export function fitsPeriod(barcode: string, period: number): boolean {
  for (let offset = 0; offset < period; offset++) {
    if (!isConsistent(instructionColors(barcode, period, offset))) {
      return false;
    }
  }
  return true;
}

export function fewestInstructions(barcode: string): number {
  for (let period = 1; period <= barcode.length; period++) {
    if (fitsPeriod(barcode, period)) {
      return period;
    }
  }
  throw new Error('unreachable');
}

export function part1(input: string[]): number {
  return input
    .filter((line) => line.trim() !== '')
    .reduce((sum, barcode) => sum + fewestInstructions(barcode), 0);
}

export function part2(input: string[]): number {
  return fewestInstructions(input.join(''));
}
