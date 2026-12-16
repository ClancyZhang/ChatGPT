// Deterministic synthetic sensor images. No photographs, network or browser needed.
// The fixture renderer deliberately does not call Pointing.project or StarVision.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const zlib = require('node:zlib');
const A = require('../vendor/astronomy.browser.min.js');

const RAD = Math.PI / 180;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => { const n = Math.hypot(...v); return v.map(x => x / n); };
function metadata(frame) {
  return { ...frame, az: (360 + Math.atan2(frame.forward[0], frame.forward[1]) / RAD) % 360,
    alt: Math.asin(clamp(frame.forward[2], -1, 1)) / RAD };
}

// Rodrigues rotation gives a known independent physical camera perturbation.
function rotation(axis, degrees) {
  const k = unit(axis), c = Math.cos(degrees * RAD), s = Math.sin(degrees * RAD);
  return v => { const p = cross(k, v), q = dot(k, v); return v.map((x, i) => x * c + p[i] * s + k[i] * q * (1 - c)); };
}
function rotateFrame(frame, axis, degrees) {
  const r = rotation(axis, degrees);
  return metadata({ right: r(frame.right), up: r(frame.up), forward: r(frame.forward) });
}
function camera(az, alt, roll = 0) {
  const forward = [Math.sin(az * RAD) * Math.cos(alt * RAD), Math.cos(az * RAD) * Math.cos(alt * RAD), Math.sin(alt * RAD)];
  const right = unit(cross(forward, [0, 0, 1]));
  const frame = metadata({ right, up: cross(right, forward), forward });
  return rotateFrame(frame, forward, roll);
}
function project(v, frame, focal, width, height) {
  const z = dot(v, frame.forward);
  if (z <= 0) return null;
  return { x: width / 2 + focal * dot(v, frame.right) / z,
    y: height / 2 - focal * dot(v, frame.up) / z };
}
function ray(x, y, frame, focal, width, height) {
  const X = (x - width / 2) / focal, Y = -(y - height / 2) / focal;
  return unit(frame.forward.map((v, i) => v + X * frame.right[i] + Y * frame.up[i]));
}
function focal(width, height, longSideDegrees = 68) {
  return Math.max(width, height) / (2 * Math.tan(longSideDegrees * RAD / 2));
}
function angularError(a, b) {
  return Math.acos(clamp(dot(a.forward, b.forward), -1, 1)) / RAD;
}
function rotationError(a, b) {
  const trace = ['right', 'up', 'forward'].reduce((sum, key) => sum + dot(a[key], b[key]), 0);
  return Math.acos(clamp((trace - 1) / 2, -1, 1)) / RAD;
}
function random(seed = 7) {
  let state = seed >>> 0;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return (state + 0.5) / 4294967296; };
}
function normal(rng) {
  return Math.sqrt(-2 * Math.log(rng())) * Math.cos(2 * Math.PI * rng());
}
let rows;
function realCatalog(when = '2026-12-15T14:00:00Z', latitude = 39.9042, longitude = 116.4074) {
  if (!rows) {
    const ctx = vm.createContext({});
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../vendor/catalog.js'), 'utf8'), ctx);
    rows = vm.runInContext('stars', ctx);
  }
  const time = new Date(when), obs = new A.Observer(latitude, longitude, 0);
  const r = A.Rotation_EQJ_HOR(time, obs), t = A.MakeTime(time);
  return Array.from(rows, ([id, ra, dec, mag]) => {
    const c = Math.cos(dec * RAD);
    const q = A.RotateVector(r, new A.Vector(Math.cos(ra * RAD) * c, Math.sin(ra * RAD) * c, Math.sin(dec * RAD), t));
    // Astronomy's HOR frame is north, west, up. Camera world is east, north, up.
    return { id, mag, v: [-q.y, q.x, q.z] };
  });
}
function visible(stars, frame, f, width, height, margin = 8) {
  return stars.map(star => ({ ...star, point: project(star.v, frame, f, width, height) }))
    .filter(s => s.point && s.point.x >= margin && s.point.y >= margin && s.point.x < width - margin && s.point.y < height - margin)
    .sort((a, b) => a.mag - b.mag);
}

