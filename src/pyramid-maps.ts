// Giza, hand-made. One signature per stage, taught → developed → twisted →
// pushed to a climax:
//   حافة الهضبة       a boulder chase (and once, a boulder rolling at you)
//   طريق معبد الوادي  a dark temple: your torch burns down, braziers refuel
//                     it, keys open sealed doors, some keys ride on mummies
//   الممر الصاعد      stone blocks you push onto pressure plates
//   ساحة الأفق        a vertical climb up the pyramid face to the summit duel
import { Sheet, type Sig } from './sig-types';

/* ───────────── 33 حافة الهضبة ───────────── */
// 17 rows: floor rows 15-16, the hero walks on row 14.
export function plateauChase(): { rows: string[]; sig: Sig } {
  const g = new Sheet(440, 17);
  const pit = (a: number, b: number) => g.rect(a, 15, b, 16, '.');
  const block = (a: number, b: number, top: number) => g.rect(a, top, b, 14);
  g.rect(0, 15, 439, 16);
  g.put(3, 14, 'P');
  g.put(9, 11, 'F');
  g.put(13, 11, 'C');

  // ── 1. Teach. The ground shakes, a boulder comes over the rise behind
  // you: run. Nothing in the way but a low wall, and the boulder ends in
  // the pit you jump. A high ledge route tempts the greedy.
  block(50, 51, 13);
  g.text(49, 12, 'oooo');
  g.run(40, 45, 12, '-');
  g.run(47, 53, 9, '-');
  g.text(48, 8, 'ooooo');
  g.put(51, 6, 'G');
  pit(76, 79);
  g.text(76, 12, 'oooo');
  g.put(92, 14, '6');

  // ── 2. Develop. A longer roll, faster, over small pits, a scarab, a
  // hump of steps and a wall, into a chasm.
  pit(112, 114);
  g.put(124, 14, '5');
  block(132, 137, 13);
  block(138, 143, 11);
  g.text(139, 10, 'ooooo');
  block(144, 149, 13);
  pit(156, 158);
  block(166, 167, 13);
  g.put(176, 14, '5');
  pit(190, 194);
  g.text(189, 11, 'oo   oo');

  // ── 3. Twist. Raised ground with two trenches… then the boulder comes
  // from the front. Duck into a trench and let it roll over you.
  block(220, 300, 13);
  g.rect(248, 13, 250, 14, '.');
  g.rect(266, 13, 268, 14, '.');
  g.text(247, 10, 'oooo');
  g.text(265, 10, 'oooo');
  g.text(285, 9, 'B?B');
  g.put(206, 14, 'c');

  // ── 4. Climax. The big one, faster than you walk: up the steps, over
  // the gap, past the mummy, down and through to the last chasm.
  block(320, 325, 12);
  block(326, 345, 10);
  block(346, 349, 13);
  block(350, 360, 10);
  g.text(346, 7, 'oooo');
  block(361, 366, 12);
  g.text(372, 12, 'ooo');
  pit(380, 382);
  block(392, 393, 13);
  g.text(400, 12, 'ooo');
  pit(410, 412);
  pit(420, 424);
  g.text(419, 11, 'oo   oo');
  g.put(435, 14, 'E');
  return {
    rows: g.rows(),
    sig: {
      kind: 'plateau',
      chases: [
        { trigger: 30, from: 8, to: 77, speed: 118 },
        { trigger: 102, from: 84, to: 192, speed: 150 },
        { trigger: 236, from: 298, to: 192, speed: 150 },
        { trigger: 312, from: 292, to: 422, speed: 156 },
      ],
      alcoves: [
        [248, 250],
        [266, 268],
      ],
    },
  };
}

