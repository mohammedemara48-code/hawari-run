// Longer Siwa and Giza journeys. Each stage keeps its authored map and gets
// new sections spliced in, so the old beats stay where players know them and
// the new ones add rhythm: a safe look, a test, then a mix, with a harder
// optional route above for coins. All coordinates are tiles.
import { expandPilot } from './pilot-maps';

export type Insert = { at: number; width: number };
type G = ReturnType<typeof expandPilot> & {
  text: (x: number, y: number, s: string) => void;
  rect: (x0: number, y0: number, x1: number, y1: number, ch?: string) => void;
};

/** Where an old column lands after the inserts. */
export const shiftCol = (inserts: Insert[]) => (x: number) =>
  x + inserts.reduce((n, p) => n + (x >= p.at ? p.width : 0), 0);

/** Splice the inserts in and hand back a painter keyed to each insert's
 * first new column. */
export function splice(rows: string[], inserts: Insert[]) {
  const base = expandPilot(rows, inserts);
  // Spaces are skipped so a coin line can overlay.
  const g: G = Object.assign(base, {
    text: (x: number, y: number, s: string) =>
      [...s].forEach((ch, i) => ch !== ' ' && base.put(x + i, y, ch)),
    rect: (x0: number, y0: number, x1: number, y1: number, ch = '#') => {
      for (let y = y0; y <= y1; y++) base.run(x0, x1, y, ch);
    },
  });
  const to = shiftCol(inserts);
  // New column x0 of insert i is where the old column `at` used to start,
  // minus its own width.
  const starts = inserts.map((p) => to(p.at) - p.width);
  return { g, starts, to };
}

/* ─────────────── Siwa (15 rows: floor 13-14, walk row 12) ─────────────── */
const S = { floor: 13, walk: 12 };
const sFloor = (g: G, a: number, b: number, ch = '#') => {
  g.run(a, b, S.floor, ch);
  g.run(a, b, S.floor + 1, ch);
};
const sPit = (g: G, a: number, b: number) => {
  g.run(a, b, S.floor, '.');
  g.run(a, b, S.floor + 1, '.');
  g.run(a, b, 10, 'o');
};
/** A spring under a palm: water and shade in one stop. */
const oasis = (g: G, x: number) => {
  g.put(x, S.walk, 'ع');
  g.put(x, 10, 'ش');
};
/** A sandstone tooth h tiles high with a coin arc over it. */
const tooth = (g: G, x: number, h: number, ch = '#') => {
  for (let r = 0; r < h; r++) g.put(x, S.walk - r, ch);
  g.put(x - 1, S.walk - h - 1, 'o');
  g.put(x, S.walk - h - 2, 'o');
  g.put(x + 1, S.walk - h - 1, 'o');
};
/** A ferry crossing on the salt: the pan sits at x, open brine for 5 tiles. */
const ferry = (g: G, x: number) => {
  g.run(x, x + 4, S.floor, '.');
  g.run(x, x + 4, S.floor + 1, '.');
  g.put(x, S.floor, 'M');
};

