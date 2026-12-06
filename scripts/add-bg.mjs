// 배경 그림 넣기: node scripts/add-bg.mjs <triassic|jurassic|cretaceous> [--pair] <파일...>
// --pair: 한 장에 세로 그림 두 장이 나란히 있는 그림을 가운데 흰 줄에서 잘라 두 장으로 넣는다.
// 세로 1080x1920 으로 맞춰 자르고 webp 로 public/bgs/bg_<era>_<번호>.webp 에 저장한다.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const pair = args.includes('--pair');
const dewm = args.includes('--dewm');
const [era, ...files] = args.filter((a) => !a.startsWith('--'));
if (!['triassic', 'jurassic', 'cretaceous'].includes(era) || !files.length) {
  console.error('usage: node scripts/add-bg.mjs <triassic|jurassic|cretaceous> [--pair] <file...>');
  process.exit(1);
}
const dir = path.resolve('public/bgs');
fs.mkdirSync(dir, { recursive: true });
let n = Math.max(0, ...fs.readdirSync(dir).filter((f) => f.startsWith(`bg_${era}_`)).map((f) => parseInt(f.split('_')[2], 10) || 0));

// 흰 테두리 걷어내기 (실패하면 그대로)
const trimWhite = async (buf) => { try { return await sharp(buf).trim({ background: '#ffffff', threshold: 40 }).toBuffer(); } catch { return buf; } };

// 가운데 40~60% 에서 가장 밝은 세로줄(흰 틈)의 시작과 끝
async function findGap(file) {
  const { data, info } = await sharp(file).removeAlpha().greyscale().raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const col = (x) => { let s = 0; for (let y = 0; y < H; y += 2) s += data[y * W + x]; return s / Math.ceil(H / 2); };
  const xs = []; for (let x = Math.floor(W * 0.4); x < W * 0.6; x++) xs.push([x, col(x)]);
  const best = xs.reduce((a, b) => (b[1] > a[1] ? b : a));
  if (best[1] < 225) return { W, H, l: Math.floor(W / 2), r: Math.ceil(W / 2) }; // 흰 틈이 없으면 반으로
  let l = best[0], r = best[0];
  while (l > 0 && col(l - 1) > 225) l--;
  while (r < W - 1 && col(r + 1) > 225) r++;
  return { W, H, l, r: r + 1 };
}

const save = async (buf) => {
  n += 1;
  const out = path.join(dir, `bg_${era}_${String(n).padStart(3, '0')}.webp`);
  await sharp(buf).resize(1080, 1920, { fit: 'cover', position: 'centre' }).webp({ quality: 74 }).toFile(out);
  fs.mkdirSync(path.join(dir, 'thumbs'), { recursive: true });
  await sharp(out).resize(144, 256).webp({ quality: 60 }).toFile(path.join(dir, 'thumbs', path.basename(out))); // 단계 고르기 화면용 작은 그림
  console.log(out, Math.round(fs.statSync(out).size / 1024) + 'KB');
};

// --dewm: Gemini 별 표시(오른쪽 아래 모서리에서 약 120px 안쪽)를 주변을 흐리게 펴 발라 지운다
async function removeMark(file) {
  const img = sharp(file).rotate();
  const { width: W, height: H } = await img.metadata();
  const cx = W - 120, cy = H - 120, R = 36, P = 90;
  const patch = await sharp(file).extract({ left: cx - P, top: cy - P, width: P * 2, height: P * 2 }).blur(18)
    .extract({ left: P - R, top: P - R, width: R * 2, height: R * 2 }).toBuffer();
  const mask = Buffer.from(`<svg width="${R * 2}" height="${R * 2}"><defs><radialGradient id="g"><stop offset="60%" stop-color="#fff"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><circle cx="${R}" cy="${R}" r="${R}" fill="url(#g)"/></svg>`);
  const soft = await sharp(patch).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  return sharp(file).composite([{ input: soft, left: cx - R, top: cy - R }]).png().toBuffer();
}

for (const f0 of files) {
  const f = dewm ? await removeMark(f0) : f0;
  if (!pair) { await save(await trimWhite(await sharp(f).rotate().toBuffer())); continue; }
  const { W, H, l, r } = await findGap(f);
  await save(await trimWhite(await sharp(f).extract({ left: 0, top: 0, width: l, height: H }).toBuffer()));
  await save(await trimWhite(await sharp(f).extract({ left: r, top: 0, width: W - r, height: H }).toBuffer()));
}
