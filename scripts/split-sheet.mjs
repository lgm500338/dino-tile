// 2x2 공룡 시트를 4장으로 자르고 흰 배경을 지운다.
// 사용법: node scripts/split-sheet.mjs <시트 번호> <그림 파일>   예) node scripts/split-sheet.mjs 01 ~/Downloads/sheet-01.png
// 결과: public/dinos/<공룡 id>.png (512x512, 투명 배경)
import sharp from 'sharp';
import fs from 'node:fs';

const [, , num, file] = process.argv;
if (!num || !file) { console.error('사용법: node scripts/split-sheet.mjs <시트 번호> <그림 파일>'); process.exit(1); }
const sheets = JSON.parse(fs.readFileSync('public/dinos/sheets.json', 'utf8'));
const ids = sheets[String(num).padStart(2, '0')];
if (!ids) { console.error(`시트 ${num} 이 sheets.json 에 없습니다`); process.exit(1); }

const OUT = 512;
const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const isWhite = (i, tol) => { const r = data[i], g = data[i + 1], b = data[i + 2]; return Math.min(r, g, b) >= 255 - tol && Math.max(r, g, b) - Math.min(r, g, b) < 24; };

for (let q = 0; q < 4; q++) {
  const id = ids[q];
  const x0 = (q % 2) * Math.floor(W / 2), y0 = Math.floor(q / 2) * Math.floor(H / 2);
  const w = Math.floor(W / 2), h = Math.floor(H / 2);
  const cell = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) data.copy(cell, y * w * 4, ((y0 + y) * W + x0) * 4, ((y0 + y) * W + x0 + w) * 4);
  const cw = (i) => { const r = cell[i], g = cell[i + 1], b = cell[i + 2]; return Math.min(r, g, b) >= 255 - 28 && Math.max(r, g, b) - Math.min(r, g, b) < 24; };
  // 가장자리에서 이어진 흰 영역만 배경으로 지운다 (공룡 안쪽의 흰 깃털은 남긴다)
  const bg = new Uint8Array(w * h); const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const p = stack.pop(); if (bg[p] || !cw(p * 4)) continue; bg[p] = 1;
    const x = p % w, y = (p / w) | 0;
    if (x > 0) stack.push(p - 1); if (x < w - 1) stack.push(p + 1); if (y > 0) stack.push(p - w); if (y < h - 1) stack.push(p + w);
  }
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let p = 0; p < w * h; p++) {
    if (bg[p]) { cell[p * 4 + 3] = 0; continue; }
    const x = p % w, y = (p / w) | 0;
    // 배경과 닿은 밝은 테두리는 반투명하게 (흰 테두리 줄이기)
    const nearBg = (x > 0 && bg[p - 1]) || (x < w - 1 && bg[p + 1]) || (y > 0 && bg[p - w]) || (y < h - 1 && bg[p + w]);
    if (nearBg) { const l = Math.min(cell[p * 4], cell[p * 4 + 1], cell[p * 4 + 2]); if (l > 200) cell[p * 4 + 3] = Math.round(255 * (255 - l) / 55); }
    if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  if (!id) continue;
  if (maxX < 0 || (maxX - minX) * (maxY - minY) < w * h * 0.01) { console.warn(`! ${id}: 칸 ${q + 1}에서 그림을 찾지 못했습니다`); continue; }
  const cw2 = maxX - minX + 1, ch2 = maxY - minY + 1, side = Math.round(Math.max(cw2, ch2) * 1.08);
  const trimmed = await sharp(cell, { raw: { width: w, height: h, channels: 4 } }).extract({ left: minX, top: minY, width: cw2, height: ch2 }).png().toBuffer();
  await sharp({ create: { width: side, height: side, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: trimmed, left: Math.round((side - cw2) / 2), top: Math.round((side - ch2) / 2) }])
    .png().toBuffer().then((b) => sharp(b).resize(OUT, OUT).png().toFile(`public/dinos/${id}.png`));
  console.log(`✓ ${id}.png`);
}
