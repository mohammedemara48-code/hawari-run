import { describe, it, expect } from 'vitest';
import { MOVERS, parseLevel, SOLID } from '../src/level-parse';

const open = (l: ReturnType<typeof parseLevel>, c: number) =>
  !SOLID.has(l.at(c, 13)) && !SOLID.has(l.at(c, 14));

describe('Salt lake: crust, brine and ferries', () => {
  it('every open gap is a fair jump or a ferry crossing', () => {
    const l = parseLevel(29);
    const gaps: [number, number][] = [];
    let start = -1;
    for (let c = l.start.col; c <= l.exit.col; c++) {
      if (open(l, c)) {
        if (start < 0) start = c;
      } else if (start >= 0) {
        gaps.push([start, c - 1]);
        start = -1;
      }
    }
    const span = MOVERS.plank.range + MOVERS.plank.width;
    let ferries = 0;
    for (const [a, b] of gaps) {
      const ferry = l.planks.some(
        (p) => p.row === 13 && p.col <= a + 1 && p.col + span >= b,
      );
      if (ferry) ferries++;
      else expect(b - a + 1, `gap ${a}-${b}`).toBeLessThanOrEqual(5);
    }
    expect(ferries).toBeGreaterThanOrEqual(2);
  });

  it('wades through brine pools that sit on firm ground', () => {
    const l = parseLevel(29);
    const sig = l.meta.sig;
    expect(sig?.kind).toBe('salt');
    if (sig?.kind !== 'salt') return;
    expect(sig.pools.length).toBeGreaterThanOrEqual(5);
    for (const p of sig.pools)
      for (let c = p.c0; c <= p.c1; c++) {
        expect(l.at(c, p.row)).toBe('.');
        expect(SOLID.has(l.at(c, p.row + 1))).toBe(true);
      }
  });

  it('keeps slippery crust, optional mirages, secret and checkpoint', () => {
    const l = parseLevel(29);
    const all = l.meta.rows.join('');
    expect(all.split('ل').length).toBeGreaterThan(100);
    expect(all).toContain('غ');
    expect(all).toContain('G');
    expect(l.checkpoint).toBeTruthy();
  });
});
