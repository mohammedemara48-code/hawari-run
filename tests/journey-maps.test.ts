import { describe, it, expect } from 'vitest';
import { LEVELS } from '../src/level-data';
import { FERRY_BANK } from '../src/journey-maps';

// Old widths before the long Siwa and Giza journeys.
const OLD: Record<string, number> = {
  grove: 380,
  saltlake: 210,
  shali: 190,
  qibli: 220,
  'giza-plateau': 340,
  'giza-valley': 210,
  'giza-gallery': 240,
  'giza-horizon': 270,
};
const WALKERS = '56b';

describe('long Siwa and Giza journeys', () => {
  it('every stage is about one and a half to two times as long', () => {
    for (const [id, old] of Object.entries(OLD)) {
      const l = LEVELS.find((x) => x.id === id)!;
      const w = l.rows[0].length;
      expect(w / old, id).toBeGreaterThanOrEqual(1.45);
      expect(w / old, id).toBeLessThanOrEqual(2.05);
      // More stage, more clock.
      expect(l.time, id).toBeGreaterThanOrEqual(320);
    }
  });

  it('Giza slabs have quiet banks: no walker or cobra where you wait or land', () => {
    for (const id of Object.keys(OLD).filter((k) => k.startsWith('giza'))) {
      const rows = LEVELS.find((x) => x.id === id)!.rows;
      const floor = rows.length - 2,
        walk = floor - 1;
      for (let x = 0; x < rows[0].length; x++) {
        if (rows[floor][x] !== 'M') continue;
        for (let c = x - FERRY_BANK - 10; c <= x + 4 + FERRY_BANK + 1; c++)
          for (let r = 0; r <= walk; r++) {
            const ch = rows[r][c];
            expect(
              WALKERS.includes(ch),
              `${id} walker at ${c} by slab ${x}`,
            ).toBe(false);
          }
        for (let c = x - 12; c <= x + 16; c++)
          expect(rows[walk][c], `${id} cobra at ${c} by slab ${x}`).not.toBe(
            '7',
          );
        // Kerbs fence the banks off.
        expect(rows[walk][x - FERRY_BANK - 2]).toBe('#');
        expect(rows[walk][x + 5 + FERRY_BANK]).toBe('#');
      }
    }
  });

  it('every Giza stage starts with a food box and a chili box', () => {
    for (const id of Object.keys(OLD).filter((k) => k.startsWith('giza'))) {
      const rows = LEVELS.find((x) => x.id === id)!.rows;
      const start = rows.map((r) => r.slice(0, 16)).join('');
      expect(start, id).toContain('F');
      expect(start, id).toContain('C');
    }
  });
});
