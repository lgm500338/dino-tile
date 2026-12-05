import React, { useMemo, useState } from 'react';
import { DINO_ENTRIES, ERA_KO, type DinoEntry, type DinoEra } from '../data/dino';
import { DinoEggTile, EGG_W, EGG_H } from './DinoEggTile';

// ?egg-preview : 공룡알 타일 시안. 겹친 알(아래층은 어둡게)과 알 깨지는 연출을 눌러서 확인한다.
const READY = DINO_ENTRIES.filter((d) => ['d_tyrannosaurus','d_triceratops','d_stegosaurus','d_brachiosaurus','d_velociraptor','d_spinosaurus','d_pteranodon','d_mosasaurus','d_parasaurolophus','d_coelophysis','d_plesiosaurus','d_quetzalcoatlus'].includes(d.id));

const BG: Record<DinoEra, string> = {
  triassic: 'radial-gradient(ellipse at 50% 0%, #6b2a1a 0%, #2a120c 60%, #140806 100%)',
  jurassic: 'radial-gradient(ellipse at 50% 0%, #1f4a32 0%, #0e2418 60%, #06120b 100%)',
  cretaceous: 'radial-gradient(ellipse at 50% 0%, #4a1a2e 0%, #220c18 60%, #10060b 100%)',
};

type T = { key: string; dino: DinoEntry; x: number; y: number; layer: number };

const buildBoard = (): T[] => {
  const t: T[] = []; let k = 0;
  const pick = () => READY[k++ % READY.length];
  // 3층: 아래층은 반 칸씩 어긋나게
  for (let layer = 0; layer < 3; layer++) {
    const off = layer % 2 ? 0.5 : 0;
    const cols = 4 - (layer === 2 ? 1 : 0), rows = 4 - (layer === 2 ? 1 : 0);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      if (layer === 1 && (r + c) % 2) continue;
      t.push({ key: `${layer}-${r}-${c}`, dino: pick(), x: c + off + (layer === 2 ? 0.5 : 0), y: r + off + (layer === 2 ? 0.5 : 0), layer });
    }
  }
  return t;
};

const overlaps = (a: T, b: T) => Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;

export const EggPreview: React.FC = () => {
  const [era, setEra] = useState<DinoEra>('cretaceous');
  const [tiles, setTiles] = useState<T[]>(buildBoard);
  const [cracking, setCracking] = useState<Set<string>>(new Set());
  const covered = useMemo(() => {
    const s = new Set<string>();
    for (const a of tiles) if (tiles.some((b) => b.layer > a.layer && !cracking.has(b.key) && overlaps(a, b))) s.add(a.key);
    return s;
  }, [tiles, cracking]);

  const GX = EGG_W * 0.98, GY = EGG_H * 0.98;
  return (
    <div className="min-h-screen w-full text-white flex flex-col items-center py-6 gap-4" style={{ background: BG[era] }}>
      <h1 className="text-xl font-bold">공룡알 타일 시안</h1>
      <p className="text-sm opacity-80">맨 위 알을 눌러 보세요. 가려진 알은 어둡게 보이고, 누르면 흔들려요.</p>
      <div className="flex gap-2">
        {(['triassic', 'jurassic', 'cretaceous'] as DinoEra[]).map((e) => (
          <button key={e} onClick={() => setEra(e)} className={`px-3 py-1 rounded-full text-sm ${era === e ? 'bg-white text-black' : 'bg-white/15'}`}>{ERA_KO[e]} 배경</button>
        ))}
        <button onClick={() => { setTiles(buildBoard()); setCracking(new Set()); }} className="px-3 py-1 rounded-full text-sm bg-amber-400 text-black">다시</button>
      </div>
      <div className="relative" style={{ width: GX * 4 + 10, height: GY * 4 + 10 }}>
        {tiles.map((t) => (
          <div key={t.key} className="absolute" style={{ left: t.x * GX, top: t.y * GY - t.layer * 4, zIndex: t.layer * 10 }}>
            <DinoEggTile
              dino={t.dino}
              covered={covered.has(t.key)}
              cracking={cracking.has(t.key)}
              onClick={() => setCracking((s) => new Set(s).add(t.key))}
              onCracked={() => setTiles((ts) => ts.filter((x) => x.key !== t.key))}
            />
          </div>
        ))}
      </div>
      <h2 className="text-base font-bold mt-4">지금 준비된 그림 ({READY.length}종 중 일부)</h2>
      <div className="flex flex-wrap justify-center gap-3 max-w-md">
        {READY.map((d) => <DinoEggTile key={d.id} dino={d} />)}
      </div>
    </div>
  );
};
