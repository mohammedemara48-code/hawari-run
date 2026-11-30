// Siwa, hand-made. Each stage is built around one idea that no other stage
// uses, taught → developed → twisted → pushed to a climax:
//   بستان سيوة  palm crowns that bounce you, date bunches that fall on a beat
//   سراب الملح  slippery salt crust and knee-deep brine that drags your feet
//   قلعة شالي   a crumbling karshif town: floors give way, ceilings drop,
//               and the whole quarter collapses behind you at the end
//   كثبان القبلي headwind and tailwind gusts (each one warned), then the
//               sandboard and the storm arena
// 15 rows: the floor is rows 13-14 and the hero walks on row 12.
import { Sheet, type Sig } from './sig-types';

const ground = (g: Sheet, a: number, b: number) => g.rect(a, 13, b, 14, '#');
const pit = (g: Sheet, a: number, b: number) => g.rect(a, 13, b, 14, '.');
/** Spring with a shade palm a few steps on: the thirst rest stop. */
const oasis = (g: Sheet, x: number) => {
  g.put(x, 12, 'ع');
  g.put(x + 4, 12, 'ش');
};

/* ───────────── 29 بستان سيوة ───────────── */
export function grove(): { rows: string[]; sig: Sig } {
  const g = new Sheet(460, 15);
  const dates: Extract<Sig, { kind: 'grove' }>['dates'] = [];
  const tree = (col: number, row: number, period: number, phase: number) =>
    dates.push({ col, row, period, phase });
  const crown = (x: number, row: number) => g.run(x, x + 2, row, 'A');
  ground(g, 0, 459);
  g.put(3, 12, 'P');
  g.put(8, 9, 'F');
  g.put(12, 9, 'C');
  oasis(g, 17);
  g.text(24, 11, 'ooooo');

  // ── 1. Teach. One palm crown at the foot of a wall you cannot jump;
  // then one date palm on its own, a small hop, and two palms that take
  // turns, so the beat is easy to read.
  crown(32, 11);
  g.rect(37, 8, 46, 12);
  g.text(38, 7, 'ooooooo');
  tree(58, 7, 3, 0);
  g.text(56, 11, 'o o o');
  pit(g, 68, 71);
  g.text(68, 10, 'oooo');
  tree(80, 7, 2.8, 0);
  tree(86, 7, 2.8, 1.4);
  g.text(79, 11, 'oo    oo');
  oasis(g, 96);

  // ── 2. Develop. A pond too wide to jump: the crown in the middle is
  // the way over. A scorpion on the far bank, then a choice: bounce up
  // to the canopy walk (coins, no dates) or run the date row below.
  pit(g, 112, 124);
  crown(117, 13);
  g.text(116, 8, 'ooooo');
  g.put(134, 12, 'ق');
  crown(146, 11);
  g.run(151, 196, 6, '-');
  g.text(154, 5, 'oo  oo  oo  oo  oo  oo  oo');
  tree(160, 8, 3.2, 0);
  tree(168, 8, 3.2, 1.1);
  tree(176, 8, 3.2, 2.2);
  g.put(186, 12, 'ق');
  oasis(g, 204);
  g.put(214, 12, 'c');

  // ── 3. Twist. No ground at all: three crowns over a long gap, and a
  // bunch hangs right above the middle one. Then a cliff only a crown
  // can throw you up.
  pit(g, 224, 252);
  crown(229, 13);
  crown(237, 10);
  crown(245, 11);
  tree(238, 3, 3.4, 0.6);
  g.text(231, 6, 'ooo');
  g.text(239, 6, 'ooo');
  crown(261, 11);
  g.rect(266, 3, 275, 12);
  g.text(267, 2, 'oooooooo');
  // Down the far side in big steps, dates dropping on the stairs.
  g.rect(276, 6, 279, 12);
  g.rect(280, 9, 283, 12);
  tree(287, 6, 3, 0);
  tree(293, 6, 3, 1.5);
  oasis(g, 300);

  // ── 4. Climax. The oasis lake: crowns at different heights, an island
  // with its own date palm, and two bunches waiting over landing crowns.
  pit(g, 312, 332);
  crown(317, 13);
  crown(325, 9);
  g.put(326, 5, 'G');
  g.rect(333, 11, 340, 14);
  tree(337, 5, 3.2, 0);
  pit(g, 341, 369);
  crown(346, 12);
  crown(354, 10);
  tree(355, 4, 3.6, 1.8);
  crown(362, 11);
  g.text(349, 7, 'oo  oo  oo  oo');
  // The home run: two scorpions and a last pair of date palms.
  g.put(384, 12, 'ق');
  tree(392, 7, 2.6, 0);
  tree(400, 7, 2.6, 1.3);
  g.put(410, 12, 'ق');
  oasis(g, 420);
  g.text(430, 9, 'B?B');
  g.put(455, 12, 'E');
  return { rows: g.rows(), sig: { kind: 'grove', dates, tall: [[261, 263]] } };
}