export const GROVE_INSERTS: Insert[] = [
  { at: 134, width: 90 },
  { at: 292, width: 90 },
];
/** بستان سيوة: a sun gauntlet before the flag, a broken grove after it. */
export function groveLong(rows: string[]) {
  const {
    g,
    starts: [a, b],
  } = splice(rows, GROVE_INSERTS);
  // ── A: the sun gauntlet. Rest under a palm, read the sink, then hop the
  // rocks with a scorpion waiting on the far bank. The high road over the
  // palms carries the coins but has no water.
  sFloor(g, a, a + 89);
  oasis(g, a + 3);
  g.run(a + 7, a + 9, 9, 'B');
  g.put(a + 8, 9, '?');
  g.run(a + 13, a + 34, S.floor, 'س');
  g.run(a + 13, a + 34, S.floor + 1, 'س');
  tooth(g, a + 19, 2);
  tooth(g, a + 28, 2);
  g.run(a + 15, a + 21, 8, '-');
  g.run(a + 23, a + 31, 6, '-');
  g.run(a + 24, a + 30, 5, 'o');
  g.put(a + 27, 4, 'ش');
  g.put(a + 39, S.walk, 'ق');
  oasis(g, a + 44);
  // Rising terrace: a cobra coiled on the low road, a ledge over it.
  g.run(a + 50, a + 52, S.walk, '#');
  g.run(a + 53, a + 55, S.walk, '#');
  g.run(a + 53, a + 55, S.walk - 1, '#');
  g.run(a + 51, a + 55, S.walk - 3, 'o');
  g.run(a + 57, a + 66, 9, '-');
  g.run(a + 58, a + 65, 8, 'o');
  g.put(a + 63, S.walk, '7');
  g.put(a + 72, S.walk, 'ق');
  g.run(a + 75, a + 77, 9, 'B');
  g.put(a + 76, 9, '?');
  oasis(g, a + 81);
  g.put(a + 87, S.walk, 'ق');
  // ── B: the broken grove after the flag. Two short pits, a rock, then a
  // crumbling ladder with two scorpions pacing under it, a cobra by the
  // ledge, and a last sink stretch before the old orchard.
  sFloor(g, b, b + 89);
  g.run(b + 2, b + 4, 9, 'B');
  g.put(b + 3, 9, '?');
  sPit(g, b + 9, b + 11);
  sPit(g, b + 16, b + 18);
  tooth(g, b + 24, 2);
  oasis(g, b + 29);
  g.run(b + 33, b + 40, 10, 'X');
  g.run(b + 42, b + 48, 7, 'X');
  g.run(b + 43, b + 47, 6, 'o');
  g.put(b + 46, 3, '?');
  g.put(b + 36, S.walk, 'ق');
  g.put(b + 47, S.walk, 'ق');
  g.run(b + 54, b + 62, 9, '-');
  g.run(b + 55, b + 61, 8, 'o');
  g.put(b + 58, S.walk, '7');
  g.run(b + 65, b + 78, S.floor, 'س');
  g.run(b + 65, b + 78, S.floor + 1, 'س');
  g.text(b + 66, 11, 'o o o o o o o');
  oasis(g, b + 82);
  g.put(b + 87, S.walk, 'ق');
  return g.rows();
}

export const SALT_INSERTS: Insert[] = [
  { at: 70, width: 80 },
  { at: 172, width: 90 },
];
/** سراب الملح: two more ferry crossings and glare walks between them. */
export function saltLong(rows: string[]) {
  const {
    g,
    starts: [a, b],
  } = splice(rows, SALT_INSERTS);
  // ── A: a pan crossing with a mirage balcony, guards on the far crust,
  // salt pillars to hop with a cobra between, then a second pan.
  sFloor(g, a, a + 79, 'ل');
  g.put(a + 4, S.walk, 'ع');
  ferry(g, a + 10);
  g.run(a + 10, a + 15, 9, 'غ');
  g.run(a + 10, a + 15, 8, 'o');
  g.put(a + 24, S.walk, 'ق');
  g.run(a + 28, a + 30, 9, 'B');
  g.put(a + 29, 9, '?');
  tooth(g, a + 36, 2, 'ل');
  g.put(a + 40, S.walk, 'ع');
  tooth(g, a + 44, 3, 'ل');
  ferry(g, a + 54);
  g.put(a + 63, 10, 'ش');
  g.put(a + 63, S.walk, 'ع');
  g.put(a + 69, S.walk, '7');
  // ── B: the last shore stretches out: a pan, a salt stair with a cobra
  // behind it, a last pan, then a guarded run to the old final shore.
  sFloor(g, b, b + 89, 'ل');
  g.run(b + 5, b + 7, 9, 'B');
  g.put(b + 6, 9, '?');
  ferry(g, b + 12);
  g.put(b + 24, S.walk, '7');
  g.put(b + 29, S.walk, 'ع');
  g.put(b + 29, 10, 'ش');
  g.put(b + 34, S.walk, 'ق');
  tooth(g, b + 38, 1, 'ل');
  tooth(g, b + 40, 2, 'ل');
  tooth(g, b + 42, 3, 'ل');
  g.run(b + 43, b + 48, 7, 'غ');
  g.run(b + 44, b + 48, 6, 'o');
  ferry(g, b + 54);
  g.put(b + 64, S.walk, 'ق');
  g.run(b + 67, b + 69, 9, 'B');
  g.put(b + 68, 9, '?');
  g.put(b + 74, S.walk, 'ع');
  g.put(b + 82, S.walk, 'ق');
  return g.rows();
}

export const SHALI_INSERTS: Insert[] = [
  { at: 42, width: 70 },
  { at: 156, width: 80 },
];
/** قلعة شالي: a courtyard and tower before the old climb, battlements
 * and a crumbling stair after the bridge. */
