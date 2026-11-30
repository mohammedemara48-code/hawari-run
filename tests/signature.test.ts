import { describe, it, expect } from 'vitest';
import { LEVELS } from '../src/level-data';
import { parseLevel } from '../src/level-parse';
import { onSurface, reach } from './level-graph';

const SIG = [28, 29, 30, 31, 32, 33, 34, 35];

describe('Siwa and Giza signature stages', () => {
  it('gives each of the eight stages its own signature system', () => {
    const kinds = SIG.map((i) => LEVELS[i].sig?.kind);
    expect(kinds.every(Boolean)).toBe(true);
    expect(new Set(kinds).size).toBe(8);
  });

  it('never builds length out of repeated chunks', () => {
    const W = 16;
    for (const i of SIG) {
      const l = parseLevel(i);
      const cols: string[] = [];
      for (let c = 0; c < l.cols; c++) {
        let s = '';
        for (let r = 0; r < l.rows; r++) s += l.at(c, r);
        cols.push(s);
      }
      const seen = new Map<string, number>();
      for (let c = 0; c + W <= l.cols; c++) {
        const win = cols.slice(c, c + W).join('|');
        const features = win.replace(/[.#لس|]/g, '').length;
        if (features < 6) continue;
        const prev = seen.get(win);
        if (prev !== undefined && c - prev >= W)
          expect.fail(`${LEVELS[i].id}: cols ${c} repeat cols ${prev}`);
        if (prev === undefined) seen.set(win, c);
      }
    }
  });

  it('has no dead-end wells: every reachable floor leads on to the exit', () => {
    for (const i of SIG) {
      const l = parseLevel(i);
      const { S, seen } = reach(l);
      for (const k of seen) {
        const s = S[k];
        // Crumbling crate tops are only passing footholds.
        if (l.at(s.c0, s.row) === 'X') continue;
        const out = reach(l, k);
        expect(
          onSurface(out.S, out.seen, l.exit.col, l.exit.row, [1, 1]),
          `${LEVELS[i].id}: stuck on ${s.c0}-${s.c1}@${s.row}`,
        ).toBe(true);
      }
    }
  });

  it('wires each signature to authored map features', () => {
    for (const i of SIG) {
      const l = parseLevel(i),
        sig = l.meta.sig!;
      if (sig.kind === 'grove')
        expect(sig.dates.length).toBeGreaterThanOrEqual(8);
      if (sig.kind === 'shali') {
        expect(sig.cracks.length).toBeGreaterThanOrEqual(6);
        expect(sig.escape.to).toBeLessThanOrEqual(l.exit.col);
        expect(sig.escape.speed).toBeLessThan(157);
      }
      if (sig.kind === 'qibli') expect(l.wind.length).toBeGreaterThanOrEqual(5);
      if (sig.kind === 'plateau') {
        expect(sig.chases.length).toBeGreaterThanOrEqual(4);
        expect(sig.chases.some((c) => c.to < c.from)).toBe(true);
        // A boulder rolling at you always has a trench to duck into.
        for (const c of sig.chases.filter((c) => c.to < c.from))
          expect(sig.alcoves.some(([a]) => a > c.to && a < c.from)).toBe(true);
      }
      if (sig.kind === 'valley') {
        const loose = sig.keys.length;
        expect(loose).toBeGreaterThanOrEqual(sig.doors.length);
        expect(sig.keys.some((k) => k.carrier)).toBe(true);
        // Each door has a key before it.
        sig.doors.forEach((d, n) =>
          expect(
            sig.keys.filter((k) => k.col < d.col).length,
          ).toBeGreaterThanOrEqual(n + 1),
        );
      }
      if (sig.kind === 'gallery') {
        expect(sig.blocks.length).toBeGreaterThanOrEqual(5);
        for (const g of sig.gates)
          for (const p of g.plates)
            expect(sig.plates[p].col).toBeLessThan(g.col);
      }
      if (sig.kind === 'horizon') expect(l.rows).toBeGreaterThan(40);
    }
  });
});
