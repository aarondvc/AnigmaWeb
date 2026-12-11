import * as THREE from "three";

/*
 * Procedural planet textures, painted once on a 2D canvas (equirectangular,
 * 2:1) and handed to three.js. No image downloads, and every planet looks
 * the same on every visit because the randomness is seeded.
 */

const W = 1024;
const H = 512;

const seeded = (seed) => () => {
  // mulberry32
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const makeCanvas = () => {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  return [c, c.getContext("2d")];
};

const toTexture = (canvas) => {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
};

export const LEGO = ["#E3000B", "#FFCD03", "#006CB7", "#00A650", "#F57D20", "#F4F4F4"];

/** Rows of LEGO bricks with studs seen from above. */
const brick = () => {
  const [c, g] = makeCanvas();
  const rand = seeded(7);
  const rows = 22;
  const bh = H / rows;
  const bw = W / 16; // 16 bricks around: tiles seamlessly
  g.fillStyle = "#1d1d1d";
  g.fillRect(0, 0, W, H);
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 ? bw / 2 : 0;
    for (let i = -1; i < 17; i++) {
      const x = i * bw + offset;
      const color = LEGO[Math.floor(rand() * LEGO.length)];
      g.fillStyle = color;
      g.fillRect(x + 1.5, r * bh + 1.5, bw - 3, bh - 3);
      // top edge highlight + bottom shadow give each brick some bevel
      g.fillStyle = "rgba(255,255,255,0.18)";
      g.fillRect(x + 1.5, r * bh + 1.5, bw - 3, 3);
      g.fillStyle = "rgba(0,0,0,0.22)";
      g.fillRect(x + 1.5, r * bh + bh - 4.5, bw - 3, 3);
      for (const f of [0.27, 0.73]) {
        g.beginPath();
        g.arc(x + bw * f, r * bh + bh / 2, bh * 0.26, 0, Math.PI * 2);
        g.fillStyle = "rgba(255,255,255,0.28)";
        g.fill();
        g.strokeStyle = "rgba(0,0,0,0.25)";
        g.lineWidth = 1.5;
        g.stroke();
      }
    }
  }
  return toTexture(c);
};

/** Pink frosting with drips on top, sponge and cream layers below. */
const cake = () => {
  const [c, g] = makeCanvas();
  const rand = seeded(11);
  g.fillStyle = "#7A4530";
  g.fillRect(0, 0, W, H);
  // cream layers
  g.fillStyle = "#FFF1E0";
  g.fillRect(0, H * 0.66, W, 18);
  g.fillRect(0, H * 0.82, W, 18);
  // frosting with a dripping edge (periodic so it wraps)
  g.fillStyle = "#FF8FB8";
  g.beginPath();
  g.moveTo(0, 0);
  for (let x = 0; x <= W; x += 4) {
    const t = (x / W) * Math.PI * 2;
    const drip = Math.max(0, Math.sin(t * 9) * Math.sin(t * 4 + 1)) * 70;
    g.lineTo(x, H * 0.44 + Math.sin(t * 3) * 12 + drip);
  }
  g.lineTo(W, 0);
  g.closePath();
  g.fill();
  // sprinkles
  const colors = ["#FFD23F", "#3BCEAC", "#FFFFFF", "#5B8CFF"];
  for (let i = 0; i < 260; i++) {
    const x = rand() * W;
    const y = rand() * H * 0.42;
    g.save();
    g.translate(x, y);
    g.rotate(rand() * Math.PI);
    g.fillStyle = colors[i % colors.length];
    g.beginPath();
    g.roundRect(-7, -2, 14, 4, 2);
    g.fill();
    g.restore();
  }
  return toTexture(c);
};

