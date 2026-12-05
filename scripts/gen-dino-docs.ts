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

// 무료 ChatGPT용: 한 번에 그림 1장. 모든 문구에 스타일이 들어 있어 어느 채팅에서든 그대로 붙여넣으면 된다.
const SHORT_STYLE = `Square 1:1 image, fully TRANSPARENT background (PNG): no scenery, no ground, no text, no frame. One prehistoric creature, full body, three-quarter view, centered, filling about 80% of the canvas. Semi-realistic stylized digital painting, scientifically plausible, calm and mysterious mood, not cartoonish, not gory. Rich deep saturated colors (not pastel), subtle polished gemstone sheen on skin and feathers, soft warm light from upper left, thin glowing rim light along the outline. Strong simple silhouette that reads clearly at small icon size. If scenery is mentioned above, do not draw it; only small props touching the creature are allowed.`;
const ERA_RIM: Record<string,string> = {
  triassic: 'Rim light and highlights: warm amber gold and rose gold.',
  jurassic: 'Rim light and highlights: emerald green and pearly cyan.',
  cretaceous: 'Rim light and highlights: deep ruby red and aurora violet.',
};
const sizeOf = (d: typeof DINO_ENTRIES[number]) => { const m = d.size.match(/[0-9.]+(~[0-9.]+)?(m|cm)/); return m ? ', about ' + m[0].replace('~','-') : ''; };
const block = (d: typeof DINO_ENTRIES[number], n: number) =>
  `**${n}. ${d.nameKo}** → 저장 이름 \`${d.id}.png\`\n\`\`\`\nDraw: ${d.scientificName} (${ERA_EN[d.era]}${sizeOf(d)}): ${d.look}.\n${ERA_RIM[d.era]}\n${SHORT_STYLE}\n\`\`\`\n\n`;
const TEST = ['d_tyrannosaurus','d_triceratops','d_stegosaurus','d_coelophysis','d_quetzalcoatlus','d_mosasaurus'];
const rest = DINO_ENTRIES.filter(d => !TEST.includes(d.id));
const PER_DAY = 5;
let p = `# GPT 그림 요청 문구 (공룡카드 ${DINO_ENTRIES.length}종 · 무료 ChatGPT용)\n\n`;
p += `## 쓰는 방법\n\n`;
p += `1. 회색 상자 하나 = 그림 1장이에요. 상자 하나를 통째로 복사해서 ChatGPT에 붙여넣으면 끝이에요.\n`;
p += `2. 상자마다 스타일 설명이 다 들어 있어서, 새 채팅에서 해도 되고 날짜가 달라져도 그림체가 맞아요.\n`;
p += `3. 무료 버전은 하루에 그릴 수 있는 장수가 정해져 있어서, 하루 ${PER_DAY}장씩 나눠 뒀어요. 한도에 걸리면 거기서 멈추고 다음 날 이어서 하면 돼요.\n`;
p += `4. 받은 그림은 상자 위에 적힌 저장 이름 그대로 저장해 주세요 (예: \`d_tyrannosaurus.png\`).\n`;
p += `5. 배경이 투명하게 안 나오면 같은 채팅에 \`Make the background transparent\` 라고 한 줄 보내 주세요.\n`;
p += `6. 그림체가 처음과 달라 보이면, 처음에 마음에 든 그림을 같이 올리고 \`Same style as this image\` 라고 덧붙이면 잘 맞아요.\n\n`;
p += `## 먼저 시험 그림 6장\n\n시대와 모양이 다른 6종으로 그림체부터 확인해요. 마음에 들면 1일차부터 시작하세요.\n\n`;
TEST.forEach((id, k) => { p += block(DINO_ENTRIES.find(d => d.id === id)!, k + 1); });
let n = TEST.length;
for (let day = 0; day * PER_DAY < rest.length; day++) {
  const batch = rest.slice(day * PER_DAY, (day + 1) * PER_DAY);
  p += `## ${day + 1}일차 · ${ERA_KO[batch[0].era]}${batch[batch.length-1].era !== batch[0].era ? '~' + ERA_KO[batch[batch.length-1].era] : ''} (${n + 1}~${n + batch.length}번)\n\n`;
  for (const d of batch) p += block(d, ++n);
}
fs.writeFileSync('docs/gpt-image-prompts.md', p);
console.log(DINO_ENTRIES.length, eras.map(e=>DINO_ENTRIES.filter(d=>d.era===e).length));
