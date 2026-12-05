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
// 시대 색은 카드 테두리에만 쓴다. 동물 몸 색은 종마다 다르게 준다 (같은 시트에 비슷한 색이 겹치지 않게).
const LAND = [
  'deep olive green with a cream belly and dark brown bands',
  'slate blue-grey with a pale throat and fine white speckles',
  'charcoal black with bright yellow stripes',
  'sandy tan with rust-brown spots',
  'teal with a turquoise stripe down the back',
  'chestnut brown with a white underside and a dark eye mask',
  'forest green with an orange throat patch',
  'ash grey with crimson head markings',
  'dusky purple-brown with a pale lavender belly',
  'ochre yellow with black tiger stripes',
  'moss green with brown mottling',
  'midnight navy with silver-blue speckles',
  'ivory white with grey-brown saddle markings',
  'steel blue with black bands',
  'jade green with gold freckles',
  'brick brown with a sky-blue face',
  'dark bronze with an iridescent green sheen',
  'pale sage with dark green stripes',
  'warm grey with a peach underside',
  'indigo with white spots',
  'honey brown with dark chevrons',
  'deep emerald with black rosettes',
  'smoky grey-blue with an orange crest or head',
  'copper red with a cream belly',
];
const SEA = [
  'deep navy back with a white belly',
  'slate grey with faint darker stripes and a pale belly',
  'blue-black with silver flanks',
  'dark teal with a light speckled belly',
  'graphite grey with a white underside and pale spots',
  'steel blue with a cream belly',
];
const HAS_COLOR = /\b(red|reddish|black|white|grey|gray|ginger|brown|iridescent|darker back)\b/i;
let li = 0, si = 0;
const colorOf = (d: D) => HAS_COLOR.test(d.look) ? '' : ` Coloring: ${d.group === 'M' ? SEA[si++ % SEA.length] : LAND[li++ % LAND.length]}.`;
const sizeOf = (d: D) => { const m = d.size.match(/[0-9.]+(~[0-9.]+)?(m|cm)/); return m ? ', about ' + m[0].replace('~','-') : ''; };
const POS = ['Top-left', 'Top-right', 'Bottom-left', 'Bottom-right'];
const SHEET_STYLE = `Make ONE square image split into a 2x2 grid of four equal square quarters. Each quarter shows exactly ONE prehistoric creature, full body, three-quarter side view, centered inside its own quarter and filling about 70% of it, with clear empty white space between the quarters; creatures never overlap or touch each other or the image edges. The image contains ONLY the four creatures: plain flat pure WHITE background everywhere, no sun, no moon, no glow or halo behind them, no ground, no cast shadows, no plants, no water, no scenery, no text, no labels, no numbers, no frames, no borders, no vignette. Bright, evenly lit, high detail, sharp focus, crisp clean edges. Same art style in all four quarters: semi-realistic stylized digital painting, scientifically plausible, calm and mysterious mood, not cartoonish, not gory. Vivid rich saturated natural colors (not dark, not muddy, not pastel), subtle glossy sheen, soft daylight from upper left, thin soft white rim light along each outline. IMPORTANT: the four creatures must look clearly different from each other: follow each one's own coloring, body shape, head shape, posture and size exactly as written; do not give them a shared color scheme. Strong simple silhouettes that read clearly at small icon size.`;
// 배경·장소를 말하는 부분은 그림 요청에서 뺀다 (Gemini가 해·땅을 그려 넣는 것을 막기 위해)
const SCENERY = /\b(desert|forest|sky|sea|ocean|water|river|lake|lagoon|shore|shoreline|coast|coastline|landscape|plains|badlands|island|swamp|swampy|mountain|peaks|night|dusk|twilight|valley|ground|beach|cliff|sun|thunderstorm|snowy|misty|aurora|dunes|rocky|rock|trees|tree|branch|jungle|wetland|tidal|flat|sandstorm|delta|stream|lava|scale|frame|footprints|burrow|termite|plants?|leaves|reservoir|limestone|petrified|logs|silhouette ahead|behind|background)\b/i;
const cleanLook = (look: string) => look.split(/,\s*/).filter((c, i) => i === 0 || !SCENERY.test(c)).map(c => i0(c)).join(', ');
const i0 = (c: string) => c.replace(/\s+(in|on|under|among|between|over|along|at|near|across|through|into|above)\s+(a|an|the)?\s*[^,]*$/i, (m) => SCENERY.test(m) ? '' : m);
const sheet = (ds: D[], n: number) => {
  let t = `**시트 ${String(n).padStart(2,'0')}** · ${ds.map(d => d.nameKo).join(', ')}\n저장 이름 \`sheet-${String(n).padStart(2,'0')}.png\`\n\`\`\`\n${SHEET_STYLE}\n\n`;
  ds.forEach((d, i) => { t += `${POS[i]}: ${d.scientificName} (${d.groupKo === '익룡' ? 'pterosaur' : d.group === 'M' ? 'marine reptile' : 'prehistoric animal'}, ${ERA_EN[d.era]}${sizeOf(d)}): ${cleanLook(d.look)}.${colorOf(d)}\n`; });
  if (ds.length < 4) t += `${POS.slice(ds.length).join(', ')}: leave empty (plain white).\n`;
  return t + `\`\`\`\n\n`;
};
const TEST = ['d_coelophysis','d_stegosaurus','d_tyrannosaurus','d_quetzalcoatlus'];
// 유명한 종부터 먼저 그린다 (무료 ChatGPT는 하루 3장 = 12종)
const FAMOUS = ['d_velociraptor','d_triceratops','d_brachiosaurus','d_spinosaurus','d_ankylosaurus','d_parasaurolophus','d_pteranodon','d_mosasaurus',
  'd_allosaurus','d_diplodocus','d_archaeopteryx','d_dilophosaurus','d_pachycephalosaurus','d_iguanodon','d_plesiosaurus','d_ichthyosaurus',
  'd_brontosaurus','d_carnotaurus','d_giganotosaurus','d_therizinosaurus','d_argentinosaurus','d_deinonychus','d_oviraptor','d_gallimimus',
  'd_protoceratops','d_styracosaurus','d_compsognathus','d_maiasaura','d_elasmosaurus','d_rhamphorhynchus','d_plateosaurus','d_baryonyx',
  'd_microraptor','d_kentrosaurus','d_liopleurodon','d_koreaceratops'];
