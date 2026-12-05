// 배경 그림 프롬프트 100장 → docs/background-prompts.md
import fs from 'node:fs';

const STYLE = 'Vertical 9:16 phone game background, painterly digital matte painting, prehistoric world, mysterious and cinematic atmosphere, rich but soft colors. Keep the center of the image calm, simple and slightly dark (game pieces will sit on top of it): no big objects in the middle, detail only near the edges, top sky and bottom ground. Dinosaurs appear only as small or medium figures in the far and middle distance, partly in silhouette, never close-up and never in the center. No people, no text, no letters, no logo, no watermark, no frame, no border, no UI.';

const ERAS = {
  triassic: {
    ko: '트라이아스기',
    settings: [
      'endless rolling red sand dunes',
      'a dry riverbed winding through a deep red canyon',
      'a cracked white salt flat with red cliffs far away',
      'tall flat-topped red mesas rising from a dusty plain',
      'a small oasis pool ringed by cycads and early palm-like plants in a red desert',
      'eroded orange badlands with striped rock layers',
      'a shallow muddy river crossing a red floodplain',
      'a valley of fallen giant conifer logs turning to stone',
      'dry scrubland of low conifers at the edge of a red desert',
      'high sea cliffs on the coast of the supercontinent Pangaea',
      'a dusty plain with giant horsetail plants and fern clumps',
    ],
    moods: ['blood-red sunset with long shadows', 'deep blue starry night with a huge pale moon', 'hazy golden dawn with a distant dust storm'],
    dinos: ['a small herd of Plateosaurus', 'a pack of slender Coelophysis running', 'a lone Herrerasaurus on a ridge', 'early pterosaurs gliding in the sky', 'a few Eoraptor near the rocks', 'a crocodile-like Postosuchus by the water'],
  },
  jurassic: {
    ko: '쥐라기',
    settings: [
      'a dense green jungle of giant ferns and tree ferns',
      'a misty lagoon surrounded by tall araucaria trees',
      'a huge waterfall pouring into a jungle gorge',
      'a swamp with twisted roots and glowing pools',
      'an open fern prairie with a distant forest wall',
      'a wide river bend through a towering conifer forest',
      'a moss-covered ancient forest with shafts of light',
      'a coastal lagoon with turquoise water and sandbars',
      'a canyon covered in hanging vines and ferns',
      'a rocky lakeshore with giant ginkgo trees',
      'a jungle valley seen from a cliff edge',
      'a sunken forest pool reflecting the sky',
    ],
    moods: ['soft misty morning with light rays through the trees', 'warm rain with distant lightning', 'moonlit night with glowing fireflies and mist'],
    dinos: ['a herd of long-necked Brachiosaurus far away', 'a Stegosaurus family grazing', 'an Allosaurus watching from the trees', 'Diplodocus necks rising above the forest', 'small Compsognathus near the water', 'Rhamphorhynchus pterosaurs flying low'],
  },
  cretaceous: {
    ko: '백악기',
    settings: [
      'a smoking volcano erupting on the horizon over a dark plain',
      'a field of the first flowering plants and magnolia trees',
      'a wide open grassland-like plain of low ferns and flowers',
      'a river delta with volcanoes in the distance',
      'black lava fields with glowing red cracks and steam',
      'a misty magnolia forest edge with fallen petals',
      'a rocky seashore with towering waves and sea stacks',
      'a lake at the foot of two volcano cones',
      'a high plateau of wildflowers under dramatic clouds',
      'a burnt forest regrowing with bright new flowers',
      'a broad valley with a lava river glowing far away',
    ],
    moods: ['dramatic dusk with volcanic glow and ash clouds', 'golden hour light over flowers', 'dark night sky with violet and green aurora'],
    dinos: ['a herd of Triceratops crossing', 'a Tyrannosaurus silhouette on a hill', 'duck-billed Parasaurolophus near water', 'a huge Quetzalcoatlus flying', 'armored Ankylosaurus walking slowly', 'a flock of feathered Velociraptor-like raptors'],
  },
};

// 시대별 장면 목록 (장소 × 분위기). 트라이아스기 33, 쥐라기 34, 백악기 33 = 100
const COUNT = { triassic: 33, jurassic: 34, cretaceous: 33 };
const scenes = {};
for (const [era, e] of Object.entries(ERAS)) {
  scenes[era] = [];
  for (let m = 0; m < e.moods.length; m++)
    for (let s = 0; s < e.settings.length; s++) {
      const i = scenes[era].length;
      scenes[era].push({ era, setting: e.settings[s], mood: e.moods[m], dino: e.dinos[(s + m * 2) % e.dinos.length], extra: e.dinos[(s + m * 2 + 3) % e.dinos.length] });
    }
  scenes[era] = scenes[era].slice(0, COUNT[era]);
}
// 하루 10장: 시대를 섞어서 (트라이아스기·쥐라기·백악기가 고르게 채워지도록)
const order = [];
for (let i = 0; order.length < 100; i++) for (const era of ['triassic', 'jurassic', 'cretaceous']) if (scenes[era][i]) order.push(scenes[era][i]);

let md = `# 공룡카드 배경 그림 프롬프트 (100장)

- **그리는 곳:** Gemini (Grok 도 좋아요). **한 번에 한 장**씩, 세로(9:16)로 받아 주세요.
- **하루 10장씩**, 10일이면 100장이에요. 순서대로 안 해도 괜찮아요.
- **올릴 때:** 그림과 함께 번호(예: BG-012)를 알려 주시면 그 시대에 넣어요. 번호를 잊어도 그림을 보고 시대를 골라요.
- 레벨 10개마다 시대가 바뀌고(트라이아스기 → 쥐라기 → 백악기), 같은 시대 그림이 레벨마다 돌아가며 나와요.
- 가운데는 게임판이 올라가니 **가운데가 비어 있고 조금 어두운** 그림이 좋아요. 가운데에 큰 공룡이 있으면 다시 그려 주세요.
- Gemini 가 가로로 그리면 "세로 9:16 로 다시" 라고 한 번 더 말해 주세요.

`;
order.forEach((sc, i) => {
  if (i % 10 === 0) md += `\n## ${i / 10 + 1}일째\n\n`;
  const no = String(i + 1).padStart(3, '0');
  md += `### BG-${no} · ${ERAS[sc.era].ko}\n\n\`\`\`\n${STYLE} Scene: ${sc.setting}, ${sc.mood}. In the distance: ${sc.dino}; far away: ${sc.extra}.\n\`\`\`\n\n`;
});
fs.writeFileSync('docs/background-prompts.md', md);
console.log('wrote', order.length);
