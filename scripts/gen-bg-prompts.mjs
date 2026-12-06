// 배경 그림 프롬프트 100장 → docs/background-prompts.md
import fs from 'node:fs';

const STYLE = 'Vertical 9:16 phone game background, painterly digital matte painting, prehistoric world, mysterious and cinematic atmosphere, rich but soft colors. Keep the center of each panel calm, simple and slightly dark (game pieces will sit on top of it): no big objects in the middle, detail only near the edges, top sky and bottom ground. Dinosaurs appear only as small or medium figures in the far and middle distance, partly in silhouette, never close-up and never in the center. No people, no text, no letters, no logo, no watermark, no frame, no border, no UI.';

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

// 시대별 장면 목록 (장소 × 분위기). 트라이아스기 32, 쥐라기 36, 백악기 32 = 100
const COUNT = { triassic: 32, jurassic: 36, cretaceous: 32 };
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
// 한 번에 두 장(같은 시대, 나란히). 하루 5번 = 10장. 시대를 돌아가며 섞는다
const pairs = [];
for (let i = 0; pairs.length < 50 && i < 40; i += 2) for (const era of ['triassic', 'jurassic', 'cretaceous']) if (scenes[era][i + 1]) pairs.push([scenes[era][i], scenes[era][i + 1]]);

const PAIR = 'Make ONE image that contains TWO separate vertical 9:16 phone game backgrounds placed side by side (left panel and right panel), the whole image is nearly square. Separate the two panels with a thin plain white vertical gap. Each panel is a complete picture on its own. No text or numbers anywhere.';
const STYLE2 = STYLE.replace('Vertical 9:16 phone game background, ', 'Style for both panels: ');

let md = `# 공룡카드 배경 그림 프롬프트 (한 번에 2장 × 50번 = 100장)

- **그리는 곳:** Gemini (Grok 도 좋아요). 한 번 요청하면 **세로 그림 두 장이 나란히** 나와요. 정사각형에 가깝게 받아 주세요.
- **하루 5번(10장)**이면 10일에 100장이에요. 순서대로 안 해도 괜찮아요.
- **올릴 때:** 그림과 번호(예: BG-07)를 같이 알려 주세요. 제가 가운데를 잘라 두 장으로 나눠 넣어요. 번호를 잊어도 그림을 보고 시대를 골라요.
- 두 장이 가운데에서 이어져 한 장처럼 나오면 "왼쪽과 오른쪽을 흰 줄로 나눠서 따로 두 장" 이라고 한 번 더 말해 주세요.
- 가운데는 게임판이 올라가니 각 그림의 **가운데가 비어 있고 조금 어두운** 게 좋아요.
- 레벨 10개마다 시대가 바뀌고(트라이아스기 → 쥐라기 → 백악기), 같은 시대 그림이 레벨마다 돌아가며 나와요.

`;
pairs.forEach(([a, b], i) => {
  if (i % 5 === 0) md += `\n## ${i / 5 + 1}일째\n\n`;
  const no = String(i + 1).padStart(2, '0');
  const sc = (x) => `${x.setting}, ${x.mood}. In the distance: ${x.dino}; far away: ${x.extra}.`;
  md += `### BG-${no} · ${ERAS[a.era].ko} 2장\n\n\`\`\`\n${PAIR} ${STYLE2}\nLEFT panel: ${sc(a)}\nRIGHT panel: ${sc(b)}\n\`\`\`\n\n`;
});
fs.writeFileSync('docs/background-prompts.md', md);
console.log('wrote', pairs.length * 2);
