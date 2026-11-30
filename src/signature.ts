// Runtime for the one-of-a-kind system each Siwa and Giza stage is built
// around (see sig-types.ts): falling dates in the grove, brine pools on the
// salt lake, a collapsing Shali, gust warnings and tailwind lift in Qibli
// country, rolling boulders on the plateau, a torch-and-keys tomb, block
// and plate puzzles in the gallery, and the climb up the horizon pyramid.
import Phaser from 'phaser';
import type { Alley } from './game';
import { body } from './game-shared';
import type { Sprite } from './game-shared';
import { TILE } from './level-data';
import { GUST, SOLID } from './level-parse';
import type { Sig, Gate } from './sig-types';
import { makeSigArt } from './sig-art';
import { sound } from './audio';
import { toast, touch } from './ui';

type Img = Phaser.GameObjects.Image;
type PImg = Phaser.Physics.Arcade.Image;

interface Bunch {
  x: number;
  y: number;
  period: number;
  phase: number;
  img: Img;
  shadow: Img;
  groundY: number | null;
  last: number;
  warned: boolean;
}
interface Falling {
  s: Sprite;
  kind: 'date' | 'lump';
}
interface Drop {
  img: Img;
  until: number;
}
interface Lump {
  x: number;
  y: number;
  img: Img;
  state: 'hang' | 'warn' | 'gone';
  at: number;
}
interface Boulder {
  img: Img;
  x: number;
  y: number;
  dir: number;
  to: number;
  speed: number;
  state: 'wait' | 'roll' | 'crash';
  trigger: number;
  from: number;
  at: number;
}
interface KeyObj {
  img: Img;
  carrier?: Sprite;
  taken: boolean;
  vy: number;
}
interface DoorObj {
  img: PImg;
  open: boolean;
  x: number;
  y0: number;
  y1: number;
}
interface PlateObj {
  img: Img;
  x: number;
  y: number;
  pressed: boolean;
  last: number;
}
interface GateObj {
  img: PImg;
  spec: Gate;
  open: boolean;
  x: number;
  y0: number;
  y1: number;
  tick: number;
}

export interface SigRun {
  kind: Sig['kind'];
  spec: Sig;
  ink: Phaser.GameObjects.Graphics;
  hudInk: Phaser.GameObjects.Graphics;
  hud: Phaser.GameObjects.Text;
  falling: Falling[];
  drops: Drop[];
  bunches: Bunch[];
  pools: { x0: number; x1: number; top: number }[];
  inPool: boolean;
  lumps: Lump[];
  escape?: {
    on: boolean;
    done: boolean;
    front: number;
    wall: Img;
    rumble: number;
  };
  gustWarn: boolean;
  boulders: Boulder[];
  fuel: number;
  doused: boolean;
  keys: KeyObj[];
  held: number;
  doors: DoorObj[];
  walls: Phaser.Physics.Arcade.StaticGroup;
  blocks: Phaser.Physics.Arcade.Group;
  plates: PlateObj[];
  gates: GateObj[];
  pushing: boolean;
  grind: number;
  top: number[];
}

/** The top of the ground mass rising from the map's bottom at column c
 * (null over a pit). */
function groundTops(s: Alley): number[] {
  const L = s.L,
    out: number[] = [];
  for (let c = 0; c < L.cols; c++) {
    let r = L.rows - 1;
    if (!SOLID.has(L.at(c, r)) && L.at(c, r) !== 'X') {
      out.push(-1);
      continue;
    }
    while (r - 1 >= 0 && (SOLID.has(L.at(c, r - 1)) || L.at(c, r - 1) === 'X'))
      r--;
    out.push(r);
  }
  return out;
}
/** First solid surface at or below row r0 in column c (pixel y), or null. */
function floorBelow(s: Alley, c: number, r0: number): number | null {
  for (let r = Math.max(0, r0); r < s.L.rows; r++) {
    const ch = s.L.at(c, r);
    if (SOLID.has(ch) || ch === 'X' || ch === '-' || ch === 'A')
      return r * TILE;
  }
  return null;
}
function screenText(s: Alley) {
  return s.add
    .text(0, 0, '', {
      fontFamily: 'Changa, Tahoma',
      fontSize: '15px',
      color: '#fff3c7',
      stroke: '#2a1408',
      strokeThickness: 4,
      rtl: true,
    })
    .setScrollFactor(0)
    .setDepth(60)
    .setOrigin(0.5, 0);
}