export function shaliLong(rows: string[]) {
  const {
    g,
    starts: [a, b],
  } = splice(rows, SHALI_INSERTS);
  // ── A: a crumbling bridge over a sink courtyard, a tower to climb with
  // a roof for shade, an optional lift to a coin gallery, and guards.
  sFloor(g, a, a + 69);
  g.run(a + 4, a + 15, S.floor, 'س');
  g.run(a + 4, a + 15, S.floor + 1, 'س');
  g.run(a + 3, a + 16, 10, 'X');
  g.run(a + 5, a + 14, 9, 'o');
  g.run(a + 23, a + 26, 10, '-');
  g.rect(a + 27, 9, a + 29, 12, '#');
  g.run(a + 30, a + 38, 9, 'X');
  g.rect(a + 30, 3, a + 38, 4, '#');
  g.run(a + 31, a + 37, 8, 'o');
  g.rect(a + 41, 7, a + 47, 8, '#');
  g.put(a + 44, S.walk, 'ع');
  g.put(a + 50, S.walk, 'V');
  g.run(a + 52, a + 61, 7, '-');
  g.run(a + 53, a + 60, 6, 'o');
  g.put(a + 58, 3, '?');
  g.put(a + 54, S.walk, 'ق');
  g.put(a + 64, S.walk, '7');
  // ── B: battlements over a sink, shade under a roof, then a crumbling
  // stair with scorpions pacing below it.
  sFloor(g, b, b + 79);
  g.run(b + 4, b + 20, S.floor, 'س');
  g.run(b + 4, b + 20, S.floor + 1, 'س');
  g.run(b + 4, b + 20, 10, 'X');
  g.run(b + 6, b + 18, 9, 'o');
  g.rect(b + 24, 11, b + 27, 12, '#');
  g.put(b + 26, 10, 'ق');
  g.put(b + 34, S.walk, '7');
  g.rect(b + 38, 5, b + 46, 7, '#');
  g.put(b + 42, S.walk, 'ع');
  g.run(b + 50, b + 54, 10, 'X');
  g.run(b + 56, b + 62, 7, 'X');
  g.run(b + 57, b + 61, 6, 'o');
  g.put(b + 60, 3, '?');
  g.put(b + 53, S.walk, 'ق');
  g.put(b + 64, S.walk, 'ق');
  g.run(b + 68, b + 75, S.floor, 'س');
  g.run(b + 68, b + 75, S.floor + 1, 'س');
  g.text(b + 68, 11, 'o o o o');
  return g.rows();
}

export const QIBLI_INSERTS: Insert[] = [
  { at: 70, width: 60 },
  { at: 116, width: 50 },
];
/** كثبان القِبْلي: a longer board run and a longer walk into the storm. */
export function qibliLong(rows: string[]) {
  const {
    g,
    starts: [a, b],
  } = splice(rows, QIBLI_INSERTS);
  // ── A: more dune on the board. Teeth and mouths alternate, never closer
  // than ten tiles, and a double beat (tooth then mouth) near the end.
  sFloor(g, a, a + 59, 'س');
  for (const x of [a + 4, a + 16, a + 28, a + 40]) g.text(x, 9, 'ooo');
  tooth(g, a + 10, 2);
  tooth(g, a + 34, 2);
  tooth(g, a + 50, 2);
  for (const x of [a + 22, a + 44, a + 57]) {
    g.run(x, x + 1, S.floor, '.');
    g.run(x, x + 1, S.floor + 1, '.');
    g.text(x - 2, 9, 'oooo');
  }
  g.put(a + 28, 10, 'ش');
  // ── B: deeper into the storm: lanterns light the way, two scorpions in
  // the dust, a spring, a rock to hop and blocks with coins.
  sFloor(g, b, b + 49);
  g.put(b + 4, S.walk, 'L');
  g.put(b + 10, S.walk, 'ق');
  g.run(b + 14, b + 16, 9, 'B');
  g.put(b + 15, 9, '?');
  g.put(b + 20, S.walk, 'ع');
  g.put(b + 24, S.walk, 'L');
  g.put(b + 30, S.walk, 'ق');
  tooth(g, b + 36, 2);
  g.put(b + 44, S.walk, 'L');
  return g.rows();
}