/* ───────────── 30 سراب الملح ───────────── */
export function saltLake(): { rows: string[]; sig: Sig } {
  const g = new Sheet(380, 15);
  const pools: Extract<Sig, { kind: 'salt' }>['pools'] = [];
  /** Slippery crust on the top floor row. */
  const crust = (a: number, b: number) => g.run(a, b, 13, 'ل');
  /** Knee-deep brine: the floor drops one row and the water fills it. */
  const pool = (a: number, b: number) => {
    g.run(a, b, 13, '.');
    pools.push({ c0: a, c1: b, row: 13 });
  };
  /** Deep brine crossed on a floating salt pan. */
  const ferry = (x: number) => {
    pit(g, x, x + 4);
    g.put(x, 13, 'M');
  };
  ground(g, 0, 379);
  g.put(3, 12, 'P');
  g.put(8, 9, 'F');
  g.put(12, 9, 'C');
  oasis(g, 16);

  // ── 1. Teach. A crust run into a small gap (brake early!), the first
  // pool (slow, weak jump), and a rock you must climb out of the water
  // before you can jump.
  crust(24, 46);
  pit(g, 47, 49);
  g.text(46, 10, 'ooooo');
  crust(50, 62);
  pool(63, 70);
  g.text(64, 12, 'o  o  o');
  g.rect(82, 11, 83, 12);
  pool(84, 89);
  g.rect(92, 11, 93, 12);
  g.text(92, 10, 'oo');
  oasis(g, 100);

  // ── 2. Develop. Long crust runs between real gaps: land, slide, keep
  // control. Above, an optional mirage balcony (salt shows the real ones).
  crust(108, 121);
  pit(g, 122, 125);
  crust(126, 140);
  pit(g, 141, 145);
  crust(146, 160);
  g.run(126, 134, 10, 'غ');
  g.run(137, 147, 7, 'غ');
  g.text(127, 9, 'o o o o o');
  g.text(138, 6, 'o o o o o o');
  g.put(143, 4, 'G');
  g.put(166, 12, 'ق');
  oasis(g, 180);

  // ── 3. Twist. The brine becomes your brake: a long crust run-up over a
  // gap lands you in a pool that stops the slide before a rock. Then the
  // deep brine, crossed on floating pans.
  crust(190, 212);
  pit(g, 213, 217);
  g.text(211, 10, 'oo   oo');
  pool(218, 224);
  crust(225, 231);
  g.rect(233, 10, 234, 12);
  g.put(238, 12, 'c');
  ferry(244);
  g.text(244, 9, 'ooooo');
  pool(256, 264);
  g.text(257, 12, 'o o o o');
  ferry(270);
  oasis(g, 284);

  // ── 4. Climax. The salt flats sprint: crust, gap, pool, scorpion on
  // the crust, gap, pool, and home.
  crust(292, 310);
  pit(g, 311, 315);
  pool(316, 321);
  crust(322, 338);
  g.put(331, 12, 'ق');
  pit(g, 339, 342);
  crust(343, 352);
  pool(353, 358);
  g.put(366, 12, 'ق');
  g.text(368, 9, 'B?B');
  g.put(375, 12, 'E');
  return { rows: g.rows(), sig: { kind: 'salt', pools } };
}

