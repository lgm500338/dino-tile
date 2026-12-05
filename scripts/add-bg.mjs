// 배경 그림 넣기: node scripts/add-bg.mjs <triassic|jurassic|cretaceous> <파일...>
// 세로 1080x1920 으로 가운데를 맞춰 자르고 webp 로 public/bgs/bg_<era>_<번호>.webp 에 저장한다.
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const [era, ...files] = process.argv.slice(2);
if (!['triassic', 'jurassic', 'cretaceous'].includes(era) || !files.length) {
  console.error('usage: node scripts/add-bg.mjs <triassic|jurassic|cretaceous> <file...>');
  process.exit(1);
}
const dir = path.resolve('public/bgs');
fs.mkdirSync(dir, { recursive: true });
let n = Math.max(0, ...fs.readdirSync(dir).filter((f) => f.startsWith(`bg_${era}_`)).map((f) => parseInt(f.split('_')[2], 10) || 0));
for (const f of files) {
  n += 1;
  const out = path.join(dir, `bg_${era}_${String(n).padStart(3, '0')}.webp`);
  await sharp(f).rotate().resize(1080, 1920, { fit: 'cover', position: 'attention' }).webp({ quality: 74 }).toFile(out);
  console.log(out, Math.round(fs.statSync(out).size / 1024) + 'KB');
}