export function buildSignature(s: Alley): SigRun | undefined {
  const spec = s.L.meta.sig;
  if (!spec) return;
  makeSigArt(s);
  const r: SigRun = {
    kind: spec.kind,
    spec,
    ink: s.add.graphics().setDepth(7),
    hudInk: s.add.graphics().setScrollFactor(0).setDepth(60),
    hud: screenText(s),
    falling: [],
    drops: [],
    bunches: [],
    pools: [],
    inPool: false,
    lumps: [],
    gustWarn: false,
    boulders: [],
    fuel: 1,
    doused: false,
    keys: [],
    held: 0,
    doors: [],
    walls: s.physics.add.staticGroup(),
    blocks: s.physics.add.group(),
    plates: [],
    gates: [],
    pushing: false,
    grind: 0,
    top: groundTops(s),
  };
  if (spec.kind === 'grove') buildGrove(s, r, spec);
  if (spec.kind === 'salt')
    for (const p of spec.pools) {
      const x0 = p.c0 * TILE,
        x1 = (p.c1 + 1) * TILE,
        top = p.row * TILE + 6;
      r.pools.push({ x0, x1, top });
      s.add
        .tileSprite(x0, top, x1 - x0, 20, 'sig-brine')
        .setOrigin(0, 0)
        .setDepth(11)
        .setData('brine', true);
    }
  if (spec.kind === 'shali') {
    for (const c of spec.cracks) {
      const x = c.col * TILE + 12,
        y = c.row * TILE + 8;
      s.add.image(x, y - 10, 'sig-crackmark').setDepth(4);
      r.lumps.push({
        x,
        y,
        img: s.add.image(x, y, 'sig-lump').setDepth(6),
        state: 'hang',
        at: 0,
      });
    }
    const e = spec.escape;
    r.escape = {
      on: false,
      done: false,
      front: e.from * TILE,
      wall: s.add
        .image(e.from * TILE, 0, 'sig-dust')
        .setOrigin(1, 0)
        .setDisplaySize(260, s.L.height)
        .setDepth(30)
        .setVisible(false),
      rumble: 0,
    };
  }
  if (spec.kind === 'plateau')
    for (const c of spec.chases)
      r.boulders.push({
        img: s.add
          .image(c.from * TILE, -200, 'sig-boulder')
          .setDepth(12)
          .setVisible(false),
        x: c.from * TILE + 12,
        y: 0,
        dir: c.to > c.from ? 1 : -1,
        to: c.to * TILE + 12,
        speed: c.speed,
        state: 'wait',
        trigger: c.trigger * TILE,
        from: c.from,
        at: 0,
      });
  if (spec.kind === 'valley') buildValley(s, r, spec);
  if (spec.kind === 'gallery') buildGallery(s, r, spec);
  // Doors, gates and blocks stop the hero and the enemies alike.
  s.physics.add.collider(s.hero, r.walls);
  s.physics.add.collider(s.enemies, r.walls);
  if (spec.kind === 'gallery') {
    s.physics.add.collider(r.blocks, s.terrain);
    s.physics.add.collider(r.blocks, r.walls);
    s.physics.add.collider(r.blocks, r.blocks);
    s.physics.add.collider(s.hero, r.blocks);
    s.physics.add.collider(s.enemies, r.blocks);
  }
  return r;
}

function buildGrove(
  s: Alley,
  r: SigRun,
  spec: Extract<Sig, { kind: 'grove' }>,
) {
  // The bouncy crowns: a palm trunk down to the ground and a full crown of
  // fronds instead of a market awning.
  const runs: { c0: number; c1: number; row: number }[] = [];
  for (let row = 0; row < s.L.rows; row++)
    for (let c = 0; c < s.L.cols; c++)
      if (s.L.at(c, row) === 'A') {
        const c0 = c;
        while (s.L.at(c + 1, row) === 'A') c++;
        runs.push({ c0, c1: c, row });
      }
  for (const run of runs) {
    const cx = ((run.c0 + run.c1 + 1) / 2) * TILE,
      y = run.row * TILE;
    const ground = floorBelow(s, run.c0 + 1, run.row + 1);
    const bottom = ground ?? s.L.height;
    s.add
      .tileSprite(cx, y + 6, 12, bottom - y - 6, 'sig-trunk')
      .setOrigin(0.5, 0)
      .setDepth(2);
    const crown = s.add.image(cx, y + 2, 'sig-crown').setDepth(4);
    for (const b of s.bouncers.getChildren() as Sprite[])
      if (
        Math.abs(b.y - (y + 12)) < 13 &&
        b.x >= run.c0 * TILE &&
        b.x <= (run.c1 + 1) * TILE
      ) {
        b.setAlpha(0);
        b.setData('deco', crown);
      }
  }
  for (const d of spec.dates) {
    const x = d.col * TILE + 12,
      y = d.row * TILE;
    const groundY = floorBelow(s, d.col, d.row + 1);
    const bottom = groundY ?? s.L.height;
    s.add
      .tileSprite(x, y, 12, bottom - y, 'sig-trunk')
      .setOrigin(0.5, 0)
      .setDepth(2);
    s.add.image(x, y - 4, 'sig-fronds').setDepth(5);
    r.bunches.push({
      x,
      y: y + 12,
      period: d.period,
      phase: d.phase,
      img: s.add.image(x, y + 12, 'sig-bunch').setDepth(5),
      shadow: s.add
        .image(x, (groundY ?? s.L.height) - 2, 'sig-shadow')
        .setDepth(3)
        .setAlpha(0),
      groundY,
      last: 0,
      warned: false,
    });
  }
}

