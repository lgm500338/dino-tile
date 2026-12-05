// 2x2 공룡 시트를 4장으로 자르고 흰 배경을 지운다.
// 사용법: node scripts/split-sheet.mjs <시트 번호> <그림 파일> [건너뛸 칸 번호들, 예: 2]
// 결과: public/dinos/<공룡 id>.png (512x512, 투명 배경)
// 칸 경계를 넘어간 그림도 잘리지 않도록, 그림 덩어리를 찾아 중심이 있는 칸에 넣는다.
import sharp from 'sharp';
import fs from 'node:fs';

const [, , num, file, skipArg = ''] = process.argv;
if (!num || !file) { console.error('사용법: node scripts/split-sheet.mjs <시트 번호> <그림 파일> [건너뛸 칸]'); process.exit(1); }
const skip = new Set(skipArg.split(',').filter(Boolean).map(Number));
const sheets = JSON.parse(fs.readFileSync('public/dinos/sheets.json', 'utf8'));
const ids = sheets[String(num).padStart(2, '0')];
if (!ids) { console.error(`시트 ${num} 이 sheets.json 에 없습니다`); process.exit(1); }

const OUT = 512;
const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const whiteness = (p) => { const i = p * 4, r = data[i], g = data[i + 1], b = data[i + 2]; return Math.max(r, g, b) - Math.min(r, g, b) < 24 ? Math.min(r, g, b) : 0; };

// 1) 가장자리에서 이어진 흰 영역 = 배경
const bg = new Uint8Array(N);
const flood = (seeds, ok) => { const st = [...seeds]; while (st.length) { const p = st.pop(); if (bg[p] || !ok(p)) continue; bg[p] = 1; const x = p % W; if (x > 0) st.push(p - 1); if (x < W - 1) st.push(p + 1); if (p >= W) st.push(p - W); if (p < N - W) st.push(p + W); } };
const edge = []; for (let x = 0; x < W; x++) edge.push(x, N - W + x); for (let y = 0; y < H; y++) edge.push(y * W, y * W + W - 1);
flood(edge, (p) => whiteness(p) >= 227);

// 2) 꼬리와 몸 사이처럼 갇힌 흰 구멍도 지운다 (아주 하얗고 어느 정도 큰 것만: 흰 배·깃털은 남긴다)
const seen = new Uint8Array(N);
for (let p0 = 0; p0 < N; p0++) {
  if (bg[p0] || seen[p0] || whiteness(p0) < 246) continue;
  const comp = [], st = [p0]; seen[p0] = 1;
  while (st.length) { const p = st.pop(); comp.push(p); const x = p % W; for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < N && !seen[q] && !bg[q] && whiteness(q) >= 246) { seen[q] = 1; st.push(q); } }
  if (comp.length > N * 0.0006) for (const p of comp) bg[p] = 1;
}

// 3) 그림 덩어리를 찾아 중심이 있는 칸에 넣는다 (작은 티끌은 버린다)
const lab = new Int32Array(N).fill(-1); const comps = [];
for (let p0 = 0; p0 < N; p0++) {
  if (bg[p0] || lab[p0] >= 0) continue;
  const id = comps.length, st = [p0]; lab[p0] = id; let n = 0, sx = 0, sy = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
  while (st.length) { const p = st.pop(); const x = p % W, y = (p / W) | 0; n++; sx += x; sy += y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < N && !bg[q] && lab[q] < 0) { lab[q] = id; st.push(q); } }
  comps.push({ n, cx: sx / n, cy: sy / n, x0, y0, x1, y1 });
}
const cellOf = (c) => (c.cy >= H / 2 ? 2 : 0) + (c.cx >= W / 2 ? 1 : 0);
const big = comps.map((c, i) => ({ ...c, i })).filter((c) => c.n > N * 0.0015 && c.n / ((c.x1 - c.x0 + 1) * (c.y1 - c.y0 + 1)) > 0.03); // 칸 구분선(가늘고 긴 선)은 버린다

for (let q = 0; q < 4; q++) {
  const id = ids[q]; if (!id || skip.has(q + 1)) continue;
  const mine = big.filter((c) => cellOf(c) === q);
  if (!mine.length) { console.warn(`! ${id}: 칸 ${q + 1}에서 그림을 찾지 못했습니다`); continue; }
  const keep = new Set(mine.map((c) => c.i));
  const x0 = Math.min(...mine.map((c) => c.x0)), y0 = Math.min(...mine.map((c) => c.y0));
  const w = Math.max(...mine.map((c) => c.x1)) - x0 + 1, h = Math.max(...mine.map((c) => c.y1)) - y0 + 1;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = (y0 + y) * W + x0 + x, o = (y * w + x) * 4;
    if (!keep.has(lab[p])) continue;
    data.copy(out, o, p * 4, p * 4 + 4);
    // 배경과 닿은 밝은 테두리는 반투명하게 (흰 테두리 줄이기)
    const xx = x0 + x; const nearBg = (xx > 0 && bg[p - 1]) || (xx < W - 1 && bg[p + 1]) || (p >= W && bg[p - W]) || (p < N - W && bg[p + W]);
    if (nearBg) { const l = Math.min(out[o], out[o + 1], out[o + 2]); if (l > 200) out[o + 3] = Math.round(255 * (255 - l) / 55); }
  }
  const side = Math.round(Math.max(w, h) * 1.08);
  const trimmed = await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  const sq = await sharp({ create: { width: side, height: side, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: trimmed, left: Math.round((side - w) / 2), top: Math.round((side - h) / 2) }]).png().toBuffer();
  await sharp(sq).resize(OUT, OUT).png().toFile(`public/dinos/${id}.png`);
  console.log(`✓ ${id}.png`);
}