/* ─────────────── Giza (17 rows: floor 15-16, walk row 14) ─────────────── */
const Z = { floor: 15, walk: 14 };
const zFloor = (g: G, a: number, b: number) => {
  g.run(a, b, Z.floor, '#');
  g.run(a, b, Z.floor + 1, '#');
};
const zPit = (g: G, a: number, b: number) => {
  g.run(a, b, Z.floor, '.');
  g.run(a, b, Z.floor + 1, '.');
  g.run(a, b, 12, 'o');
};
const zLedge = (g: G, x: number, y: number, w: number) => {
  g.run(x, x + w - 1, y, '-');
  g.run(x + 1, x + w - 2, y - 1, 'o');
};
const zStack = (g: G, x: number, w: number, h: number) => {
  for (let r = 0; r < h; r++) g.run(x, x + w - 1, Z.walk - r, '#');
  g.run(x, x + w - 1, Z.walk - h, 'o');
};
const zRow = (g: G, x: number, y: number, pattern: string) =>
  [...pattern].forEach((c, i) => g.put(x + i, y, c));
/** A wide gap crossed on a sliding stone slab that waits at each bank,
 * like Siwa's salt pans (the slab sits at x, open gap x..x+4). Two low
 * kerbs fence off a quiet bank on each side, so a wandering scarab or
 * mummy can't come and stand where you wait or where you step off. */
const zFerry = (g: G, x: number) => {
  g.run(x, x + 4, Z.floor, '.');
  g.run(x, x + 4, Z.floor + 1, '.');
  g.put(x, Z.floor, 'M');
  g.run(x + 1, x + 3, 11, 'o');
  for (const k of [x - FERRY_BANK - 2, x + 5 + FERRY_BANK]) {
    g.run(k, k + 1, Z.walk, '#');
    g.run(k, k + 1, Z.walk - 1, 'o');
  }
};
/** Clear floor kept on each side of a slab, inside the kerbs. */
export const FERRY_BANK = 9;
/** Optional lift up to a coin shelf with a question block on top. */
const zLift = (g: G, x: number, shelf: number) => {
  g.put(x, Z.walk, 'V');
  zLedge(g, x + 2, 9, shelf);
  g.put(x + 2 + Math.floor(shelf / 2), 5, '?');
};
/** Every Giza stage opens with a chili box next to the food box. */
const tools = (g: G) => {
  g.put(12, 11, 'C');
};

export const PLATEAU_INSERTS: Insert[] = [
  { at: 140, width: 80 },
  { at: 244, width: 90 },
];
// Fairness rules for every section below: no enemy within nine tiles before
// a pit, no walker near a slab's banks (you wait there, and one you just
// passed would hop the kerb after you), and no cobra spitting at a lift or a
// slab you can't step off.
export function plateauLong(rows: string[]) {
  const {
    g,
    starts: [a, b],
  } = splice(rows, PLATEAU_INSERTS);
  tools(g);
  // ── A: the mummy hall. Blocks to bump, a mummy that shuffles toward you,
  // a pit, a step, a scarab, the first sliding slab, a lift to coins.
  zFloor(g, a, a + 79);
  zRow(g, a + 4, 10, 'B?B?B');
  g.put(a + 13, Z.walk, '6');
  zPit(g, a + 22, a + 24);
  zStack(g, a + 28, 2, 2);
  zFerry(g, a + 43);
  zLift(g, a + 61, 8);
  g.put(a + 67, Z.walk, '5');
  zStack(g, a + 71, 2, 1);
  zStack(g, a + 73, 2, 2);
  zPit(g, a + 76, a + 78);
  // ── B: the long colonnade. Pit, a mummy, blocks and a ledge road, a
  // slab, a plinth, two pits, then a lift with a mummy pacing under it.
  zFloor(g, b, b + 89);
  zPit(g, b + 6, b + 8);
  g.put(b + 15, Z.walk, '6');
  zRow(g, b + 18, 10, 'B?B?B');
  zLedge(g, b + 22, 11, 8);
  zFerry(g, b + 38);
  zStack(g, b + 47, 3, 2);
  zPit(g, b + 55, b + 57);
  zPit(g, b + 64, b + 66);
  zLift(g, b + 76, 9);
  g.put(b + 84, Z.walk, '6');
  return g.rows();
}