function buildValley(
  s: Alley,
  r: SigRun,
  spec: Extract<Sig, { kind: 'valley' }>,
) {
  for (const k of spec.keys) {
    const x = k.col * TILE + 12,
      y = k.row * TILE + 14;
    const img = s.add.image(x, y, 'sig-key').setDepth(9);
    let carrier: Sprite | undefined;
    if (k.carrier)
      carrier = (s.enemies.getChildren() as Sprite[]).find(
        (e) => Math.abs(e.x - x) < 30,
      );
    if (carrier) carrier.setData('keyCarrier', true);
    else
      s.tweens.add({
        targets: img,
        y: y - 5,
        yoyo: true,
        repeat: -1,
        duration: 700,
        ease: 'Sine.inOut',
      });
    r.keys.push({ img, carrier, taken: false, vy: 0 });
  }
  for (const d of spec.doors) {
    const x = d.col * TILE + 12,
      y0 = d.row0 * TILE,
      y1 = (d.row1 + 1) * TILE;
    const img = r.walls
      .create(x, (y0 + y1) / 2, 'sig-door')
      .setDisplaySize(24, y1 - y0)
      .setDepth(5) as PImg;
    img.refreshBody();
    r.doors.push({ img, open: false, x, y0, y1 });
  }
}

function buildGallery(
  s: Alley,
  r: SigRun,
  spec: Extract<Sig, { kind: 'gallery' }>,
) {
  for (const b of spec.blocks) {
    const img = r.blocks.create(
      (b.col + 1) * TILE,
      (b.row + 1) * TILE,
      'sig-block',
    ) as PImg;
    img.setDepth(6);
    const bb = body(img);
    bb.setSize(46, 48).setOffset(1, 0);
    bb.setDragX(2000).setMaxVelocity(90, 600);
    bb.pushable = false;
  }
  for (const p of spec.plates) {
    const x = (p.col + 1) * TILE,
      y = p.row * TILE;
    r.plates.push({
      img: s.add.image(x, y + 4, 'sig-plate').setDepth(3),
      x,
      y,
      pressed: false,
      last: -1e9,
    });
  }
  const colors = [0x4ad0c0, 0xf0a040, 0xc070f0, 0x80e060, 0xf06070];
  spec.gates.forEach((g, i) => {
    const x = g.col * TILE + 12,
      y0 = g.row0 * TILE,
      y1 = (g.row1 + 1) * TILE;
    const img = r.walls
      .create(x, (y0 + y1) / 2, 'sig-gate')
      .setDisplaySize(24, y1 - y0)
      .setDepth(5)
      .setTint(0xffffff) as PImg;
    img.refreshBody();
    img.setData('color', colors[i % colors.length]);
    for (const pi of g.plates)
      r.plates[pi]?.img.setTint(colors[i % colors.length]);
    r.gates.push({ img, spec: g, open: false, x, y0, y1, tick: 0 });
  });
}

/** Is a gust on now, or about to start within `lead` ms? */
export function gustSoon(s: Alley, time: number, lead = 900) {
  if (!s.L.wind.length) return false;
  const G = s.L.meta.gust ?? GUST,
    gt = time % (G.on + G.off);
  return gt < G.on || gt > G.on + G.off - lead;
}

/** Movement modifiers for the hero, applied by the main loop. */
export function sigMove(
  s: Alley,
  time: number,
  grounded: boolean,
  dir: number,
): { speed: number; jump: number; lift: number; cap: number } {
  const r = s.sigRun,
    out = { speed: 1, jump: 1, lift: 0, cap: Infinity };
  if (!r) return out;
  const b = body(s.hero);
  if (r.kind === 'salt') {
    const p = r.pools.find(
      (p) => b.center.x > p.x0 && b.center.x < p.x1 && b.bottom > p.top + 2,
    );
    if (p && !r.inPool) {
      sound.fx('splash');
      s.burst(s.hero.x, p.top, 0xc8f4f0, 8);
      s.hint('brine', 'مية الملّاحة بتتقّل رجليك… والنطّة منها قصيرة');
    }
    r.inPool = !!p;
    if (p) {
      out.speed = 0.5;
      out.jump = 0.74;
      if (dir && Math.floor(time / 160) % 3 === 0)
        s.burst(s.hero.x, p.top + 2, 0xe8ffff, 1);
    }
  }
  if (r.kind === 'qibli' && !grounded && s.windOn) {
    // A tailwind gust lifts as well as pushes: ride it across the wide gap.
    const tail = s.L.wind.some(
      (w) =>
        w.dir > 0 &&
        s.hero.x > w.x0 &&
        s.hero.x < w.x1 &&
        s.hero.y > w.y0 &&
        s.hero.y < w.y1,
    );
    if (tail && b.velocity.y > -120) out.lift = 520;
  }
  if (r.kind === 'gallery' && r.pushing) out.cap = 74;
  return out;
}