/* ───────────── 34 طريق معبد الوادي ───────────── */
export function valleyTemple(): { rows: string[]; sig: Sig } {
  const g = new Sheet(340, 17);
  const keys: Extract<Sig, { kind: 'valley' }>['keys'] = [];
  const doors: Extract<Sig, { kind: 'valley' }>['doors'] = [];
  const key = (col: number, carrier = false) =>
    keys.push({ col, row: 14, carrier });
  const door = (col: number) => doors.push({ col, row0: 8, row1: 14 });
  const dip = (a: number, b: number, d0: number, d1: number) => {
    g.rect(a, 13, b, 14);
    g.rect(d0, 13, d1, 14, '.');
  };
  g.rect(0, 15, 339, 16);
  // The temple roof starts after the sunlit forecourt and ends at the exit.
  g.rect(24, 0, 330, 7);
  g.put(3, 14, 'P');
  g.put(9, 11, 'F');
  g.put(13, 11, 'C');

  // ── 1. Teach. Into the dark: a brazier refuels the torch, a key on the
  // floor opens the first sealed door. A mummy and a pit in torchlight.
  g.put(30, 14, 'L');
  key(40);
  door(50);
  g.put(66, 14, '6');
  g.rect(74, 15, 76, 16, '.');
  g.text(74, 12, 'ooo');
  g.put(84, 14, 'L');

  // ── 2. Develop. A key down in a crypt dip, a door, a scarab, a brazier,
  // then a key carried by a mummy: beat it to take it.
  dip(100, 124, 110, 113);
  key(111);
  g.text(110, 12, 'oooo');
  door(128);
  g.put(136, 14, '5');
  g.put(140, 14, 'L');
  g.run(144, 148, 12, '-');
  g.put(146, 11, 'G');
  key(156, true);
  g.put(156, 14, '6');
  door(172);

  // ── 3. Twist. A draught from a shaft blows the torch out. Walk the dark
  // toward the brazier's glow; two mummies and a key wait in it.
  g.rect(188, 0, 192, 7, '.');
  g.put(204, 14, '6');
  key(212);
  g.put(220, 14, '6');
  g.put(232, 14, 'L');
  door(246);
  g.put(255, 14, 'c');

  // ── 4. Climax. The torch burns faster now. Three doors close together,
  // keys on the floor, in a dip and on a mummy.
  key(270);
  door(278);
  g.put(286, 14, '5');
  dip(288, 300, 292, 295);
  key(293);
  door(306);
  key(316, true);
  g.put(316, 14, '6');
  door(326);
  g.put(335, 14, 'E');
  return {
    rows: g.rows(),
    sig: { kind: 'valley', keys, doors, torch: 40, draft: 190, fast: 262 },
  };
}

/* ───────────── 35 الممر الصاعد ───────────── */
// Inside the pyramid: ceiling rows 0-3, a raised floor (surface row 13),
// sockets two deep (their plates sit on row 15).
export function galleryBlocks(): { rows: string[]; sig: Sig } {
  const g = new Sheet(340, 17);
  const blocks: Extract<Sig, { kind: 'gallery' }>['blocks'] = [];
  const plates: Extract<Sig, { kind: 'gallery' }>['plates'] = [];
  const gates: Extract<Sig, { kind: 'gallery' }>['gates'] = [];
  const block = (col: number, row = 11) => blocks.push({ col, row });
  const socket = (col: number) => {
    g.rect(col, 13, col + 1, 14, '.');
    plates.push({ col, row: 15 });
    return plates.length - 1;
  };
  const gate = (col: number, ps: number[], hold = 0) =>
    gates.push({ col, row0: 4, row1: 12, plates: ps, hold });
  g.rect(0, 0, 339, 3);
  g.rect(0, 13, 339, 16);
  g.put(3, 12, 'P');
  g.put(9, 9, 'F');
  g.put(13, 9, 'C');

  // ── 1. Teach. Push the block into the socket: the gate opens and stays
  // open. Then a socket with no block: stand in it and run before the
  // gate drops again.
  block(22);
  gate(44, [socket(30)]);
  g.text(30, 10, 'oo');
  gate(76, [socket(62)], 2600);
  g.text(64, 10, 'oooooooooo');

  // ── 2. Develop. One gate, two plates: the block holds one, you hold
  // the other and run. A scarab after it; a high ledge hides the lantern.
  block(96);
  const a = socket(104);
  const b = socket(116);
  gate(130, [a, b], 3000);
  g.put(140, 12, '5');
  g.run(149, 155, 10, '-');
  g.text(150, 9, 'ooooo');
  g.put(152, 7, 'G');
  g.put(170, 12, '6');

  // ── 3. Twist. The block starts up on a shelf: push it off the edge so
  // it drops into the socket below. Then a sprint plate for two gates
  // with a scarab between them.
  g.rect(192, 11, 195, 12);
  g.rect(196, 9, 199, 12);
  g.rect(200, 7, 213, 12);
  block(204, 5);
  g.text(201, 4, 'ooo');
  gate(228, [socket(214)]);
  const sprint = socket(236);
  gate(250, [sprint], 3800);
  g.put(256, 12, '5');
  gate(262, [sprint], 3800);
  g.put(270, 12, 'c');

  // ── 4. Climax. Two blocks in a row and a two-plate gate, the last
  // gate needs a block and you.
  block(280);
  gate(300, [socket(292)]);
  block(306);
  g.run(311, 313, 9, '-');
  g.text(311, 8, 'ooo');
  const c = socket(318);
  const d = socket(324);
  gate(330, [c, d], 2500);
  g.put(335, 12, 'E');
  return { rows: g.rows(), sig: { kind: 'gallery', blocks, plates, gates } };
}

