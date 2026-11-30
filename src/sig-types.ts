// Each Siwa and Giza stage has one signature system that no other stage
// uses. The static map stays in the ASCII rows; the moving parts of the
// signature are authored here, in tile coordinates, next to the map.

/** Grove: a date bunch hanging at (col,row) falls every `period` s. */
export interface DateBunch {
  col: number;
  row: number;
  period: number;
  phase: number;
}
/** Salt lake: knee-deep brine between c0..c1; its surface sits on `row`. */
export interface Pool {
  c0: number;
  c1: number;
  row: number;
}
/** Shali: a cracked ceiling lump that drops once when you pass below. */
export interface Crack {
  col: number;
  row: number;
}
/** Shali: the old town collapses behind you from `from` to `to` (cols). */
export interface Escape {
  trigger: number;
  from: number;
  to: number;
  speed: number;
}
/** Plateau: a boulder released at `trigger` rolls from `from` to `to`. */
export interface Chase {
  trigger: number;
  from: number;
  to: number;
  speed: number;
}
/** Valley: keys (on the floor, or carried by a mummy), sealed doors and
 * braziers that refuel the torch. */
export interface Door {
  col: number;
  row0: number;
  row1: number;
}
export interface KeySpot {
  col: number;
  row: number;
  /** Carried by the mummy standing here: it drops when you beat it. */
  carrier?: boolean;
}
/** Gallery: 2×2 stone blocks, plates (2 wide, on the floor row `row`)
 * and gates that open while their plates are pressed (+hold ms after). */
export interface Block {
  col: number;
  row: number;
}
export interface Plate {
  col: number;
  row: number;
}
export interface Gate {
  col: number;
  row0: number;
  row1: number;
  plates: number[];
  hold: number;
}

export type Sig =
  | { kind: 'grove'; dates: DateBunch[]; tall: [number, number][] }
  | { kind: 'salt'; pools: Pool[] }
  | { kind: 'shali'; cracks: Crack[]; escape: Escape }
  | { kind: 'qibli'; tail: [number, number][] }
  | { kind: 'plateau'; chases: Chase[]; alcoves: [number, number][] }
  | {
      kind: 'valley';
      keys: KeySpot[];
      doors: Door[];
      /** Seconds a full torch lasts. */
      torch: number;
      /** The draught that blows the torch out, and where it burns faster. */
      draft: number;
      fast: number;
    }
  | { kind: 'gallery'; blocks: Block[]; plates: Plate[]; gates: Gate[] }
  | { kind: 'horizon'; route: [number, number][] };

/** A tiny map painter for hand-made stages. */
export class Sheet {
  cells: string[][];
  constructor(
    public w: number,
    public h: number,
  ) {
    this.cells = Array.from({ length: h }, () => Array(w).fill('.'));
  }
  put(x: number, y: number, ch: string) {
    if (y >= 0 && y < this.h && x >= 0 && x < this.w) this.cells[y][x] = ch;
  }
  at(x: number, y: number) {
    return this.cells[y]?.[x] ?? '#';
  }
  run(a: number, b: number, y: number, ch: string) {
    for (let x = a; x <= b; x++) this.put(x, y, ch);
  }
  rect(x0: number, y0: number, x1: number, y1: number, ch = '#') {
    for (let y = y0; y <= y1; y++) this.run(x0, x1, y, ch);
  }
  /** Writes a string left to right; spaces leave the cell alone. */
  text(x: number, y: number, s: string) {
    [...s].forEach((ch, i) => ch !== ' ' && this.put(x + i, y, ch));
  }
  /** Vertical string, top to bottom. */
  col(x: number, y: number, s: string) {
    [...s].forEach((ch, i) => ch !== ' ' && this.put(x, y + i, ch));
  }
  rows() {
    return this.cells.map((r) => r.join(''));
  }
}