export function updateSignature(s: Alley, time: number, dt: number) {
  const r = s.sigRun;
  if (!r || !s.hero) return;
  r.ink.clear();
  r.hudInk.clear();
  const play = s.mode === 'play';
  const cam = s.cameras.main.worldView;
  r.hud.setPosition(s.cameras.main.width / 2, 40).setText('');
  for (const f of [...r.falling]) {
    const fb = body(f.s);
    if (!f.s.active || f.s.y > s.L.height + 40) {
      if (f.s.active) f.s.destroy();
      r.falling.splice(r.falling.indexOf(f), 1);
      continue;
    }
    if (fb.blocked.down || fb.touching.down) {
      sound.fx('sand');
      s.burst(f.s.x, f.s.y + 6, f.kind === 'date' ? 0xb0501c : 0x8a6038, 8);
      if (f.kind === 'date')
        r.drops.push({
          img: s.add
            .image(f.s.x, f.s.y + 2, 'sig-bunch')
            .setDepth(8)
            .setScale(0.8),
          until: time + 2600,
        });
      else s.add.image(f.s.x, f.s.y + 6, 'sig-rubble').setDepth(3);
      f.s.destroy();
      r.falling.splice(r.falling.indexOf(f), 1);
    }
  }
  for (const d of [...r.drops]) {
    const near =
      Math.abs(s.hero.x - d.img.x) < 22 && Math.abs(s.hero.y - d.img.y) < 30;
    if (near && play) {
      s.score += 100;
      s.popText(d.img.x, d.img.y - 14, 'بلح! +١٠٠');
      sound.fx('coin');
      if (s.siwa) s.siwa.thirst = Math.min(100, s.siwa.thirst + 18);
      d.img.destroy();
      r.drops.splice(r.drops.indexOf(d), 1);
    } else if (time > d.until) {
      d.img.destroy();
      r.drops.splice(r.drops.indexOf(d), 1);
    } else if (d.until - time < 700)
      d.img.setAlpha(Math.floor(time / 90) % 2 ? 0.3 : 1);
  }
  switch (r.kind) {
    case 'grove':
      return grove(s, r, time, play);
    case 'shali':
      return shali(s, r, time, dt, play);
    case 'qibli':
      return qibli(s, r, time);
    case 'plateau':
      return plateau(s, r, time, dt, play);
    case 'valley':
      return valley(s, r, time, dt, play);
    case 'gallery':
      return gallery(s, r, time, play);
    case 'horizon':
      return horizon(s, r, cam);
    case 'salt':
      return;
  }
}

function spawnFalling(
  s: Alley,
  r: SigRun,
  x: number,
  y: number,
  kind: 'date' | 'lump',
) {
  const f = s.hazards.create(
    x,
    y,
    kind === 'date' ? 'sig-bunch' : 'sig-lump',
  ) as Sprite;
  f.setData('kind', kind === 'date' ? 'datefall' : 'lump').setDepth(8);
  body(f).setSize(16, 16).setVelocity(0, 40);
  r.falling.push({ s: f, kind });
}

function grove(s: Alley, r: SigRun, time: number, play: boolean) {
  const cam = s.cameras.main.worldView;
  for (const b of r.bunches) {
    const t = (s.clock + b.phase) % b.period;
    const onScreen = b.x > cam.x - 40 && b.x < cam.right + 40;
    const warnT = b.period - 0.95;
    if (t < b.last) {
      // Drop.
      b.img.setVisible(false);
      if (play && onScreen) spawnFalling(s, r, b.x, b.y + 4, 'date');
      b.warned = false;
    }
    b.last = t;
    const regrow = Math.min(1, t / Math.min(1.2, b.period * 0.3));
    if (t > 0.05) b.img.setVisible(true).setScale(0.4 + 0.6 * regrow);
    if (t > warnT) {
      const k = (t - warnT) / 0.95;
      b.img.x = b.x + Math.sin(time / 30) * 2.5;
      b.shadow.setAlpha(0.25 + 0.6 * k).setScale(0.6 + 0.6 * k, 1);
      if (!b.warned && onScreen && play) {
        b.warned = true;
        sound.fx('creak');
        s.hint(
          'dates',
          'سُبَاطة البلح بتتهز! هتقع… استنى تنزل وكُل البلح، أو عدّي قبلها',
        );
      }
    } else {
      b.img.x = b.x;
      b.shadow.setAlpha(0.12);
    }
  }
  if (play) {
    const near = (s.bouncers.getChildren() as Sprite[]).some(
      (b) => Math.abs(b.x - s.hero.x) < 160,
    );
    if (near)
      s.hint('crown', 'راس النخلة بتنطّطك! اقف عليها… وكل ما تنطّ تعلى أكتر');
  }
}

