import { describe, it, expect } from 'vitest';
// @ts-expect-error Node runtime types are not part of the game's DOM config.
import { createHash } from 'node:crypto';
import { LEVELS } from '../src/level-data';
import baseline from './fixtures/pilot-baseline.json';
import { parseLevel } from '../src/level-parse';
describe('three-level pilot scope and restoration layout', () => {
  it('keeps44stable IDs and tracks; only pilot maps and the approved Salt Mirage repair differ', () => {
    expect(LEVELS).toHaveLength(44);
    LEVELS.forEach((l, i) => {
      expect(l.id).toBe(baseline[i].id);
      expect(l.track).toBe(baseline[i].track);
      if (![0, 28, 29, 30, 31, 32, 33, 34, 35].includes(i))
        expect(
          createHash('sha256').update(JSON.stringify(l)).digest('hex'),
        ).toBe(baseline[i].hash);
    });
  });
  for (const [i, width] of [
    [0, 300],
    [28, 460],
    [32, 440],
  ])
    it(`level${i + 1} has one safe middle checkpoint`, () => {
      const l = parseLevel(i);
      expect(l.cols).toBe(width);
      const cp = l.checkpoint!;
      expect(cp).toBeTruthy();
      const ratio = (cp.col - l.start.col) / (l.exit.col - l.start.col);
      expect(ratio).toBeGreaterThan(0.45);
      expect(ratio).toBeLessThan(0.6);
      expect(l.at(cp.col, cp.row + 1)).toBe('#');
      expect(LEVELS[i].rows.join('').split('c')).toHaveLength(2);
    });
  it('puts the horizon prism puzzle on the summit, past the checkpoint', () => {
    const l = parseLevel(35),
      p = l.meta.landmark!;
    const floor = l.boss!.row + 1;
    for (const col of p.stations) expect(l.at(col, floor)).toBe('#');
    expect(p.stations[0]).toBeGreaterThan(l.checkpoint!.col);
    expect(l.rows).toBeGreaterThan(40);
  });
});
