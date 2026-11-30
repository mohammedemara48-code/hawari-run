// Siwa and Giza journeys played on a phone: 844×390 landscape, only the
// on-screen stick, jump and throw buttons (real multi-touch through CDP),
// in real time, starting small with three lives. The player takes the tool
// boxes at the start like a person would. State is read for steering only;
// nothing is written after the level starts. VIDEO=dir records a webm.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { SHOTS } from './browser-paths.mjs';
const b = await chromium.launch({
  args: ['--no-sandbox'],
  channel: 'chromium',
});
try {
  for (const index of (process.env.PILOT_LEVELS || '28,29,30,31,32,33,34,35')
    .split(',')
    .map(Number)) {
    const ctx = await b.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true,
      ...(process.env.VIDEO
        ? {
            recordVideo: {
              dir: process.env.VIDEO,
              size: { width: 844, height: 390 },
            },
          }
        : {}),
    });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.localStorage.setItem('hawari-seen-version', '999');
      Element.prototype.requestFullscreen = undefined;
    });
    await page.goto(process.env.GAME_URL || 'http://localhost:5173');
    await page.waitForFunction(
      () => window.hawari?.scene.getScene('alley')?.hero,
    );
    await page.evaluate(
      ({ i, checkpoint }) =>
        window.hawari.scene.getScene('alley').startLevel(i, { checkpoint }),
      { i: index, checkpoint: process.env.PILOT_CHECKPOINT === '1' },
    );
    if (process.env.PILOT_ONE_HEART === '1')
      await page.evaluate(() => {
        window.hawari.scene.getScene('alley').lives = 1;
      });
    await page.waitForTimeout(600);
    // Touch layer: the on-screen stick and buttons, real multi-touch via CDP.
    const cdp = await ctx.newCDPSession(page);
    const zone = await page.locator('.stick-zone').boundingBox(),
      base = await page.locator('.stick-base').boundingBox(),
      jb = await page.locator('[data-touch="jump"]').boundingBox();
    const tb = await page.locator('[data-touch="throw"]').boundingBox();
    const R = Math.max(24, base.width * 0.4);
    const S0 = [zone.x + zone.width * 0.4, zone.y + zone.height * 0.6];
    const points = new Map();
    const send = (type, ended) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: (type === 'touchEnd' && ended
          ? [...points, ended]
          : [...points]
        ).map(([id, [x, y]]) => ({
          id,
          x,
          y,
          radiusX: 6,
          radiusY: 6,
          force: 1,
        })),
      });
    const setPt = async (id, pos) => {
      const had = points.get(id);
      if (!pos && !had) return;
      if (pos && had && had[0] === pos[0] && had[1] === pos[1]) return;
      if (pos) {
        if (!had && id === 1) {
          // The stick anchors where the thumb lands, then the thumb pushes.
          points.set(id, S0);
          await send('touchStart');
          await page.waitForTimeout(16);
        }
        points.set(id, pos);
        await send(had || id === 1 ? 'touchMove' : 'touchStart');
      } else {
        points.delete(id);
        // CDP ends exactly the listed points.
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: [
            { id, x: had[0], y: had[1], radiusX: 6, radiusY: 6, force: 1 },
          ],
        });
      }
    };
    const pad = { dir: 0, run: false, down: false, jump: false };
    const held = new Set();
    const key = async (k, on) => {
      if (k === 'X') {
        if (on && tb) {
          await setPt(3, [tb.x + tb.width / 2, tb.y + tb.height / 2]);
          await page.waitForTimeout(60);
        } else await setPt(3, null);
        return;
      }
      if (on) held.add(k);
      else held.delete(k);
      if (k === 'Space')
        return setPt(
          2,
          on ? [jb.x + jb.width / 2, jb.y + jb.height / 2] : null,
        );
      if (k === 'ArrowDown') pad.down = on;
      if (k === 'Shift') pad.run = on;
      if (k === 'ArrowRight' && on) pad.dir = 1;
      if (k === 'ArrowLeft' && on) pad.dir = -1;
      if (
        (k === 'ArrowRight' && !on && pad.dir === 1) ||
        (k === 'ArrowLeft' && !on && pad.dir === -1)
      )
        pad.dir = 0;
      if (k !== 'ArrowLeft') return; // apply once per frame (Left is set last)
      if (pad.down) await setPt(1, [S0[0], S0[1] + R * 0.9]);
      else if (pad.dir)
        await setPt(1, [S0[0] + pad.dir * R * (pad.run ? 0.97 : 0.6), S0[1]]);
      else await setPt(1, null);
    };
    let jumpUntil = 0,
      lastJump = -1000,
      lastDown = -1000,
      lastShot = -1000,
      reachedFlag = index === 29;
    const detour =
      index === 0
        ? [
            { x: 246, feet: 312 },
            { x: 247, feet: 240 },
            { x: 251, feet: 168 },
            { x: 255, feet: 96 },
            { x: 262, feet: 96 },
          ]
        : index === 32
          ? [
              { x: 76, feet: 288 },
              { x: 83, feet: 216 },
              { x: 97, feet: 144 },
              { x: 104, feet: 144 },
            ]
          : [
              { x: 357, feet: 240 },
              { x: 362, feet: 168 },
              { x: 368, feet: 120 },
            ];
    let waypoint = 0;
    let galleryBack = null;
    let throwHeld = false;
    let crownTarget = null,
      lastCrown = -1e9;
    // Every boss heart lost is logged with what the hero was doing, to prove
    // the boss only goes down to the player's own stomp or shot.
    await page.evaluate(() => {
      const s = window.hawari.scene.getScene('alley');
      const orig = s.bossDamage.bind(s);
      window.__bossHits = [];
      s.bossDamage = (n) => {
        const hb = s.hero.body;
        window.__bossHits.push({
          n,
          state: s.bossState.state,
          heroAbove: s.boss ? hb.bottom < s.boss.y : null,
          falling: hb.velocity.y > 0,
          shotMsAgo: Math.round(s.time.now - (s.lastShot ?? -1e9)),
        });
        return orig(n);
      };
    });
    // Like a person would: take the start-of-level tool boxes first (walk
    // under each one, jump into it), then play on.
    if (process.env.TAKE_TOOLS !== '0') {
      const boxes = await page.evaluate(() =>
        window.hawari.scene
          .getScene('alley')
          .L.boxes.filter((b) => b.col < 24 && b.content !== 'coin')
          .map((b) => b.x),
      );
      for (const bx of boxes) {
        for (let k = 0; k < 200; k++) {
          const x = await page.evaluate(
            () => window.hawari.scene.getScene('alley').hero.x,
          );
          if (Math.abs(x - bx) < 7) break;
          pad.run = false;
          await key('ArrowRight', x < bx);
          await key('ArrowLeft', x > bx);
          await page.waitForTimeout(16);
        }
        await key('ArrowRight', false);
        await key('ArrowLeft', false);
        await page.waitForTimeout(120);
        await key('Space', true);
        await page.waitForTimeout(260);
        await key('Space', false);
        await page.waitForTimeout(250);
        // Like a person: chase what popped out until it is picked up.
        for (let k = 0; k < 160; k++) {
          const it = await page.evaluate(() => {
            const s = window.hawari.scene.getScene('alley');
            const items = s.items.getChildren().filter((i) => i.active);
            if (!items.length) return null;
            const i = items.sort(
              (a, b) => Math.abs(a.x - s.hero.x) - Math.abs(b.x - s.hero.x),
            )[0];
            return { dx: i.x - s.hero.x, dy: i.y - s.hero.y };
          });
          if (!it) break;
          await key('ArrowRight', it.dx > 6);
          await key('ArrowLeft', it.dx < -6);
          await page.waitForTimeout(30);
        }
        await key('ArrowRight', false);
        await key('ArrowLeft', false);
        await page.waitForTimeout(200);
      }
    }
    const ridden = new Set(),
      reversed = new Set(),
      samples = [],
      start = Date.now();
    for (let tick = 0; tick < 9000; tick++) {
      const s = await page.evaluate(() => {
        const s = window.hawari.scene.getScene('alley'),
          b = s.hero.body;
        const col = Math.floor(b.center.x / 24),
          row = Math.floor((b.bottom + 2) / 24);
        const surface = [];
        const abyss = [];
        for (let d = 0; d < 5; d++) {
          let supported = false;
          for (let r = row; r < s.L.rows; r++) {
            if ('#=-~فسل'.includes(s.L.at(col + d, r))) supported = true;
          }
          abyss.push(!supported);
        }
        for (let d = 0; d < 8; d++) surface.push(s.L.at(col + d, row));
        return {
          now: s.elapsed * 1000,
          exit: s.spec.exit.x,
          checkpointX: s.spec.checkpoint.x,
          secret: s.secretFound,
          x: s.hero.x,
          y: s.hero.y,
          feet: b.bottom,
          vy: b.velocity.y,
          ground: b.blocked.down || b.touching.down || s.riding,
          riding: s.riding,
          wall: b.blocked.right,
          mode: s.mode,
          lives: s.lives,
          cp: s.checkpoint,
          power: s.power,
          thirst: s.siwa?.thirst,
          springs: (s.siwa?.springs || []).map((p) => ({
            x: p.x,
            buried: !!p.buried,
          })),
          cause: s.lastHurtBy,
          surface,
          abyss,
          col,
          row,
          enemies: s.enemies
            .getChildren()
            .filter((e) => e.active)
            .map((e) => ({ x: e.x, y: e.y })),
          puzzle: s.landmark
            ? {
                values: s.landmark.values,
                stations: s.L.meta.landmark.stations,
                target: s.L.meta.landmark.target,
              }
            : null,
          pans: s.moverList
            .filter((m) => !m.camel && m.axis === 'x')
            .map((m) => ({
              x: m.img.x,
              top: m.img.body.top,
              min: m.min,
              max: m.max,
            })),
          camels:
            s.siwa?.camels.map((c) => ({
              x: c.img.x,
              min: c.min,
              max: c.max,
              top: c.img.body.top,
            })) || [],
          boss:
            s.boss && s.boss.active
              ? {
                  x: s.boss.x,
                  y: s.boss.y,
                  state: s.bossState.state,
                  hp: s.bossState.hp,
                }
              : null,
          waves: s.hazards
            .getChildren()
            .filter((h) => h.active)
            .map((h) => ({ x: h.x })),
          lifts: s.moverList
            .filter((m) => m.axis === 'y')
            .map((m) => ({
              x: m.img.x,
              top: m.img.body.top,
              min: m.min,
              max: m.max,
            })),
          hanging: !!s.w3?.hanging,
          crowns: s.bouncers
            .getChildren()
            .map((o) => ({ x: o.x, top: o.body.top })),
          sig: (() => {
            const r = s.sigRun;
            if (!r) return null;
            const G = s.L.meta.gust || { on: 2600, off: 1600 };
            const per = G.on + G.off,
              gt = s.time.now % per;
            return {
              kind: r.kind,
              bunches: r.bunches.map((b) => ({
                x: b.x,
                left: b.period - ((s.clock + b.phase) % b.period),
              })),
              falling: r.falling
                .filter((f) => f.s.active)
                .map((f) => ({ x: f.s.x, y: f.s.y })),
              lumps: r.lumps
                .filter((l) => l.state === 'warn')
                .map((l) => ({ x: l.x })),
              gust: s.L.wind.length
                ? {
                    on: gt < G.on,
                    left: gt < G.on ? G.on - gt : 0,
                    wait: gt >= G.on ? per - gt : 0,
                  }
                : null,
              wind: s.L.wind.map((w) => ({
                x0: w.x0,
                x1: w.x1,
                dir: w.dir,
                y0: w.y0,
                y1: w.y1,
              })),
              boulders: r.boulders
                .filter((o) => o.state === 'roll')
                .map((o) => ({ x: o.x, dir: o.dir })),
              alcoves: r.spec.alcoves || [],
              keys: r.keys
                .filter((k) => !k.taken)
                .map((k) => ({ x: k.img.x, y: k.img.y, carried: !!k.carrier })),
              held: r.held,
              doors: r.doors.filter((d) => !d.open).map((d) => d.x),
              blocks: r.blocks.getChildren().map((o) => ({ x: o.x, y: o.y })),
              gates: r.gates.map((g) => ({
                x: g.x,
                open: g.open,
                plates: g.spec.plates.map((i) => r.plates[i].x),
              })),
              plates: r.plates.map((p) => ({
                x: p.x,
                y: p.y,
                pressed: p.pressed,
              })),
              escape: r.escape
                ? { on: r.escape.on, front: r.escape.front }
                : null,
              fuel: r.fuel,
            };
          })(),
        };
      });
      if (
        tick % 40 === 0 ||
        s.mode === 'dead' ||
        (process.env.LOGX &&
          process.env.LOGX.split(',').some(
            (v) => Math.abs(s.x - Number(v)) < 200,
          ))
      )
        console.log(index, tick, JSON.stringify(s));
      if (s.cp) reachedFlag = true;
      if (s.mode === 'dead') {
        for (const k of [...held]) await key(k, false);
        lastJump = -1000;
        lastDown = -1000;
        jumpUntil = 0;
        crownTarget = null;
        lastCrown = -1e9;
        galleryBack = null;
        await page.waitForTimeout(150);
        continue;
      }
      if (s.mode !== 'play') {
        console.log('NONPLAY', JSON.stringify(s));
        assert.equal(s.mode, 'clear');
        break;
      }
      assert.ok(s.lives > 0, 'no game over');
      let dir = 1,
        run = true,
        jump = false,
        down = false;
      if (index === 0) run = true;
      if (index === 28 && !s.cp && s.x > 298 * 24 && s.x < 307 * 24) {
        dir = s.x > 299 * 24 + 12 ? -1 : 0;
        run = false;
      }
      // Board any camel from the near bank, stand still while it crosses,
      // jump to the receiving bank. Every crossing is made with actual keys.
      const ci = s.camels.findIndex(
        (c) => s.x > c.min - 120 && s.x < c.max + 112,
      );
      if (ci >= 0) {
        const c = s.camels[ci];
        run = false;
        if (s.riding && Math.abs(s.x - (c.x + 60)) < 85) {
          ridden.add(ci);
          if (
            process.env.PILOT_CAMEL_REVERSE === '1' &&
            !reversed.has(ci) &&
            c.x > c.min + 200 &&
            c.x < c.max - 100
          ) {
            await page.screenshot({ path: `${SHOTS}/camel-${ci}-forward.png` });
            await key('ArrowRight', false);
            await key('Space', false);
            await key('ArrowLeft', true);
            await page.waitForTimeout(650);
            await page.screenshot({
              path: `${SHOTS}/camel-${ci}-backward.png`,
            });
            const back = await page.evaluate((ci) => {
              const s = window.hawari.scene.getScene('alley'),
                c = s.siwa.camels[ci];
              return { riding: s.riding, x: c.img.x, flip: c.img.flipX };
            }, ci);
            assert.ok(back.riding, 'player stays seated while reversing');
            assert.ok(back.x < c.x - 20, 'left steers camel backward');
            assert.equal(back.flip, false, 'returning camel faces left');
            await key('ArrowLeft', false);
            reversed.add(ci);
            continue;
          }
          dir = 0;
          if (c.x > c.max - 20) {
            dir = 1;
            jump = true;
          }
        } else {
          dir = s.x < c.x + 35 ? 1 : 0;
          jump = s.ground && s.x > c.x - 55;
        }
      } else if (s.puzzle) {
        const i = s.puzzle.stations.findIndex(
          (col, i) => s.puzzle.values[i] !== s.puzzle.target[i],
        );
        if (i >= 0) {
          const x = s.puzzle.stations[i] * 24 + 12;
          if (s.x > x + 23) {
            dir = -1;
          }
          if (Math.abs(s.x - x) < 23) {
            dir = 0;
            run = false;
            if (s.now - lastDown > 220) {
              down = true;
              lastDown = s.now;
            }
          }
        }
      }
      if (s.x > s.exit + 15) {
        dir = -1;
        run = false;
      }
      const gap = s.abyss.slice(1, 3).some(Boolean);
      const enemy = s.enemies.some(
        (e) =>
          e.x > s.x - 12 &&
          e.x < s.x + 125 &&
          e.y > s.feet - 36 &&
          e.y < s.feet + 18,
      );
      // Ferry crossings (Salt Mirage): the pans float at crust level.
      // Wait on the bank, walk aboard when one slides in, stand for the
      // ride, then walk off onto the far crust.
      const ferry = s.pans.find(
        (p) =>
          Math.abs(p.top - s.feet) < 12 &&
          s.x > p.x - 8 * 24 &&
          s.x < p.max + 60,
      );
      if (ferry) {
        run = false;
        jump = false;
        const fmin = ferry.min;
        // On the slab even while it still sits flush with the bank.
        const riding =
          (s.abyss[0] || (s.x > ferry.x + 4 && s.x < ferry.x + 44)) &&
          Math.abs(s.feet - ferry.top) < 6 &&
          s.x > ferry.x - 20 &&
          s.x < ferry.x + 56;
        if (riding) {
          // Docked at the far bank: walk off. Otherwise hold the pan's center.
          if (ferry.x > ferry.max - 3) dir = 1;
          else {
            const c = ferry.x + 24;
            dir = Math.abs(s.x - c) < 8 ? 0 : Math.sign(c - s.x);
          }
        } else if (s.abyss[1] || s.abyss[2]) {
          // On the bank over the brine: board only once it has docked.
          dir = ferry.x < fmin + 4 ? 1 : 0;
        } else {
          dir = 1;
          if (s.ground && (s.wall || enemy)) jump = true;
        }
      }
      if (ci < 0 && !ferry && s.ground && (s.wall || enemy || gap)) jump = true;
      // ── Signature mechanics, played the way a person reads them. ──
      const g = s.sig;
      if (g && g.kind === 'grove') {
        // Palm crowns: the way over walls and wide ponds. Land on the
        // nearest crown ahead, bounce, and drift on to the next.
        const ahead = s.crowns
          .filter(
            (c) => c.x > s.x - 140 && c.x < s.x + 230 && c.x > lastCrown + 30,
          )
          .sort((p, q) => p.x - q.x);
        const blocked = s.wall || s.abyss.slice(1, 4).some(Boolean);
        if (s.ground && blocked && ahead.length) {
          const c = ahead[0];
          crownTarget = c.x;
        }
        if (crownTarget !== null) {
          const dx = crownTarget - s.x;
          run = false;
          if (s.ground) {
            if (
              s.feet < 999 &&
              Math.abs(
                s.feet -
                  (s.crowns.find((c) => Math.abs(c.x - crownTarget) < 40)
                    ?.top ?? -99),
              ) < 6
            ) {
              crownTarget = null;
            } else if (Math.abs(dx) < 12) {
              dir = 0;
              jump = true;
            } else {
              // From a bank across a pond gap: run and jump at the edge.
              dir = Math.sign(dx);
              jump = s.abyss.slice(1, 3).some(Boolean) && dx > 0;
              run = dx > 90;
            }
          } else {
            dir =
              s.vy > 0
                ? Math.abs(dx) < 8
                  ? 0
                  : Math.sign(dx)
                : Math.abs(dx) < 8
                  ? 0
                  : Math.sign(dx);
            run = Math.abs(dx) > 60;
          }
        }
        if (s.vy < -520) {
          // Just bounced: aim for the next crown or the top of the wall.
          const here = s.crowns
            .filter((c) => Math.abs(c.x - s.x) < 50)
            .map((c) => c.x);
          if (here.length) lastCrown = Math.max(...here);
          crownTarget = null;
          const next = s.crowns
            .filter((c) => c.x > lastCrown + 30 && c.x < s.x + 260)
            .sort((p, q) => p.x - q.x)[0];
          if (next) crownTarget = next.x;
          dir = 1;
        }
        if (crownTarget !== null && crownTarget < s.x - 120) crownTarget = null;
        // A shaking bunch just ahead: wait for it to drop, then go.
        const due = g.bunches.find(
          (b) => b.left < 1.15 && b.x > s.x + 6 && b.x < s.x + 120,
        );
        const falling = g.falling.some((f) => f.x > s.x - 10 && f.x < s.x + 90);
        if ((due || falling) && s.ground) {
          dir = 0;
          jump = false;
        }
      }
      if (g && g.kind === 'shali') {
        run = true;
        const lump = g.lumps.find((l) => l.x > s.x + 20 && l.x < s.x + 100);
        if (lump && s.ground && !g.escape?.on) {
          dir = 0;
          jump = false;
        }
        const fall = g.falling.some((f) => f.x > s.x - 10 && f.x < s.x + 60);
        if (fall && s.ground && !g.escape?.on) dir = 0;
      }
      if (
        g &&
        g.kind === 'qibli' &&
        g.gust &&
        !(s.boss && s.boss.hp > 0 && s.boss.state !== 'idle')
      ) {
        const zone = g.wind.find(
          (w) => s.x > w.x0 - 72 && s.x < w.x1 && s.y > w.y0 - 40 && s.y < w.y1,
        );
        const edge = s.abyss.slice(1, 5).some(Boolean);
        if (zone && zone.dir < 0 && edge && s.ground) {
          // Headwind: only jump a gap in the calm, with time to land.
          const calm = !g.gust.on && g.gust.wait > 1100;
          if (!calm) {
            dir = 0;
            jump = false;
          }
        }
        if (
          zone &&
          zone.dir > 0 &&
          s.abyss.slice(1, 5).some(Boolean) &&
          s.ground
        ) {
          // Tailwind: jump the wide gap with the gust at your back.
          run = true;
          if (!(g.gust.on && g.gust.left > 1300)) {
            dir = 0;
            jump = false;
          } else {
            dir = 1;
            jump = s.abyss[1] || s.abyss[2];
          }
        }
      }
      if (g && g.kind === 'plateau') {
        run = true;
        const back = g.boulders.find((o) => o.dir < 0);
        if (back) {
          const al = g.alcoves
            .map(([a, b]) => ((a + b + 1) / 2) * 24)
            .filter((x) => x < back.x - 60)
            .sort((p, q) => Math.abs(p - s.x) - Math.abs(q - s.x))[0];
          if (al !== undefined && back.x > s.x - 70) {
            dir = Math.abs(s.x - al) < 6 ? 0 : Math.sign(al - s.x);
            run = Math.abs(s.x - al) > 60;
            jump = false;
          }
        }
      }
      if (g && g.kind === 'valley') {
        const door = g.doors
          .filter((x) => x > s.x - 10)
          .sort((p, q) => p - q)[0];
        if (g.held === 0 && door !== undefined) {
          const k = g.keys
            .filter((k) => k.x < door && k.x < s.x - 16)
            .sort((p, q) => q.x - p.x)[0];
          if (k) {
            dir = -1;
            run = false;
            if (k.carried && Math.abs(k.x - s.x) < 70 && s.ground) jump = true;
          } else if (door - s.x < 40) {
            // A carried key ahead of us: stomp its mummy.
            dir = 0;
          }
        }
      }
      if (g && g.kind === 'gallery') {
        const blk = g.blocks.find(
          (o) => o.x - s.x > 0 && o.x - s.x < 70 && Math.abs(o.y - s.y) < 40,
        );
        if (blk) {
          run = false;
          jump = false;
          dir = 1;
        }
        const gate = g.gates.find(
          (q) => !q.open && q.x > s.x && q.x - s.x < 50,
        );
        if (gate && s.ground) {
          // Shut in front of us: back to its farthest plate.
          galleryBack = Math.max(...gate.plates);
        }
        if (galleryBack !== null) {
          const target = galleryBack;
          dir = Math.abs(s.x - target) < 8 ? 0 : Math.sign(target - s.x);
          run = true;
          jump = false;
          const on = g.plates.find((p) => Math.abs(p.x - target) < 4)?.pressed;
          if (on || Math.abs(s.x - target) < 8) galleryBack = null;
        }
      }
      if (g && g.kind === 'horizon') {
        // The rope: stand at it and hold jump to climb; hop off at the top.
        const ropeX = 31 * 24 + 12;
        if (s.x > ropeX - 120 && s.x < ropeX + 14 && s.feet > 24 * 24 + 6) {
          dir = Math.abs(s.x - ropeX) < 5 ? 0 : Math.sign(ropeX - s.x);
          run = false;
          jump = Math.abs(s.x - ropeX) < 8 || s.hanging;
          if (s.hanging) jumpUntil = Infinity;
        } else if (s.hanging) {
          dir = 1;
          jump = true;
        }
        const lift = s.lifts.find(
          (m) => s.x > m.x - 3 * 24 && s.x < m.x + 3 * 24,
        );
        if (lift) {
          const on =
            Math.abs(s.feet - lift.top) < 8 &&
            s.x > lift.x - 20 &&
            s.x < lift.x + 44;
          run = false;
          if (on) {
            dir =
              Math.abs(s.x - (lift.x + 12)) < 6
                ? 0
                : Math.sign(lift.x + 12 - s.x);
            jump = false;
            if (lift.top < 16 * 24 + 4) {
              dir = 1;
              jump = true;
            }
          } else if (s.x < lift.x - 10) {
            // Hop aboard while it sits low.
            const low = lift.top > s.feet - 34;
            dir = low ? 1 : 0;
            jump = low && s.ground && s.x > lift.x - 60;
          }
        }
        // Stuck on the lower course against the summit face: walk back
        // to the first step and climb again.
        if (s.wall && s.x > 74 * 24 && s.x < 80 * 24 && s.feet > 15 * 24) {
          dir = -1;
          run = true;
          jump = false;
        }
      }

      const route = process.env.PILOT_SECRETS === '1' ? detour[waypoint] : null;
      if (route && s.x > (detour[0].x - 6) * 24) {
        const tx = route.x * 24 + 12;
        run = false;
        dir = Math.abs(tx - s.x) < 9 ? 0 : Math.sign(tx - s.x);
        jump = s.ground && (s.feet > route.feet + 10 || s.wall);
        if (Math.abs(tx - s.x) < 15 && Math.abs(s.feet - route.feet) < 12)
          waypoint++;
      }
      if (
        !s.cp &&
        s.x > s.checkpointX - 100 &&
        s.x < s.checkpointX + 180 &&
        ci < 0
      ) {
        const delta = s.checkpointX - s.x;
        dir = Math.abs(delta) < 8 ? 0 : Math.sign(delta);
        run = false;
        jump = false;
        jumpUntil = 0;
      }
      // Qibli: salt the charge to drop him, then stomp the exposed tail.
      // Prism scarab: solve the mirrors (puzzle code above), then stomp it
      // while its shield is open.
      if (s.boss && s.boss.hp > 0 && s.boss.state === 'exposed') {
        const dx = s.boss.x - s.x;
        dir = Math.abs(dx) < 20 ? 0 : Math.sign(dx);
        run = false;
        if (Math.abs(dx) < 85 && Math.abs(dx) > 30 && s.ground) jump = true;
      }
      // Guarded: hop over the lunge (landing on it just bounces off).
      if (s.boss && s.boss.hp > 0 && s.boss.state === 'guard') {
        const dx = s.boss.x - s.x;
        if (Math.abs(dx) < 95 && Math.abs(dx) > 10 && s.ground) jump = true;
      }
      if (
        s.boss &&
        s.boss.hp > 0 &&
        !['guard', 'exposed', 'idle'].includes(s.boss.state)
      ) {
        const dx = s.boss.x - s.x,
          toward = Math.sign(dx) || 1;
        if (s.boss.state === 'stunned') {
          dir = toward;
          run = true;
          if (Math.abs(dx) < 70 && s.ground) jump = true;
        } else if (s.boss.state === 'tell') {
          // Face him and hold the on-screen salt button for the tell.
          dir = Math.abs(dx) > 70 ? toward : 0;
          run = false;
          if (tb && Math.abs(dx) < 260) {
            await setPt(3, [tb.x + tb.width / 2, tb.y + tb.height / 2]);
            throwHeld = true;
            lastShot = s.now;
          }
        } else {
          // Keep a readable gap while he hovers, slams or buries.
          dir = Math.abs(dx) < 96 ? -toward : Math.abs(dx) > 170 ? toward : 0;
          run = Math.abs(dx) < 96;
        }
        const w = s.waves.find(
          (w) => Math.abs(w.x - s.x) < 64 && Math.sign(w.x - s.x) === toward,
        );
        if (w && s.ground) jump = true;
      }
      // Armed: throw at a walker ahead, the way a person clears the path.
      const telling = s.boss && s.boss.hp > 0 && s.boss.state === 'tell';
      if (
        !telling &&
        s.power === 2 &&
        !(s.boss && s.boss.state !== 'idle') &&
        s.enemies.some(
          (e) => e.x > s.x + 20 && e.x < s.x + 230 && Math.abs(e.y - s.y) < 40,
        ) &&
        s.now - lastShot > 380
      ) {
        // Tap without stalling the loop: release on the next frame.
        if (tb) await setPt(3, [tb.x + tb.width / 2, tb.y + tb.height / 2]);
        throwHeld = true;
        lastShot = s.now;
      } else if (throwHeld && !telling) {
        await setPt(3, null);
        throwHeld = false;
      }
      // Siwa: if the meter is low, walk to an open spring and drink.
      if (
        s.thirst != null &&
        s.thirst < 25 &&
        Array.isArray(s.springs) &&
        !(s.boss && s.boss.state === 'stunned')
      ) {
        const p = s.springs
          .filter((o) => !o.buried && Math.abs(o.x - s.x) < 480)
          .sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0];
        if (p) {
          const dx = p.x - s.x;
          if (Math.abs(dx) > 12) {
            dir = Math.sign(dx);
            run = Math.abs(dx) > 40;
            jump = s.ground && s.abyss.slice(1, 3).some(Boolean) && dx > 0;
          } else {
            dir = 0;
            run = false;
            jump = false;
          }
        }
      }
      // Hanging on a ledge: press jump to pull up.
      if (
        !s.ground &&
        Math.abs(s.vy) < 1 &&
        !s.hanging &&
        s.now - lastJump > 450
      ) {
        await key('Space', true);
        await page.waitForTimeout(60);
        await key('Space', false);
        lastJump = s.now;
      }
      if (s.vy > 0) jumpUntil = 0;
      if (jump && s.ground && !held.has('Space') && s.now - lastJump > 450) {
        jumpUntil = Infinity;
        lastJump = s.now;
      }
      await key('ArrowDown', down);
      await key('Shift', run);
      await key('ArrowRight', dir > 0);
      await key('ArrowLeft', dir < 0);
      await key('Space', s.now < jumpUntil);
      if (tick % 250 === 0)
        await page.screenshot({
          path: `${SHOTS}/pilot-${index + 1}-${tick}.png`,
        });
      samples.push(s);
      await page.waitForTimeout(16);
    }
    const end = await page.evaluate(() => {
      const s = window.hawari.scene.getScene('alley');
      return {
        mode: s.mode,
        lives: s.lives,
        elapsed: s.elapsed,
        secret: s.secretFound,
        thirst: s.siwa?.thirst,
        bossHits: window.__bossHits,
      };
    });
    console.log(
      'END',
      index,
      JSON.stringify({
        end,
        reachedFlag,
        reversed: [...reversed],
        ridden: [...ridden],
        wallSeconds: (Date.now() - start) / 1000,
      }),
    );
    assert.equal(end.mode, 'clear');
    if (process.env.PILOT_SECRETS === '1')
      assert.equal(end.secret, true, 'optional secret reached using keys');
    assert.ok(reachedFlag);
    assert.ok(
      end.lives >= 1,
      'journey finishes within the normal three-life budget',
    );
    if (index === 28 && process.env.PILOT_CAMEL_REVERSE === '1')
      assert.equal(reversed.size, process.env.PILOT_CHECKPOINT === '1' ? 1 : 2);
    await page.screenshot({ path: `${SHOTS}/pilot-${index + 1}-clear.png` });
    await page.close();
    await ctx.close();
  }
} finally {
  await b.close();
}