function shali(s: Alley, r: SigRun, time: number, dt: number, play: boolean) {
  const hb = body(s.hero);
  for (const l of r.lumps) {
    if (
      l.state === 'hang' &&
      play &&
      Math.abs(s.hero.x - l.x) < 70 &&
      hb.top > l.y
    ) {
      l.state = 'warn';
      l.at = time;
      sound.fx('crumble');
      s.hint('lump', 'السقف بيفرفط! الطين هيقع… عدّي بسرعة أو استنى');
    }
    if (l.state === 'warn') {
      l.img.x = l.x + Math.sin(time / 25) * 2;
      if (Math.floor(time / 60) % 2) s.burst(l.x, l.y + 6, 0xb08858, 1);
      if (time - l.at > 560) {
        l.state = 'gone';
        l.img.setVisible(false);
        spawnFalling(s, r, l.x, l.y + 6, 'lump');
      }
    }
  }
  const e = r.escape!,
    spec = (r.spec as Extract<Sig, { kind: 'shali' }>).escape;
  if (!e.on && !e.done && play && s.hero.x > spec.trigger * TILE) {
    e.on = true;
    e.front = spec.from * TILE;
    e.wall.setVisible(true);
    toast('شالي بتقع ورانا! اجري للبوابة!');
    sound.fx('rumble');
    s.cameras.main.shake(400, 0.008);
    sound.setIntensity(2);
  }
  if (!e.on) return;
  if (!play) return;
  e.front = Math.min(spec.to * TILE, e.front + spec.speed * dt);
  e.wall.x = e.front + 40;
  if (time > e.rumble) {
    e.rumble = time + 900;
    sound.fx('rumble');
    s.cameras.main.shake(260, 0.004);
  }
  for (let i = 0; i < 3; i++)
    s.burst(
      e.front - Math.random() * 30,
      80 + Math.random() * (s.L.height - 120),
      0xc8a070,
      1,
    );
  for (const c of s.crates.getChildren() as Sprite[])
    if (c.active && c.x < e.front + 12 && c.x > e.front - 400) {
      const x = c.x,
        y = c.y;
      c.destroy();
      sound.fx('crumble');
      const bit = s.add.image(x, y, 'sig-lump').setDepth(6);
      s.tweens.add({
        targets: bit,
        y: y + 260,
        angle: 120,
        alpha: 0,
        duration: 700,
        onComplete: () => bit.destroy(),
      });
    }
  if (s.hero.x < e.front + 8) {
    s.lastHurtBy = 'collapse';
    s.die();
    return;
  }
  if (s.hero.x > spec.to * TILE - 24) {
    e.on = false;
    e.done = true;
    e.wall.setVisible(false);
    sound.setIntensity(0);
  }
  const gap = Math.round((s.hero.x - e.front) / TILE);
  r.hud.setText(gap < 8 ? '!! الردم وراك — اجري !!' : 'الردم ورانا ← اجري');
}

function qibli(s: Alley, r: SigRun, time: number) {
  if (!s.L.wind.length) return;
  const G = s.L.meta.gust ?? GUST,
    period = G.on + G.off,
    gt = time % period;
  const near = s.L.wind.find(
    (w) =>
      s.hero.x > w.x0 - 260 &&
      s.hero.x < w.x1 + 40 &&
      Math.abs(s.hero.y - (w.y0 + w.y1) / 2) < 260,
  );
  if (!near) return;
  const warn = gt > period - 900;
  const on = gt < G.on;
  if (warn && !r.gustWarn) {
    sound.fx('tick');
    if (near.dir < 0)
      s.hint(
        'headwind',
        'هبّة ريح جاية ◀◀ استخبّى ورا الحجر… ونطّ بين الهبّات',
      );
    else
      s.hint('tailwind', 'الريح هتبقى في ضهرك ▶▶ اجري ونطّ وهي شغالة… هتشيلك');
  }
  r.gustWarn = warn;
  const arrow = near.dir < 0 ? '◀◀◀' : '▶▶▶';
  if (warn)
    r.hud
      .setText(`${arrow}  هبّة جاية  ${arrow}`)
      .setColor(Math.floor(time / 120) % 2 ? '#ffd040' : '#fff3c7');
  else if (on)
    r.hud
      .setText(near.dir < 0 ? '◀◀◀ ريح في وشّك' : 'ريح في ضهرك ▶▶▶')
      .setColor('#ffe8a0');
  // Streaks across the field: sparse while it builds, dense while it blows.
  const n = on ? 26 : warn ? 8 : 0;
  r.ink.lineStyle(2, 0xf3dcae, on ? 0.55 : 0.35);
  for (let i = 0; i < n; i++) {
    const span = near.x1 - near.x0,
      x = near.x0 + ((((i * 97 + time * 0.6 * near.dir) % span) + span) % span),
      y = near.y0 + ((i * 53) % Math.max(1, near.y1 - near.y0));
    r.ink.lineBetween(x, y, x - near.dir * (on ? 26 : 12), y);
  }
}