export const VALLEY_INSERTS: Insert[] = [
  { at: 98, width: 70 },
  { at: 170, width: 90 },
];
/** 34. Still the teaching stage: one new idea at a time, wide landings. */
export function valleyLong(rows: string[]) {
  const {
    g,
    starts: [a, b],
  } = splice(rows, VALLEY_INSERTS);
  tools(g);
  // ── A: meet the mummy alone, then steps, then the sliding slab alone.
  zFloor(g, a, a + 69);
  g.put(a + 8, Z.walk, '5');
  zRow(g, a + 12, 10, 'B?B');
  zPit(g, a + 22, a + 24);
  g.put(a + 31, Z.walk, '6');
  zStack(g, a + 36, 2, 1);
  zStack(g, a + 38, 2, 2);
  zFerry(g, a + 53);
  zRow(g, a + 61, 10, 'B?B');
  // ── B: mix: a ledge over a pit, a scarab, blocks, a mummy, a slab, a
  // cobra, a stair to a pit, and an optional lift to coins.
  zFloor(g, b, b + 89);
  g.put(b + 6, Z.walk, 'b');
  zPit(g, b + 16, b + 18);
  zLedge(g, b + 15, 11, 5);
  zRow(g, b + 26, 10, 'B?B?B');
  zFerry(g, b + 42);
  g.put(b + 59, Z.walk, '6');
  zStack(g, b + 64, 2, 1);
  zStack(g, b + 66, 2, 2);
  zPit(g, b + 70, b + 72);
  zLift(g, b + 77, 8);
  return g.rows();
}

export const GALLERY_INSERTS: Insert[] = [
  { at: 70, width: 80 },
  { at: 200, width: 90 },
];
/** 35. Develop: the same pieces closer together, with a choice of roads. */
export function galleryLong(rows: string[]) {
  const {
    g,
    starts: [a, b],
  } = splice(rows, GALLERY_INSERTS);
  tools(g);
  // ── A: a staircase gallery: rising stacks over a shaft, a scarab, a
  // slab, two mummies, and a lift to the upper gallery.
  zFloor(g, a, a + 79);
  zStack(g, a + 4, 2, 1);
  zStack(g, a + 6, 2, 2);
  zPit(g, a + 9, a + 10);
  zStack(g, a + 11, 3, 2);
  zFerry(g, a + 31);
  zRow(g, a + 40, 10, 'B?B?B');
  zLift(g, a + 47, 10);
  g.put(a + 52, Z.walk, '6');
  zPit(g, a + 64, a + 66);
  g.put(a + 72, Z.walk, 'b');
  // ── B: after the flag: double pits, a plinth, a slab, a ledge road over
  // a scarab and a bug, a mummy and a last stair to a pit.
  zFloor(g, b, b + 89);
  zPit(g, b + 6, b + 8);
  zPit(g, b + 13, b + 15);
  zStack(g, b + 28, 3, 2);
  zFerry(g, b + 37);
  zLedge(g, b + 48, 11, 12);
  g.put(b + 55, Z.walk, '5');
  g.put(b + 60, Z.walk, 'b');
  zRow(g, b + 64, 10, 'B?B');
  g.put(b + 70, Z.walk, '6');
  zStack(g, b + 76, 2, 1);
  zStack(g, b + 78, 2, 2);
  zStack(g, b + 80, 2, 3);
  zPit(g, b + 85, b + 87);
  return g.rows();
}

export const HORIZON_INSERTS: Insert[] = [
  { at: 60, width: 80 },
  { at: 140, width: 80 },
];
/** 36. Test: everything the city taught, before the prism scarab. */
export function horizonLong(rows: string[]) {
  const {
    g,
    starts: [a, b],
  } = splice(rows, HORIZON_INSERTS);
  tools(g);
  // ── A: a fast rhythm — pit, enemy, stack — a slab, a mummy, blocks,
  // and a lift to a shelf over a cobra.
  zFloor(g, a, a + 79);
  zPit(g, a + 5, a + 7);
  g.put(a + 13, Z.walk, '5');
  zStack(g, a + 19, 3, 2);
  zFerry(g, a + 36);
  zRow(g, a + 44, 10, 'B?B?B');
  g.put(a + 53, Z.walk, '6');
  zLift(g, a + 58, 8);
  zPit(g, a + 71, a + 73);
  // ── B: the last colonnade: two pits, a plinth, a slab, a mummy, a
  // ledge road over two scarabs, then a stair.
  zFloor(g, b, b + 79);
  zPit(g, b + 4, b + 6);
  zPit(g, b + 12, b + 14);
  zStack(g, b + 20, 3, 2);
  zFerry(g, b + 30);
  g.put(b + 48, Z.walk, '6');
  zLedge(g, b + 52, 11, 14);
  g.put(b + 56, Z.walk, '5');
  g.put(b + 63, Z.walk, '5');
  zRow(g, b + 67, 10, 'B?B');
  zStack(g, b + 74, 2, 1);
  zStack(g, b + 76, 2, 2);
  return g.rows();
}
