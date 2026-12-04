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

const STYLE = `You are illustrating a set of collectible creature cards for a premium mobile puzzle game called "Dino Cards". Every image in this chat must share the exact same art style:

- Subject: ONE prehistoric creature, full body, three-quarter view, centered, filling about 80% of a square 1:1 canvas, with a little empty space around it.
- Background: fully TRANSPARENT (PNG). No ground, no scenery, no text, no frame, no border, no card. The game adds its own card background and hologram foil.
- Look: semi-realistic stylized digital painting, scientifically plausible anatomy, calm and mysterious mood, never cartoonish or cute, never scary or gory.
- Light: soft warm key light from upper left plus a thin glowing rim light along the outline so the silhouette stays crisp on a dark card.
- Surface: rich, deep, saturated colors (not pastel). Skin, scales and feathers have a subtle polished gemstone sheen, like amber or a jewel catching light.
- If my line mentions scenery (desert, forest, sea, river, sky, night), do NOT draw the scenery: keep the background transparent and use it only as a hint for mood and lighting. Small props that touch the creature are fine (a fish in its mouth, eggs under it, a splash at its feet).
- Must read clearly even at small icon size: strong simple silhouette, clear head shape, high contrast.
- Consistency: same rendering, line quality, lighting direction and level of detail for every creature.

I will send one creature at a time. Reply with just the image.`;

const ERA_STYLE: Record<string,string> = {
  triassic: 'Era accent (Triassic): warm amber gold and rose gold tones in the rim light and highlights.',
  jurassic: 'Era accent (Jurassic): emerald green and pearly cyan tones in the rim light and highlights.',
  cretaceous: 'Era accent (Cretaceous): deep ruby red and aurora violet tones in the rim light and highlights.',
};
let p = `# GPT 그림 요청 문구 (공룡카드 ${DINO_ENTRIES.length}종)\n\n`;
p += `## 쓰는 방법\n\n1. ChatGPT에서 새 채팅을 열고 아래 **① 공통 스타일**을 먼저 붙여넣어요.\n2. 그다음 **③ 생물별 문구**를 한 줄씩 붙여넣고 그림을 받아요. 한 채팅에서 계속 이어서 그려야 그림체가 맞아요.\n3. 시대가 바뀔 때는 **② 시대 색**의 해당 줄을 한 번 보내 주세요.\n4. 그림은 배경이 투명한 PNG 정사각형으로 받아요. 카드 바탕(매트한 어두운 배경)과 홀로그램 박은 게임 코드에서 따로 입혀서, 작은 타일에서도 공룡이 또렷하게 보이게 할 거예요.\n5. 받은 파일 이름은 문구 앞의 id 그대로(예: \`d_tyrannosaurus.png\`) 저장해 주세요. 그러면 제가 바로 게임에 연결할 수 있어요.\n6. 30~40장쯤 그리면 그림체가 조금씩 흐트러질 수 있어요. 그럴 땐 새 채팅을 열고 ①부터 다시 붙여넣으세요. 처음 마음에 든 그림 한 장을 같이 올리며 "이 그림과 같은 스타일로"라고 덧붙이면 더 잘 맞아요.\n\n`;
p += `## ① 공통 스타일 (채팅 처음에 한 번)\n\n\`\`\`\n${STYLE}\n\`\`\`\n\n## ② 시대 색 (시대가 바뀔 때 한 번)\n\n`;
for (const e of eras) p += `**${ERA_KO[e]}**\n\`\`\`\n${ERA_STYLE[e]}\n\`\`\`\n\n`;
p += `## ③ 생물별 문구\n\n`;
for (const e of eras) {
  p += `### ${ERA_KO[e]} (${DINO_ENTRIES.filter(d=>d.era===e).length}종)\n\n`;
  for (const d of DINO_ENTRIES.filter(x=>x.era===e)) {
    p += `**${d.nameKo}** · \`${d.id}\`\n\`\`\`\n${d.scientificName} (${ERA_EN[e]}${(()=>{const m=d.size.match(/[0-9.]+(~[0-9.]+)?(m|cm)/);return m?', about '+m[0].replace('~','-'):''})()}): ${d.look}.\n\`\`\`\n\n`;
  }
}
fs.writeFileSync('docs/gpt-image-prompts.md', p);
console.log(DINO_ENTRIES.length, eras.map(e=>DINO_ENTRIES.filter(d=>d.era===e).length));