/* ───────────── 31 قلعة شالي ───────────── */
export function shaliTown(): { rows: string[]; sig: Sig } {
  const g = new Sheet(340, 15);
  const cracks: Extract<Sig, { kind: 'shali' }>['cracks'] = [];
  const crack = (col: number, row: number) => cracks.push({ col, row });
  /** A karshif house you walk through: roof, two hanging lintels. */
  const house = (a: number, b: number, roof: number) => {
    g.rect(a, roof, b, roof + 1);
    // Lintels stop at row 9: the doorway stays three tiles tall, so a
    // grown بلبل walks through without ducking.
    g.rect(a, roof + 2, a, 9);
    g.rect(b, roof + 2, b, 9);
  };
  ground(g, 0, 339);
  g.put(3, 12, 'P');
  g.put(8, 9, 'F');
  g.put(12, 9, 'C');
  oasis(g, 16);

  // ── 1. Teach. A mud-brick bridge that gives way behind you; the first
  // house, whose ceiling drops a lump when you pass; stepping stones
  // that crumble.
  pit(g, 28, 33);
  g.run(28, 33, 13, 'X');
  g.text(28, 10, 'oooooo');
  house(40, 62, 7);
  crack(47, 9);
  crack(55, 9);
  g.text(44, 12, 'o  o   o  o');
  pit(g, 70, 81);
  g.run(72, 73, 11, 'X');
  g.run(77, 78, 11, 'X');
  g.text(72, 9, 'oo   oo');
  oasis(g, 90);

  // ── 2. Develop. Up the ksar: stairs to the rooftops, a crumbling
  // bridge between roofs over a deadly alley, an arch dropping lumps,
  // then a long house with three cracks and a scorpion inside.
  g.rect(100, 11, 103, 12);
  g.rect(104, 9, 107, 12);
  g.rect(108, 7, 111, 12);
  g.rect(112, 5, 124, 12);
  g.put(120, 2, 'G');
  pit(g, 125, 128);
  g.run(125, 128, 5, 'X');
  g.rect(129, 5, 140, 12);
  g.rect(133, 0, 140, 0);
  crack(134, 1);
  crack(139, 1);
  g.text(130, 4, 'o o o o o');
  g.rect(144, 8, 156, 12);
  g.rect(141, 11, 143, 12); // a step out of the gap, never a well
  g.rect(157, 10, 160, 12);
  house(166, 190, 7);
  crack(172, 9);
  crack(178, 9);
  crack(184, 9);
  g.put(181, 12, 'ق');
  oasis(g, 196);

  // ── 3. Twist. The upper floor of the old granary is all cracked brick
  // with a low roof dropping lumps: cross it fast. If it gives way you
  // land in the cellar below, with two scorpions and the long way out.
  g.rect(206, 11, 208, 12);
  g.rect(209, 10, 211, 12);
  g.rect(212, 8, 213, 12);
  g.run(214, 236, 8, 'X');
  g.rect(212, 3, 240, 4);
  crack(220, 5);
  crack(229, 5);
  g.rect(237, 8, 240, 9);
  g.text(215, 7, 'o o o o o o o o o o o');
  g.put(220, 12, 'ق');
  g.put(232, 12, 'ق');
  g.text(222, 12, 'o o o');
  oasis(g, 244);
  g.put(252, 12, 'c');

  // ── 4. Climax. The quarter starts to fall: run the roofs and the
  // crumbling bridges while the collapse chases you to the gate.
  g.rect(262, 10, 270, 12);
  pit(g, 271, 276);
  g.run(271, 276, 10, 'X');
  g.rect(277, 8, 284, 12);
  pit(g, 285, 289);
  g.run(285, 289, 8, 'X');
  g.text(285, 6, 'ooooo');
  g.rect(290, 10, 292, 12);
  g.text(296, 10, 'ooo'); // no guards in the collapse run: the dust is the threat
  pit(g, 302, 307);
  g.run(302, 307, 13, 'X');
  // The last stair of crumbling bricks up to the gate road.
  pit(g, 310, 315);
  g.run(311, 312, 12, 'X');
  g.run(314, 315, 11, 'X');
  g.rect(316, 10, 320, 12);
  g.text(322, 9, 'B?B');
  g.put(335, 12, 'E');
  return {
    rows: g.rows(),
    sig: {
      kind: 'shali',
      cracks,
      escape: { trigger: 258, from: 240, to: 334, speed: 132 },
    },
  };
}

