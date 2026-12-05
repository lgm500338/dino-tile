// 도감 읽기용 문서와 GPT 그림 요청 문구를 데이터에서 다시 만든다: npx tsx scripts/gen-dino-docs.ts
import { DINO_ENTRIES, ERA_KO } from '../src/data/dino/index';
import * as fs from 'fs';
const eras = ['triassic','jurassic','cretaceous'] as const;
const ERA_EN = { triassic: 'Triassic', jurassic: 'Jurassic', cretaceous: 'Cretaceous' };
const BG = { triassic: '붉은 사막', jurassic: '밀림', cretaceous: '화산과 꽃 핀 숲' };
const ids = new Set<string>(); for (const d of DINO_ENTRIES) { if (ids.has(d.id)) throw new Error('dup '+d.id); ids.add(d.id); }
// readable collection
let md = `# 공룡카드 도감 초안 (${DINO_ENTRIES.length}종)\n\n`;
md += `시대별: ` + eras.map(e => `${ERA_KO[e]} ${DINO_ENTRIES.filter(d=>d.era===e).length}종`).join(' · ') + `\n\n`;
md += `크기는 대략적인 몸길이(익룡은 날개 편 길이)입니다. 확실하지 않은 내용은 "~로 여겨집니다"로 적었습니다.\n\n`;
for (const e of eras) {
  md += `## ${ERA_KO[e]} · 배경: ${BG[e]}\n\n`;
  let n = 0;
  for (const d of DINO_ENTRIES.filter(x=>x.era===e)) {
    n++;
    md += `### ${n}. ${d.nameKo} (${d.scientificName})\n`;
    md += `- **무리** ${d.groupKo} · **시대** ${d.age}\n- **이름 뜻** ${d.nameMeaning}\n- **크기** ${d.size} · **먹이** ${d.diet} · **발견** ${d.foundIn}\n`;
    md += `- **특이점** ${d.trait}\n- **알고 있었나요?** ${d.funFact}\n\n`;
  }
}
fs.writeFileSync('docs/dino-collection.md', md);

// 무료 ChatGPT용: 한 번에 2x2 시트(4종). 모든 문구에 스타일이 들어 있어 어느 채팅에서든 그대로 붙여넣으면 된다.
// 받은 시트는 scripts/split-sheet.mjs 로 4장으로 잘라 배경을 지운다.
type D = typeof DINO_ENTRIES[number];
const RIM: Record<string,string> = {
  triassic: 'amber gold and rose gold rim light',
  jurassic: 'emerald green and pearly cyan rim light',
  cretaceous: 'deep ruby red and aurora violet rim light',
};
const sizeOf = (d: D) => { const m = d.size.match(/[0-9.]+(~[0-9.]+)?(m|cm)/); return m ? ', about ' + m[0].replace('~','-') : ''; };
const POS = ['Top-left', 'Top-right', 'Bottom-left', 'Bottom-right'];
const SHEET_STYLE = `Make ONE square image split into a 2x2 grid of four equal square cells, separated by wide empty gutters. Each cell shows exactly ONE prehistoric creature, full body, three-quarter view, centered in its cell, filling about 75% of the cell, never touching the cell edges or another creature. Background of the whole image: plain flat pure WHITE, no scenery, no ground, no shadows, no text, no labels, no numbers, no frames, no borders. Same art style in all four cells: semi-realistic stylized digital painting, scientifically plausible, calm and mysterious mood, not cartoonish, not gory. Rich deep saturated colors (not pastel), subtle polished gemstone sheen on skin and feathers, soft warm light from upper left, thin glowing colored rim light along each outline. Strong simple silhouettes that read clearly at small icon size. Ignore any scenery words; only small props touching a creature are allowed.`;
const sheet = (ds: D[], n: number) => {
  let t = `**시트 ${String(n).padStart(2,'0')}** · ${ds.map(d => d.nameKo).join(', ')}\n저장 이름 \`sheet-${String(n).padStart(2,'0')}.png\`\n\`\`\`\n${SHEET_STYLE}\n\n`;
  ds.forEach((d, i) => { t += `${POS[i]}: ${d.scientificName} (${ERA_EN[d.era]}${sizeOf(d)}): ${d.look}. Use ${RIM[d.era]}.\n`; });
  if (ds.length < 4) t += `${POS.slice(ds.length).join(', ')}: leave empty (plain white).\n`;
  return t + `\`\`\`\n\n`;
};
const TEST = ['d_coelophysis','d_stegosaurus','d_tyrannosaurus','d_quetzalcoatlus'];
const rest = DINO_ENTRIES.filter(d => !TEST.includes(d.id));
const sheets: D[][] = [TEST.map(id => DINO_ENTRIES.find(d => d.id === id)!)];
for (let i = 0; i < rest.length; i += 4) sheets.push(rest.slice(i, i + 4));
let p = `# GPT 그림 요청 문구 (공룡카드 ${DINO_ENTRIES.length}종 · 2x2 시트 ${sheets.length}장)\n\n`;
p += `## 쓰는 방법\n\n`;
p += `1. 회색 상자 하나 = 그림 1장(공룡 4마리, 2x2)이에요. 상자를 통째로 복사해서 ChatGPT에 붙여넣으면 돼요.\n`;
p += `2. 상자마다 스타일 설명이 다 들어 있어서, 새 채팅에서 해도 되고 날짜가 달라져도 그림체가 맞아요.\n`;
p += `3. 배경은 일부러 **흰색**으로 받아요. 칸마다 투명 배경은 잘 안 나와서, 흰 배경을 제가 지우는 게 더 깔끔해요.\n`;
p += `4. 받은 그림은 상자 위의 이름(예: \`sheet-01.png\`)으로 저장해서 이 스레드에 올려 주세요. 제가 4장으로 잘라서 게임에 넣을게요.\n`;
p += `5. 공룡이 서로 붙어 있거나, 글자·테두리가 들어가거나, 칸이 4개가 아니면 같은 채팅에 \`Redo: 4 separate creatures, wide white gutters, no text\` 라고 보내 주세요.\n`;
p += `6. 무료 버전은 하루에 그릴 수 있는 장수가 정해져 있어요. 한도에 걸리면 다음 날 그다음 시트부터 이어서 하면 돼요.\n\n`;
p += `## 먼저 시험 시트 1장\n\n트라이아스기·쥐라기·백악기·익룡이 하나씩 섞여 있어요. 그림체가 마음에 들면 시트 02부터 차례로 하세요.\n\n`;
sheets.forEach((ds, k) => {
  if (k === 1) p += `## 본 시트\n\n`;
  p += sheet(ds, k + 1);
});
fs.writeFileSync('docs/gpt-image-prompts.md', p);
fs.mkdirSync('public/dinos', { recursive: true });
fs.writeFileSync('public/dinos/sheets.json', JSON.stringify(Object.fromEntries(sheets.map((ds, k) => [String(k + 1).padStart(2, '0'), ds.map(d => d.id)])), null, 1) + '\n');
console.log(DINO_ENTRIES.length, eras.map(e=>DINO_ENTRIES.filter(d=>d.era===e).length));