function plateau(s: Alley, r: SigRun, time: number, dt: number, play: boolean) {
  const cam = s.cameras.main.worldView;
  for (const [i, b] of r.boulders.entries()) {
    if (b.state === 'wait') {
      if (!play) continue;
      const past = b.dir > 0 ? s.hero.x > b.trigger : s.hero.x > b.trigger;
      if (!past) continue;
      b.state = 'roll';
      b.at = time;
      b.x = b.from * TILE + 12;
      b.img.setVisible(true);
      sound.fx('rumble');
      s.cameras.main.shake(500, 0.006);
      sound.setIntensity(2);
      if (b.dir > 0)
        s.hint('boulder', 'الأرض بتترج… حجر بيتدحرج وراك! اجري ونطّ');
      else
        s.hint(
          'boulder-back',
          '◀ الحجر جاي من قدّام! انزل في الحفرة واستنى يعدّي من فوقك',
        );
      void i;
    }
    if (b.state === 'roll') {
      if (play) b.x += b.dir * b.speed * dt;
      const c0 = Math.floor((b.x - 40) / TILE),
        c1 = Math.floor((b.x + 40) / TILE);
      let top = Infinity;
      for (let c = c0; c <= c1; c++) {
        const t = r.top[c] ?? -1;
        if (t >= 0) top = Math.min(top, t * TILE);
      }
      const target = (top === Infinity ? s.L.height : top) - 36;
      b.y = b.y
        ? Phaser.Math.Linear(b.y, target, Math.min(1, dt * 12))
        : target;
      b.img
        .setPosition(b.x, b.y)
        .setAngle(b.img.angle + ((b.dir * b.speed * dt) / 36) * 57.3);
      if (Math.floor(time / 70) % 2)
        s.burst(b.x - b.dir * 30, b.y + 32, 0xd8b480, 1);
      if (
        time - b.at > 600 &&
        Math.floor(time / 600) !== Math.floor((time - dt * 1000) / 600)
      ) {
        sound.fx('rumble');
        s.cameras.main.shake(140, 0.003);
      }
      // Crush whatever is in the way.
      for (const e of s.enemies.getChildren() as Sprite[])
        if (e.active && Math.abs(e.x - b.x) < 40 && Math.abs(e.y - b.y) < 46)
          s.killEnemy(e);
      const hb = body(s.hero);
      const dx = hb.center.x - b.x,
        dy = hb.center.y - b.y;
      if (play && dx * dx + dy * dy < 40 * 40) {
        s.lastHurtBy = 'boulder';
        s.die();
        return;
      }
      if ((b.dir > 0 && b.x >= b.to) || (b.dir < 0 && b.x <= b.to)) {
        b.state = 'crash';
        sound.fx('crush');
        s.cameras.main.shake(300, 0.01);
        s.burst(b.x, b.y, 0xb8935a, 24);
        s.tweens.add({
          targets: b.img,
          y: b.y + 240,
          alpha: 0,
          duration: 700,
          ease: 'Quad.easeIn',
        });
        if (!r.boulders.some((o) => o.state === 'roll')) sound.setIntensity(0);
      }
      // Off-screen warning arrow.
      if (b.x < cam.x - 30) r.hud.setText('◀ الحجر جاي').setColor('#ffd040');
      else if (b.x > cam.right + 30)
        r.hud.setText('الحجر جاي ▶').setColor('#ffd040');
    }
  }
}