/* ───────────── 32 كثبان القِبْلي ───────────── */
export function qibliDunes(): { rows: string[]; sig: Sig } {
  const g = new Sheet(300, 15);
  /** Gust zone: `ch` is '<' (headwind) or '>' (tailwind). */
  const wind = (a: number, b: number, top: number, ch: string) => {
    for (let r = top; r <= 12; r++)
      for (let c = a; c <= b; c++) if (g.at(c, r) === '.') g.put(c, r, ch);
  };
  ground(g, 0, 299);
  g.put(3, 12, 'P');
  g.put(9, 9, 'F');
  g.put(13, 9, 'C');
  oasis(g, 17);

  // ── 1. Headwind. Standing stones break the gusts (rest in their lee);
  // jump the gaps between gusts, never into one.
  for (const x of [34, 50, 66]) g.rect(x, 11, x + 1, 12);
  pit(g, 58, 61);
  pit(g, 74, 77);
  g.text(58, 9, 'oooo');
  g.text(74, 9, 'oooo');
  // Lee of each stone: three calm cells behind it.
  wind(24, 33, 6, '<');
  wind(39, 49, 6, '<');
  wind(57, 65, 6, '<');
  wind(71, 84, 6, '<');
  g.put(44, 12, 'ق');
  oasis(g, 88);

  // ── 2. Tailwind. A dune mouth far too wide to jump… unless the gust is
  // at your back. Wait for the warning, run, and ride it.
  wind(96, 140, 4, '>');
  pit(g, 108, 117);
  g.text(105, 10, 'ooo');
  g.text(118, 10, 'ooo');
  pit(g, 128, 133);
  g.run(122, 126, 10, '-');
  g.put(124, 7, 'G');
  g.put(137, 12, 'ق');
  oasis(g, 142);
  g.put(147, 12, 'c');

  // ── 3. The sandboard down the great dune into the storm.
  g.rect(152, 13, 240, 14, 'س');
  for (const x of [170, 196, 222]) {
    g.rect(x, 11, x, 12);
    g.text(x - 1, 9, 'ooo');
  }
  for (const x of [183, 209]) {
    g.run(x, x + 1, 13, '.');
    g.run(x, x + 1, 14, '.');
    g.text(x - 1, 9, 'oooo');
  }
  g.put(188, 10, 'ش');
  g.put(203, 12, 'ع');
  g.put(232, 12, 'L');
  g.put(238, 12, 'L');

  // ── 4. The arena: gusts from the south push you around while the
  // Qibli hunts; springs he buries, and the gate.
  g.put(244, 12, 'ع');
  g.put(248, 12, 'ش');
  g.put(247, 9, '!');
  g.put(250, 12, '@');
  g.rect(254, 0, 254, 8);
  g.put(264, 12, 'ع');
  g.put(268, 12, 'ش');
  g.put(282, 12, 'ع');
  g.put(286, 12, 'ش');
  g.put(272, 12, 'L');
  g.put(276, 12, 'Z');
  g.rect(294, 0, 299, 12); // the arena's far wall: no hiding past the Qibli
  g.put(291, 12, 'E');
  wind(256, 292, 9, '<');
  return { rows: g.rows(), sig: { kind: 'qibli', tail: [[108, 117]] } };
}