function render({ width = 480, height = 360, frame = camera(130, 43), focal: f = focal(width, height),
  stars = [], seed = 173, background = 10, noise = 1.5, gradient = 7, sigma = 1.2,
  maxStars = 40, missing = [], hotPixels = 0, outliers = 0, blobs = [], mirror = false,
  distortion = 0, signal = 1 } = {}) {
  const rng = random(seed), values = new Float32Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    values[y * width + x] = background + gradient * (x / width + y / height) / 2 + noise * normal(rng);
  }
  function gaussian(x, y, amplitude, sx = sigma, sy = sx) {
    const rx = Math.ceil(4 * sx), ry = Math.ceil(4 * sy);
    for (let j = Math.max(0, Math.floor(y) - ry); j <= Math.min(height - 1, Math.ceil(y) + ry); j++) {
      for (let i = Math.max(0, Math.floor(x) - rx); i <= Math.min(width - 1, Math.ceil(x) + rx); i++) {
        const u = (i + 0.5 - x) / sx, v = (j + 0.5 - y) / sy;
        values[j * width + i] += amplitude * Math.exp(-(u * u + v * v) / 2);
      }
    }
  }
  const selected = visible(stars, frame, f, width, height).filter(s => !missing.includes(s.id)).slice(0, maxStars);
  const truth = [];
  for (const s of selected) {
    let { x, y } = s.point;
    if (distortion) {
      const dx = (x - width / 2) / f, dy = (y - height / 2) / f, k = 1 + distortion * (dx * dx + dy * dy);
      x = width / 2 + (x - width / 2) * k; y = height / 2 + (y - height / 2) * k;
    }
    const amplitude = signal * (45 + 130 * Math.pow(10, -0.17 * Math.max(-1, s.mag)));
    gaussian(x, y, amplitude);
    truth.push({ id: s.id, x, y, v: s.v, mag: s.mag });
  }
  for (let i = 0; i < outliers; i++) {
    gaussian(12 + rng() * (width - 24), 12 + rng() * (height - 24), 65 + rng() * 80, 1 + rng() * 0.35);
  }
  for (const b of blobs) gaussian(b.x, b.y, b.amplitude ?? 190, b.sx ?? 12, b.sy ?? b.sx ?? 12);
  for (let i = 0; i < hotPixels; i++) values[Math.floor(rng() * values.length)] = 255;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const dest = 4 * (y * width + (mirror ? width - 1 - x : x)), value = clamp(values[y * width + x], 0, 255);
    data[dest] = value; data[dest + 1] = value; data[dest + 2] = value; data[dest + 3] = 255;
  }
  if (mirror) for (const p of truth) p.x = width - p.x;
  return { image: { width, height, data }, truth, frame, focal: f };
}
function artificialStars(points, frame, f, width, height, startId = 900001) {
  return points.map(([x, y], i) => ({ id: startId + i, v: ray(x, y, frame, f, width, height), mag: 0.5 + i * 0.11 }));
}

// Tiny built-in PNG encoder for optional inspectable fixture artifacts.
function crc32(bytes) {
  let crc = -1;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ -1) >>> 0;
}
function chunk(type, data) {
  const tag = Buffer.from(type), length = Buffer.alloc(4), crc = Buffer.alloc(4);
  length.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(Buffer.concat([tag, data])));
  return Buffer.concat([length, tag, data, crc]);
}
function writePNG(filename, { width, height, data }) {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) Buffer.from(data.buffer, data.byteOffset + y * width * 4, width * 4).copy(raw, y * (1 + width * 4) + 1);
  fs.writeFileSync(filename, Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

module.exports = { RAD, clamp, dot, cross, unit, rotation, rotateFrame, camera, project, ray, focal,
  angularError, rotationError, random, realCatalog, visible, render, artificialStars, writePNG };