// 시트마다 몸 모양이 다른 무리를 섞는다 (남은 수가 많은 무리부터 하나씩)
const mix = (list: D[]): D[][] => {
  const buckets = new Map<string, D[]>();
  for (const d of list) (buckets.get(d.group) ?? buckets.set(d.group, []).get(d.group)!).push(d);
  // 같은 무리 안에서도 비슷한 종이 붙지 않게 앞뒤로 번갈아 뽑는다
  for (const [g, arr] of buckets) { const out: D[] = []; let i = 0, j = arr.length - 1; while (i <= j) { out.push(arr[i++]); if (i <= j) out.push(arr[j--]); } buckets.set(g, out); }
  const res: D[][] = [];
  while ([...buckets.values()].some(a => a.length)) {
    const order = [...buckets.entries()].filter(([, a]) => a.length).sort((x, y) => y[1].length - x[1].length);
    const pick: D[] = [];
    for (const [, a] of order) { if (pick.length < 4) pick.push(a.shift()!); }
    while (pick.length < 4) { const a = [...buckets.values()].filter(a => a.length).sort((x, y) => y.length - x.length)[0]; if (!a) break; pick.push(a.shift()!); }
    res.push(pick);
  }
  return res;
};
const byId = (id: string) => DINO_ENTRIES.find(d => d.id === id)!;
const sheets: D[][] = [TEST.map(byId), ...mix(FAMOUS.map(byId))];
for (const e of eras) sheets.push(...mix(DINO_ENTRIES.filter(d => d.era === e && !TEST.includes(d.id) && !FAMOUS.includes(d.id))));
const PER_DAY = 3;
let p = `# GPT 그림 요청 문구 (공룡카드 ${DINO_ENTRIES.length}종 · 2x2 시트 ${sheets.length}장)\n\n`;
p += `## 쓰는 방법\n\n`;
p += `0. ChatGPT와 Gemini 둘 다 같은 문구로 쓸 수 있어요.\n1. 회색 상자 하나 = 그림 1장(공룡 4마리, 2x2)이에요. 상자를 통째로 복사해서 ChatGPT에 붙여넣으면 돼요.\n`;
p += `2. 상자마다 스타일 설명이 다 들어 있어서, 새 채팅에서 해도 되고 날짜가 달라져도 그림체가 맞아요.\n`;
p += `3. 배경은 일부러 **흰색**으로 받아요. 칸마다 투명 배경은 잘 안 나와서, 흰 배경을 제가 지우는 게 더 깔끔해요.\n`;
p += `4. 받은 그림은 상자 위의 이름(예: \`sheet-01.png\`)으로 저장해서 이 스레드에 올려 주세요. 제가 4장으로 잘라서 게임에 넣을게요.\n`;
p += `5. 공룡이 서로 붙어 있거나, 글자·테두리가 들어가거나, 칸이 4개가 아니면 같은 채팅에 \`Redo: 4 separate creatures, wide white gutters, no text\` 라고 보내 주세요.\n`;
p += `6. 네 마리 색이 다 비슷하게 나오면 같은 채팅에 \`Redo: give each creature exactly the coloring written for it\` 라고 보내 주세요.\n`;
p += `7. 무료 버전은 하루에 그릴 수 있는 장수가 정해져 있어요. 하루 3장(12종)씩 나눠 뒀어요. 유명한 공룡부터 그리게 순서를 잡았어요.\n\n`;
p += `## 먼저 시험 시트 1장\n\n트라이아스기·쥐라기·백악기·익룡이 하나씩 섞여 있어요. 이미 그려서 확인했으니, 1일차(시트 02)부터 하면 돼요.\n\n`;
sheets.forEach((ds, k) => {
  if (k >= 1 && (k - 1) % PER_DAY === 0) {
    const day = (k - 1) / PER_DAY + 1;
    p += `## ${day}일차 (시트 ${String(k + 1).padStart(2,'0')}~${String(Math.min(k + PER_DAY, sheets.length)).padStart(2,'0')})${k <= FAMOUS.length / 4 ? ' · 유명한 공룡 먼저' : ''}\n\n`;
  }
  p += sheet(ds, k + 1);
});
fs.writeFileSync('docs/gpt-image-prompts.md', p);
fs.mkdirSync('public/dinos', { recursive: true });
fs.writeFileSync('public/dinos/sheets.json', JSON.stringify(Object.fromEntries(sheets.map((ds, k) => [String(k + 1).padStart(2, '0'), ds.map(d => d.id)])), null, 1) + '\n');
console.log(DINO_ENTRIES.length, eras.map(e=>DINO_ENTRIES.filter(d=>d.era===e).length));