function valley(s: Alley, r: SigRun, time: number, dt: number, play: boolean) {
  const spec = r.spec as Extract<Sig, { kind: 'valley' }>;
  const inside = s.hero.x > 26 * TILE;
  if (play && inside) {
    const fast = s.hero.x > spec.fast * TILE ? 1.6 : 1;
    r.fuel = Math.max(0, r.fuel - (dt * fast) / spec.torch);
    s.hint(
      'torch',
      'الشعلة بتخلص! ولّع المباخر عشان تملاها… وهات المفاتيح للأبواب',
    );
  }
  if (play && !r.doused && s.hero.x > spec.draft * TILE) {
    r.doused = true;
    r.fuel = 0.08;
    toast('تيار هوا طفّى الشعلة! امشي ناحية نور المبخرة');
    sound.fx('wind');
    s.burst(s.hero.x + 10, s.hero.y - 20, 0x6a6a6a, 14);
  }
  for (const l of s.lanterns)
    if (
      l.lit &&
      Math.abs(l.img.x - s.hero.x) < 70 &&
      Math.abs(l.img.y - s.hero.y) < 90
    ) {
      if (r.fuel < 0.98) {
        if (r.fuel < 0.6)
          s.popText(l.img.x, l.img.y - 26, 'الشعلة اتملت', '#ffd36b');
        sound.fx('lantern');
      }
      r.fuel = 1;
    }
  // Tomb mummies keep to their own chamber unless they have seen you, so
  // none lies in wait right behind a sealed door.
  for (const e of s.enemies.getChildren() as Sprite[]) {
    if (!e.active || e.getData('kind') !== 'mummy') continue;
    const home = e.getData('home') as { x: number } | undefined;
    if (home && Math.abs(s.hero.x - e.x) > 200 && Math.abs(e.x - home.x) > 72)
      e.setData('dir', Math.sign(home.x - e.x));
  }
  // Keys.
  for (const k of r.keys) {
    if (k.taken) continue;
    if (k.carrier) {
      if (k.carrier.active && k.carrier.getData('state') !== 'pile') {
        if (Math.abs(k.carrier.x - s.hero.x) < 260)
          s.hint('carrier', 'المومياء دي شايلة مفتاح! دوس عليها يقع منها');
        k.img.setPosition(
          k.carrier.x,
          k.carrier.y - 30 + Math.sin(time / 200) * 2,
        );
        continue;
      }
      // Stomped flat (or beaten): its key drops to the floor.
      k.carrier = undefined;
      k.vy = -180;
      sound.fx('clack');
    }
    if (k.vy !== 0 || !floorUnder(s, k.img.x, k.img.y + 8)) {
      k.vy += 900 * dt;
      k.img.y += k.vy * dt;
      if (floorUnder(s, k.img.x, k.img.y + 8)) k.vy = 0;
      if (k.img.y > s.L.height) k.vy = 0;
    }
    if (
      play &&
      Math.abs(k.img.x - s.hero.x) < 22 &&
      Math.abs(k.img.y - s.hero.y) < 34
    ) {
      k.taken = true;
      r.held++;
      sound.fx('secret');
      s.popText(k.img.x, k.img.y - 14, 'مفتاح!', '#ffe14a');
      k.img.destroy();
    }
  }
  const hb = body(s.hero);
  for (const d of r.doors) {
    if (d.open) continue;
    const touching =
      Math.abs(hb.center.x - d.x) < 26 && hb.bottom > d.y0 && hb.top < d.y1;
    if (!touching || !play) continue;
    if (r.held > 0) {
      r.held--;
      d.open = true;
      sound.fx('creak');
      s.cameras.main.shake(200, 0.004);
      (d.img.body as Phaser.Physics.Arcade.StaticBody).enable = false;
      s.tweens.add({
        targets: d.img,
        y: d.img.y - (d.y1 - d.y0) + 12,
        duration: 650,
        ease: 'Quad.easeOut',
      });
    } else s.hint('door-locked', 'الباب مختوم… محتاج مفتاح من المفاتيح الدهب');
  }
  r.hud
    .setText(`مفاتيح: ${r.held}   ·   الشعلة`)
    .setColor(
      r.fuel < 0.25 && Math.floor(time / 200) % 2 ? '#ff8060' : '#ffe8a0',
    );
  const w = s.cameras.main.width;
  r.hudInk.fillStyle(0x10141a, 0.85).fillRect(w / 2 - 61, 63, 122, 8);
  r.hudInk
    .fillStyle(r.fuel < 0.25 ? 0xff7040 : 0xffc040, 1)
    .fillRect(w / 2 - 60, 64, 120 * r.fuel, 6);
}
function floorUnder(s: Alley, x: number, y: number) {
  const ch = s.L.at(Math.floor(x / TILE), Math.floor(y / TILE));
  return SOLID.has(ch) || ch === '-';
}

/** Valley darkness: how much the overlay covers, and the hero's light. */
export function sigDark(s: Alley): { alpha: number; radius: number } | null {
  const r = s.sigRun;
  if (!r || r.kind !== 'valley') return null;
  const ramp = Phaser.Math.Clamp((s.hero.x / TILE - 20) / 14, 0, 1);
  return {
    alpha: 0.18 + 0.74 * ramp,
    radius: 300 - ramp * (300 - (48 + 122 * r.fuel)),
  };
}
/** Extra glows the signature adds to the dark overlay. */
export function sigLights(
  s: Alley,
  light: (x: number, y: number, r: number, a?: number) => void,
) {
  const r = s.sigRun;
  if (!r) return;
  for (const k of r.keys) if (!k.taken) light(k.img.x, k.img.y, 34, 0.9);
  for (const d of r.doors) light(d.x, (d.y0 + d.y1) / 2, d.open ? 40 : 30, 0.6);
  if (r.kind === 'valley') {
    const spec = r.spec as Extract<Sig, { kind: 'valley' }>;
    for (let y = 40; y < 340; y += 60)
      light(spec.draft * TILE + 12, y, 90, 0.8);
  }
}