/* ───────────── 36 ساحة الأفق ───────────── */
// 44 rows. The climb starts on the sand (rows 42-43) and ends on the summit
// (surface row 9, the hero walks on row 8), where the prism scarab waits.
export const HORIZON_PUZZLE = {
  stations: [122, 126, 130],
  gate: 144,
  target: [1, 3, 2],
};
export function horizonClimb(): { rows: string[]; sig: Sig } {
  const g = new Sheet(150, 44);
  g.rect(0, 42, 149, 43);
  g.put(3, 41, 'P');
  g.put(5, 38, 'F');
  g.put(8, 38, 'C');

  // ── 1. Teach. The bottom courses: big steps, one scarab.
  g.rect(12, 40, 149, 41);
  g.rect(17, 38, 149, 39);
  g.rect(22, 36, 149, 37);
  g.rect(27, 34, 149, 35);
  g.put(20, 37, '5');
  g.text(23, 33, 'ooo');

  // ── 2. Develop. The smooth casing: a workers' rope up the face, then
  // cracked casing steps and a cobra on the next course.
  g.rect(32, 24, 149, 33);
  g.col(31, 24, '%%%%%%%%%%');
  g.text(29, 22, 'oo');
  // A niche to the left of the rope hides the golden lantern.
  g.run(24, 28, 27, '-');
  g.put(25, 25, 'G');
  g.put(41, 23, 'X');
  g.put(42, 23, 'X');
  g.put(44, 22, 'X');
  g.put(45, 22, 'X');
  g.rect(46, 21, 149, 23);
  g.put(52, 20, '7');
  g.text(47, 18, 'ooo');

  // ── 3. Twist. A stone lift rides up the face; a scarab on the ledge.
  g.rect(57, 16, 149, 20);
  g.put(54, 20, 'V');
  g.text(58, 13, 'oooo');

  // ── 4. Climax. Overlapping steps up the face, always retryable: solid
  // at both ends, cracked casing in the middle. The scarab waits on the
  // summit, not on the only stairs.
  g.run(67, 70, 14, '#');
  g.run(70, 73, 12, '#');
  g.put(71, 12, 'X');
  g.put(72, 12, 'X');
  g.run(73, 76, 10, '#');
  g.rect(77, 9, 149, 15);
  g.put(94, 8, '5');
  g.put(86, 8, '6');
  g.text(80, 6, 'oooooo');
  g.put(104, 8, 'c');
  g.put(112, 4, '!');
  g.put(136, 8, 'Z');
  g.put(147, 8, 'E');
  return {
    rows: g.rows(),
    sig: {
      kind: 'horizon',
      route: [],
    },
  };
}
