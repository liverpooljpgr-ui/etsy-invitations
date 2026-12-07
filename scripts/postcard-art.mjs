/**
 * Cuts the white background off a theme's pictures and writes them as .webp into public/templates/<theme>/v1.
 *   node scripts/postcard-art.mjs <folder of pictures> <theme> [--sheets balloons,confetti] [--fresh]
 * A "sheet" holds several stickers and is split into name-1, name-2 … ; every other picture stays whole, named after its file.
 * --fresh makes the colours a little brighter. A contact sheet (contact.jpg) is written beside the pictures' folder to check the edges.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [from, theme, ...rest] = process.argv.slice(2);
if (!from || !theme) throw new Error("use: node scripts/postcard-art.mjs <folder of pictures> <theme> [--sheets a,b] [--fresh]");
const sheets = new Set((rest[rest.indexOf("--sheets") + 1] ?? "").split(",").filter(() => rest.includes("--sheets")));
const fresh = rest.includes("--fresh");
const out = `public/templates/${theme}/v1`;
fs.mkdirSync(out, { recursive: true });

/** RGBA with the outside white (and enclosed paper-white holes) made see-through */
async function cut(file) {
  const { data, info } = await sharp(file).flatten({ background: "#fff" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info, N = W * H;
  const dist = new Uint8Array(N); // how far from white
  for (let i = 0; i < N; i++) dist[i] = 255 - Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]);
  const bg = new Uint8Array(N), stack = [];
  const push = (i) => { if (!bg[i] && dist[i] <= 14) { bg[i] = 1; stack.push(i); } };
  for (let x = 0; x < W; x++) { push(x); push(N - W + x); }
  for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % W;
    if (x > 0) push(i - 1);
    if (x < W - 1) push(i + 1);
    if (i >= W) push(i - W);
    if (i < N - W) push(i + W);
  }
  const seen = new Uint8Array(N); // holes the outside cannot reach: only paper-white ones of some size
  for (let s = 0; s < N; s++) {
    if (bg[s] || seen[s] || dist[s] > 5) continue;
    const comp = [s]; seen[s] = 1;
    for (let k = 0; k < comp.length; k++) {
      const i = comp[k], x = i % W;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !seen[j] && !bg[j] && dist[j] <= 7) { seen[j] = 1; comp.push(j); }
    }
    if (comp.length > 260) for (const i of comp) bg[i] = 1;
  }
  const near = new Uint8Array(N); // soft edge: pixels beside the background fade by how white they are, and lose that white
  for (let i = 0; i < N; i++) if (bg[i]) {
    const x = i % W, y = (i / W) | 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H) near[(y + dy) * W + x + dx] = 1;
  }
  for (let i = 0; i < N; i++) {
    const p = i * 4;
    if (bg[i]) { data[p + 3] = 0; continue; }
    if (near[i] && dist[i] < 70) {
      const a = Math.max(0.05, (dist[i] - 8) / 62);
      for (let c = 0; c < 3; c++) data[p + c] = Math.max(0, Math.min(255, (data[p + c] - 255 * (1 - a)) / a));
      data[p + 3] = Math.round(255 * a);
    }
  }
  return { data, W, H };
}

/** the separate stickers of a sheet: pixels closer than `gap` belong together */
function split({ data, W, H }, gap = 20) {
  const S = 4, w = Math.ceil(W / S), h = Math.ceil(H / S), r = Math.round(gap / S / 2);
  const m = new Uint8Array(w * h), d = new Uint8Array(w * h), lab = new Int32Array(w * h), boxes = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 40) m[((y / S) | 0) * w + ((x / S) | 0)] = 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h) d[(y + dy) * w + x + dx] = 1;
  for (let s = 0; s < w * h; s++) {
    if (!d[s] || lab[s]) continue;
    const comp = [s], b = { id: boxes.length + 1, x0: w, y0: h, x1: 0, y1: 0, n: 0 };
    lab[s] = b.id;
    for (let k = 0; k < comp.length; k++) {
      const i = comp[k], x = i % w, y = (i / w) | 0;
      if (m[i]) { b.n++; b.x0 = Math.min(b.x0, x); b.y0 = Math.min(b.y0, y); b.x1 = Math.max(b.x1, x); b.y1 = Math.max(b.y1, y); }
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && d[j] && !lab[j]) { lab[j] = b.id; comp.push(j); }
    }
    boxes.push(b);
  }
  return boxes.filter((b) => b.n * S * S > 250).sort((a, b) => (Math.abs(a.y0 - b.y0) > 50 ? a.y0 - b.y0 : a.x0 - b.x0)).map((b) => {
    const x0 = b.x0 * S, y0 = b.y0 * S, cw = Math.min(W, (b.x1 + 1) * S) - x0, ch = Math.min(H, (b.y1 + 1) * S) - y0, part = Buffer.alloc(cw * ch * 4);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (lab[(((y0 + y) / S) | 0) * w + (((x0 + x) / S) | 0)] === b.id) data.copy(part, (y * cw + x) * 4, ((y0 + y) * W + x0 + x) * 4, ((y0 + y) * W + x0 + x) * 4 + 4);
    return { data: part, W: cw, H: ch };
  });
}

async function save({ data, W, H }, name) {
  const trimmed = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 1 }).raw().toBuffer({ resolveWithObject: true });
  let img = sharp(trimmed.data, { raw: trimmed.info }).resize({ width: 700, height: 700, fit: "inside", withoutEnlargement: true });
  if (fresh) img = img.modulate({ saturation: 1.12, brightness: 1.02 });
  const done = await img.webp({ quality: 88, alphaQuality: 92 }).toFile(`${out}/${name}.webp`);
  console.log(`${name}  ${done.width}/${done.height}`);
  return `${out}/${name}.webp`;
}

const written = [];
for (const file of fs.readdirSync(from).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
  const name = path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const whole = await cut(path.join(from, file));
  if (!sheets.has(name)) written.push(await save(whole, name));
  else for (const [i, part] of split(whole).entries()) written.push(await save(part, `${name}-${i + 1}`));
}
const cols = 8, cell = 200;
await sharp({ create: { width: cols * cell, height: Math.ceil(written.length / cols) * cell, channels: 3, background: "#3a5b8c" } })
  .composite(await Promise.all(written.map(async (f, k) => ({ input: await sharp(f).resize(190, 190, { fit: "inside" }).toBuffer(), left: (k % cols) * cell + 5, top: Math.floor(k / cols) * cell + 5 }))))
  .jpeg()
  .toFile(path.join(from, "..", "contact.jpg"));