function gallery(s: Alley, r: SigRun, time: number, play: boolean) {
  const hb = body(s.hero);
  const left = s.keys.LEFT.isDown || s.keys.A.isDown || touch.left,
    right = s.keys.RIGHT.isDown || s.keys.D.isDown || touch.right;
  const dir = Number(right) - Number(left);
  const grounded = hb.blocked.down || hb.touching.down;
  r.pushing = false;
  for (const o of r.blocks.getChildren() as PImg[]) {
    const bb = body(o);
    const bGround = bb.blocked.down || bb.touching.down;
    const vOverlap = hb.bottom > bb.top + 8 && hb.top < bb.bottom - 2;
    const pushR = dir > 0 && Math.abs(hb.right - bb.left) < 4 && vOverlap;
    const pushL = dir < 0 && Math.abs(hb.left - bb.right) < 4 && vOverlap;
    if (play && grounded && bGround && (pushR || pushL)) {
      bb.setVelocityX(dir * 72);
      r.pushing = true;
      s.hint('block', 'الحجر بيتزق! امشي فيه وودّيه للزرار اللي في الأرض');
      if (time > r.grind) {
        r.grind = time + 260;
        sound.fx('sand');
        s.burst(o.x - dir * 22, bb.bottom - 2, 0xd8c090, 2);
      }
    } else if (bGround) bb.setVelocityX(0);
    if (o.y > s.L.height + 60) o.destroy();
  }
  for (const p of r.plates) {
    let pressed = false;
    for (const o of r.blocks.getChildren() as PImg[]) {
      const bb = body(o);
      if (Math.abs(bb.center.x - p.x) < 16 && Math.abs(bb.bottom - p.y) < 8)
        pressed = true;
    }
    if (
      Math.abs(hb.center.x - p.x) < 22 &&
      Math.abs(hb.bottom - p.y) < 6 &&
      grounded
    ) {
      pressed = true;
      s.hint(
        'plate',
        'الزرار بيفتح البوابة اللي بنفس اللون… طول ما في تقل عليه',
      );
    }
    if (pressed && !p.pressed) sound.fx('clack');
    p.pressed = pressed;
    if (pressed) p.last = time;
    p.img.y = p.y + (pressed ? 6 : 3);
  }
  for (const g of r.gates) {
    const active = g.spec.plates.every((i) => {
      const p = r.plates[i];
      return p && (p.pressed || time - p.last < g.spec.hold);
    });
    const held = active && g.spec.plates.some((i) => !r.plates[i].pressed);
    const sb = g.img.body as Phaser.Physics.Arcade.StaticBody;
    if (active && !g.open) {
      g.open = true;
      sb.enable = false;
      sound.fx('rumble');
      s.tweens.killTweensOf(g.img);
      s.tweens.add({
        targets: g.img,
        y: (g.y0 + g.y1) / 2 - (g.y1 - g.y0) + 14,
        duration: 380,
      });
    } else if (!active && g.open) {
      const inside =
        Math.abs(hb.center.x - g.x) < 24 && hb.bottom > g.y0 && hb.top < g.y1;
      if (!inside) {
        g.open = false;
        s.tweens.killTweensOf(g.img);
        g.img.y = (g.y0 + g.y1) / 2;
        sb.enable = true;
        sb.updateFromGameObject();
        sound.fx('crush');
        s.cameras.main.shake(120, 0.004);
      }
    }
    if (held && g.open) {
      const last = Math.max(...g.spec.plates.map((i) => r.plates[i].last));
      const left = Math.max(0, g.spec.hold - (time - last));
      const k = left / g.spec.hold;
      r.ink.fillStyle(0x10141a, 0.8).fillRect(g.x - 20, g.y0 - 14, 40, 7);
      r.ink
        .fillStyle(k < 0.35 ? 0xff6040 : g.img.getData('color'), 1)
        .fillRect(g.x - 19, g.y0 - 13, 38 * k, 5);
      if (time > g.tick && Math.abs(g.x - s.hero.x) < 640) {
        g.tick = time + (k < 0.35 ? 180 : 420);
        sound.fx('tick');
      }
      if (Math.abs(g.x - s.hero.x) < 640)
        s.hint('gate-timer', 'البوابة هتقفل! اجري قبل ما الشريط يخلص');
    }
    // A gem on each gate in its plates' colour.
    r.ink
      .fillStyle(g.img.getData('color'), g.open ? 1 : 0.6)
      .fillCircle(g.x, g.img.y - (g.y1 - g.y0) / 2 + 18, 5);
  }
}

function horizon(s: Alley, r: SigRun, cam: Phaser.Geom.Rectangle) {
  void cam;
  const metres = Math.max(
    0,
    Math.round((s.L.height - s.hero.y) / TILE) * 3 - 6,
  );
  if (s.mode === 'play') {
    s.hint('climb', 'الهرم الأكبر قدّامك… اطلع لفوق! الحبل بيتسلق بالنطّ');
    if (!s.boss?.active || !s.bossState.active)
      r.hud.setText(`↑ ${metres} م`).setColor('#ffe8a0');
  }
}