/** Purple world with lighter land and roads wrapping around it. */
const route = () => {
  const [c, g] = makeCanvas();
  const rand = seeded(23);
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, "#6C4CF0");
  grd.addColorStop(1, "#3B1FA8");
  g.fillStyle = grd;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#A996FF";
  for (let i = 0; i < 14; i++) {
    const x = rand() * W;
    const y = H * 0.15 + rand() * H * 0.7;
    const rx = 40 + rand() * 90;
    const ry = 25 + rand() * 50;
    for (const dx of [-W, 0, W]) {
      g.beginPath();
      g.ellipse(x + dx, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
  }
  const road = (phase, amp, yc, freq) => {
    const path = new Path2D();
    for (let x = 0; x <= W; x += 4) {
      const y = yc + Math.sin((x / W) * Math.PI * 2 * freq + phase) * amp;
      if (x === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    g.strokeStyle = "#2A2340";
    g.lineWidth = 16;
    g.stroke(path);
    g.strokeStyle = "#FFD23F";
    g.lineWidth = 2;
    g.setLineDash([10, 10]);
    g.stroke(path);
    g.setLineDash([]);
  };
  road(0, 60, H * 0.42, 2);
  road(2, 40, H * 0.62, 3);
  return toTexture(c);
};

/** Deep navy core for the wireframe planet. */
const wire = () => {
  const [c, g] = makeCanvas();
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, "#173A80");
  grd.addColorStop(1, "#060E26");
  g.fillStyle = grd;
  g.fillRect(0, 0, W, H);
  return toTexture(c);
};

/**
 * Clean white world with a fine blue data grid: the "ledger" that the money
 * flows across. Latitude lines are solid, longitudes dotted.
 */
const flow = () => {
  const [c, g] = makeCanvas();
  const rand = seeded(31);
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, "#FFFFFF");
  grd.addColorStop(1, "#DCE8FF");
  g.fillStyle = grd;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(37, 99, 235, 0.35)";
  g.lineWidth = 2;
  for (let y = H / 12; y < H; y += H / 12) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
  g.fillStyle = "rgba(37, 99, 235, 0.45)";
  for (let x = 0; x < W; x += W / 24) {
    for (let y = 0; y < H; y += 10) g.fillRect(x, y, 2, 4);
  }
  // soft blue "regions" like a choropleth map
  for (let i = 0; i < 12; i++) {
    const x = rand() * W;
    const y = H * 0.15 + rand() * H * 0.7;
    const r = 30 + rand() * 70;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, "rgba(59, 130, 246, 0.35)");
    rg.addColorStop(1, "rgba(59, 130, 246, 0)");
    g.fillStyle = rg;
    for (const dx of [-W, 0, W]) g.fillRect(x + dx - r, y - r, r * 2, r * 2);
  }
  return toTexture(c);
};

/**
 * Silicon world for the HP role: a dark blue circuit board with glowing
 * traces, solder pads and a few small components.
 */
const chip = () => {
  const [c, g] = makeCanvas();
  const rand = seeded(2020);
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, "#0A2A5C");
  grd.addColorStop(0.5, "#0B3D7A");
  grd.addColorStop(1, "#061A3A");
  g.fillStyle = grd;
  g.fillRect(0, 0, W, H);

  // faint grid of the board
  g.strokeStyle = "rgba(0, 150, 214, 0.12)";
  g.lineWidth = 1;
  for (let x = 0; x < W; x += 32) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  for (let y = 0; y < H; y += 32) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }

  // traces: horizontal runs with 45° jogs, ending in solder pads
  const snap = (v) => Math.round(v / 16) * 16;
  for (let i = 0; i < 70; i++) {
    let x = snap(rand() * W);
    let y = snap(H * 0.08 + rand() * H * 0.84);
    const pts = [[x, y]];
    for (let s = 0; s < 3 + Math.floor(rand() * 3); s++) {
      const len = 32 + snap(rand() * 120);
      if (rand() < 0.5) {
        x += len;
      } else {
        const d = (rand() < 0.5 ? -1 : 1) * 16 * (1 + Math.floor(rand() * 3));
        x += Math.abs(d);
        y = Math.min(H * 0.92, Math.max(H * 0.08, y + d));
      }
      pts.push([x, y]);
    }
    const bright = rand() < 0.25;
    for (const dx of [-W, 0]) {
      g.strokeStyle = bright ? "rgba(120, 220, 255, 0.95)" : "rgba(0, 150, 214, 0.6)";
      g.lineWidth = bright ? 3 : 2;
      g.beginPath();
      pts.forEach(([px, py], k) => (k ? g.lineTo(px + dx, py) : g.moveTo(px + dx, py)));
      g.stroke();
      g.fillStyle = bright ? "#B8ECFF" : "#3FB6E8";
      for (const [px, py] of [pts[0], pts[pts.length - 1]]) {
        g.beginPath();
        g.arc(px + dx, py, bright ? 5 : 4, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // small surface-mount parts; a few in the warm red accent
  for (let i = 0; i < 40; i++) {
    const x = rand() * W;
    const y = H * 0.12 + rand() * H * 0.76;
    const w = 10 + rand() * 22;
    const h = 6 + rand() * 10;
    g.fillStyle = rand() < 0.2 ? "#E03A3E" : "#14213D";
    g.fillRect(x, y, w, h);
    g.fillStyle = "#C9D6E8";
    g.fillRect(x - 2, y, 3, h);
    g.fillRect(x + w - 1, y, 3, h);
  }
  return toTexture(c);
};

const painters = { brick, cake, route, wire, flow, chip };
const cache = new Map();

export const planetTexture = (kind) => {
  if (!cache.has(kind)) cache.set(kind, (painters[kind] ?? wire)());
  return cache.get(kind);
};
