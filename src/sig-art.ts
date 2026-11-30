// Code-drawn art for the Siwa and Giza signature systems (no image files):
// palm crowns and date bunches, brine, falling karshif, the collapse dust,
// the boulder, temple keys, sealed doors, braziers, push-blocks, plates
// and gates.
import Phaser from 'phaser';
import { disc, poly, rect, tex } from './art-kit';

type C = CanvasRenderingContext2D;

function frond(
  c: C,
  x: number,
  y: number,
  dx: number,
  dy: number,
  col: string,
) {
  // A curved frond with leaflets along the rib.
  c.strokeStyle = col;
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x, y);
  const mx = x + dx * 0.55,
    my = y + dy * 0.2 - 8;
  c.quadraticCurveTo(mx, my, x + dx, y + dy);
  c.stroke();
  c.lineWidth = 1;
  for (let t = 0.2; t < 1; t += 0.12) {
    const px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * (x + dx),
      py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * my + t * t * (y + dy);
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + Math.sign(dx || 1) * 3, py + 6);
    c.moveTo(px, py);
    c.lineTo(px - Math.sign(dx || 1) * 2, py + 6);
    c.stroke();
  }
}

export function makeSigArt(scene: Phaser.Scene) {
  if (scene.textures.exists('sig-boulder')) return;
  // ── Grove ──
  tex(scene, 'sig-crown', 96, 40, (c) => {
    for (const [dx, dy, col] of [
      [-44, 14, '#2f6a26'],
      [44, 14, '#2f6a26'],
      [-34, 2, '#3e8430'],
      [34, 2, '#3e8430'],
      [-18, -10, '#4c9a38'],
      [18, -10, '#4c9a38'],
      [-40, 22, '#25581f'],
      [40, 22, '#25581f'],
    ] as [number, number, string][])
      frond(c, 48, 20, dx, dy, col);
    // The springy heart of the crown: a woven pad the hero lands on.
    rect(c, 30, 17, 36, 7, '#6e4a22');
    rect(c, 30, 17, 36, 2, '#a8783a');
    for (let x = 32; x < 66; x += 5) rect(c, x, 19, 2, 4, '#4a3016');
    disc(c, 38, 27, 3, '#8a3a18');
    disc(c, 44, 28, 3, '#a04a1c');
    disc(c, 56, 27, 3, '#8a3a18');
  });
  tex(scene, 'sig-trunk', 12, 24, (c) => {
    rect(c, 1, 0, 10, 24, '#6a4a22');
    rect(c, 2, 0, 3, 24, '#8a6a32');
    for (let y = 2; y < 24; y += 6) {
      rect(c, 1, y, 10, 2, '#4a3016');
      rect(c, 0, y + 1, 2, 2, '#4a3016');
      rect(c, 10, y + 1, 2, 2, '#4a3016');
    }
  });
  tex(scene, 'sig-fronds', 80, 36, (c) => {
    for (const [dx, dy, col] of [
      [-36, 16, '#2f6a26'],
      [36, 16, '#2f6a26'],
      [-26, 0, '#3e8430'],
      [26, 0, '#3e8430'],
      [-10, -12, '#4c9a38'],
      [12, -12, '#4c9a38'],
    ] as [number, number, string][])
      frond(c, 40, 18, dx, dy, col);
  });
  tex(scene, 'sig-bunch', 22, 26, (c) => {
    rect(c, 10, 0, 2, 6, '#c8a040');
    const dot = (x: number, y: number) => {
      disc(c, x, y, 3, '#5a2410');
      disc(c, x, y, 2, '#b0501c');
      rect(c, x - 1, y - 2, 1, 1, '#f0a060');
    };
    for (const [x, y] of [
      [7, 8],
      [11, 7],
      [15, 8],
      [5, 12],
      [9, 12],
      [13, 12],
      [17, 12],
      [7, 16],
      [11, 16],
      [15, 16],
      [9, 20],
      [13, 20],
      [11, 23],
    ])
      dot(x, y);
  });
  tex(scene, 'sig-shadow', 32, 8, (c) => {
    c.fillStyle = '#2a140888';
    c.beginPath();
    c.ellipse(16, 4, 15, 3.5, 0, 0, Math.PI * 2);
    c.fill();
  });
  // ── Salt lake ──
  tex(scene, 'sig-brine', 24, 20, (c) => {
    rect(c, 0, 0, 24, 20, '#3aa8b866');
    rect(c, 0, 0, 24, 3, '#c8f4f0cc');
    rect(c, 3, 6, 6, 1, '#e8ffffaa');
    rect(c, 14, 10, 7, 1, '#e8ffff88');
    rect(c, 0, 16, 24, 4, '#1a6a7a88');
  });
  // ── Shali ──
  tex(scene, 'sig-lump', 22, 16, (c) => {
    poly(
      c,
      [
        [1, 3],
        [8, 0],
        [16, 1],
        [21, 6],
        [18, 14],
        [9, 16],
        [2, 12],
      ],
      '#7a5230',
    );
    poly(
      c,
      [
        [4, 4],
        [10, 2],
        [15, 3],
        [12, 8],
        [5, 9],
      ],
      '#a87848',
    );
    rect(c, 9, 10, 6, 1, '#4a3018');
  });
  tex(scene, 'sig-crackmark', 24, 10, (c) => {
    c.strokeStyle = '#2a1a10';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(2, 0);
    c.lineTo(8, 5);
    c.lineTo(6, 10);
    c.moveTo(8, 5);
    c.lineTo(16, 4);
    c.lineTo(22, 9);
    c.stroke();
  });
  tex(scene, 'sig-rubble', 30, 8, (c) => {
    for (const [x, y, r, col] of [
      [5, 5, 3, '#7a5230'],
      [12, 4, 4, '#8a6038'],
      [20, 5, 3, '#6a4428'],
      [26, 6, 2, '#a87848'],
    ] as [number, number, number, string][])
      disc(c, x, y, r, col);
  });
  tex(scene, 'sig-dust', 96, 64, (c) => {
    const g = c.createLinearGradient(0, 0, 96, 0);
    g.addColorStop(0, '#6a4a2aff');
    g.addColorStop(0.55, '#b08858dd');
    g.addColorStop(1, '#e0c09000');
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 64);
    for (let i = 0; i < 26; i++) {
      const x = (i * 37) % 80,
        y = (i * 23) % 60;
      disc(c, x, y, 3 + (i % 4), '#d8b88066');
    }
  });
  // ── Plateau ──
  tex(scene, 'sig-boulder', 76, 76, (c) => {
    disc(c, 38, 38, 36, '#3a2a18');
    disc(c, 38, 38, 34, '#9a7848');
    disc(c, 32, 31, 26, '#b8935a');
    disc(c, 26, 24, 12, '#d6b47a');
    c.strokeStyle = '#5a4026';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(12, 44);
    c.lineTo(28, 40);
    c.lineTo(36, 56);
    c.moveTo(46, 14);
    c.lineTo(52, 30);
    c.lineTo(66, 34);
    c.moveTo(40, 66);
    c.lineTo(50, 50);
    c.stroke();
    // A carved mark so the roll reads.
    c.strokeStyle = '#6a4a2a';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(38, 38, 14, 0.4, 2.2);
    c.stroke();
  });
  // ── Valley ──
  tex(scene, 'sig-key', 22, 14, (c) => {
    // An ankh-headed bronze key.
    c.strokeStyle = '#f0c048';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(5, 7, 3.5, 4.5, 0, 0, Math.PI * 2);
    c.stroke();
    rect(c, 8, 6, 13, 3, '#f0c048');
    rect(c, 16, 9, 2, 4, '#f0c048');
    rect(c, 19, 9, 2, 3, '#f0c048');
    rect(c, 9, 6, 11, 1, '#fff0b0');
  });
  tex(scene, 'sig-door', 24, 144, (c) => {
    rect(c, 0, 0, 24, 144, '#3a2a1c');
    rect(c, 2, 0, 20, 144, '#7a6040');
    for (let y = 0; y < 144; y += 24) rect(c, 2, y, 20, 2, '#4a3624');
    // Seal: a cartouche with a keyhole.
    rect(c, 5, 52, 14, 34, '#c8a060');
    rect(c, 6, 53, 12, 32, '#8a3a22');
    disc(c, 12, 64, 3, '#1a0e08');
    rect(c, 11, 66, 2, 8, '#1a0e08');
    rect(c, 5, 52, 14, 2, '#f0d090');
  });
  tex(scene, 'giza-lantern-off', 24, 28, (c) => {
    rect(c, 9, 14, 6, 14, '#4a3a2a');
    rect(c, 3, 10, 18, 5, '#6a5038');
    rect(c, 3, 10, 18, 1, '#8a7050');
    rect(c, 7, 7, 10, 3, '#2a1e14');
  });
  tex(scene, 'giza-lantern-on', 24, 28, (c) => {
    rect(c, 9, 14, 6, 14, '#4a3a2a');
    rect(c, 3, 10, 18, 5, '#6a5038');
    poly(
      c,
      [
        [5, 10],
        [8, 2],
        [11, 6],
        [13, 0],
        [16, 5],
        [19, 10],
      ],
      '#ff8a20',
    );
    poly(
      c,
      [
        [8, 10],
        [11, 4],
        [13, 7],
        [16, 10],
      ],
      '#ffe080',
    );
  });
  // ── Gallery ──
  tex(scene, 'sig-block', 48, 48, (c) => {
    rect(c, 0, 0, 48, 48, '#5a4630');
    rect(c, 2, 2, 44, 44, '#c8a86a');
    rect(c, 2, 2, 44, 4, '#e8cc8e');
    rect(c, 2, 42, 44, 4, '#9a7c48');
    // Eye of Horus, carved.
    c.strokeStyle = '#3a2a18';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(24, 22, 11, 5, 0, 0, Math.PI * 2);
    c.stroke();
    disc(c, 24, 22, 3, '#2a6a78');
    c.beginPath();
    c.moveTo(18, 27);
    c.lineTo(16, 36);
    c.moveTo(26, 27);
    c.quadraticCurveTo(30, 36, 36, 32);
    c.stroke();
    rect(c, 12, 14, 24, 2, '#3a2a18');
  });
  tex(scene, 'sig-plate', 48, 8, (c) => {
    rect(c, 0, 0, 48, 8, '#3a2a18');
    rect(c, 2, 1, 44, 5, '#8a9aa0');
    rect(c, 2, 1, 44, 1, '#c8d8e0');
    rect(c, 20, 2, 8, 3, '#4ad0c0');
  });
  tex(scene, 'sig-gate', 24, 216, (c) => {
    rect(c, 0, 0, 24, 216, '#2a2016');
    rect(c, 3, 0, 18, 216, '#8a7450');
    for (let y = 8; y < 216; y += 16) rect(c, 3, y, 18, 2, '#5a4a32');
    rect(c, 10, 0, 4, 216, '#6a5638');
    rect(c, 3, 200, 18, 16, '#4a3a26');
  });
}
