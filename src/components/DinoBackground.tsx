import React, { useMemo } from 'react';
import { DINO_TILES, DINO_ERA_OF } from '../data/dino/tiles';
import { DINO_BY_ID } from '../data/dino';
import type { DinoEra } from '../data/dino';

// ---------------------------------------------------------------------------
// 공룡카드 배경
// - 레벨 10개마다 시대가 바뀐다: 트라이아스기(붉은 사막) → 쥐라기(밀림) → 백악기(화산)
// - public/bgs/bg_<era>_<번호>.webp 그림이 있으면 그 시대 그림을 레벨마다 돌아가며 쓰고, 천천히 움직인다
// - 그림이 없으면 시대별 그라데이션 + 지평선 + 천천히 움직이는 공룡 실루엣(임시)
// 그림 추가: node scripts/add-bg.mjs <era> <파일...>
// ---------------------------------------------------------------------------

const ERAS: DinoEra[] = ['triassic', 'jurassic', 'cretaceous'];

const BG_FILES = import.meta.glob('../../public/bgs/bg_*.{webp,jpg,png}', { query: '?url', import: 'default', eager: true });
const BGS: Record<DinoEra, string[]> = { triassic: [], jurassic: [], cretaceous: [] };
for (const p of Object.keys(BG_FILES).sort()) {
  const name = p.split('/').pop()!;
  const era = name.split('_')[1] as DinoEra;
  if (BGS[era]) BGS[era].push(`/bgs/${name}`);
}

export const eraOfLevel = (levelNumber: number): DinoEra => ERAS[Math.floor((Math.max(1, levelNumber) - 1) / 10) % 3];

/** 이 레벨의 배경 그림 (같은 시대 그림을 차례로 돌려 쓴다). 없으면 null */
export const bgOfLevel = (levelNumber: number): string | null => {
  const n = Math.max(1, levelNumber) - 1;
  const list = BGS[eraOfLevel(levelNumber)];
  if (!list.length) return null;
  const k = Math.floor(n / 30) * 10 + (n % 10); // 이 시대에서 몇 번째 레벨인지
  return list[k % list.length];
};

const ERA_LOOK: Record<DinoEra, { sky: string; glow: string; far: string; near: string; mote: string }> = {
  triassic: { sky: 'linear-gradient(180deg, #12060a 0%, #2a0f0c 40%, #6e2a14 72%, #b5562a 80%, #3a160c 100%)', glow: 'rgba(255,150,80,0.35)', far: '#4a1c10', near: '#1e0a06', mote: 'rgba(255,200,140,0.75)' },
  jurassic: { sky: 'linear-gradient(180deg, #050d0a 0%, #0b2118 40%, #2a5a3a 72%, #5f8f5a 80%, #0f2a1a 100%)', glow: 'rgba(160,255,200,0.22)', far: '#173a26', near: '#07150d', mote: 'rgba(200,255,190,0.7)' },
  cretaceous: { sky: 'linear-gradient(180deg, #0c0510 0%, #26101f 40%, #6a2224 72%, #c2502a 80%, #2e0e1c 100%)', glow: 'rgba(255,120,90,0.35)', far: '#3a1420', near: '#14060c', mote: 'rgba(255,190,120,0.8)' },
};

// 시대별 지평선 모양 (viewBox 0 0 400 100)
const FAR_RIDGE: Record<DinoEra, string> = {
  // 탁자 모양 바위산
  triassic: 'M0,70 L30,70 L36,40 L80,40 L86,70 L150,72 L170,55 L215,55 L222,72 L290,70 L300,48 L330,48 L338,70 L400,68 L400,100 L0,100 Z',
  // 키 큰 침엽수 숲
  jurassic: 'M0,72 L10,72 L16,38 L22,72 L40,70 L48,30 L56,70 L80,72 L86,50 L92,72 L130,70 L138,26 L146,70 L170,72 L176,46 L182,72 L230,70 L238,34 L246,70 L280,72 L286,52 L292,72 L330,70 L338,28 L346,70 L370,72 L376,44 L382,72 L400,72 L400,100 L0,100 Z',
  // 화산
  cretaceous: 'M0,74 L60,70 L120,72 L170,46 L192,24 L212,24 L232,46 L290,70 L350,68 L400,72 L400,100 L0,100 Z',
};
const NEAR_GROUND: Record<DinoEra, string> = {
  triassic: 'M0,32 C60,22 120,34 200,28 C280,22 340,34 400,26 L400,100 L0,100 Z',
  jurassic: 'M0,30 C40,12 70,34 110,22 C150,10 190,32 240,24 C290,16 340,32 400,20 L400,100 L0,100 Z',
  cretaceous: 'M0,34 C70,24 130,36 210,30 C290,24 350,34 400,28 L400,100 L0,100 Z',
};

// 레벨마다 조금씩 다른 공룡이 나오도록 하는 간단한 섞기
const pick = <T,>(arr: T[], seed: number, n: number): T[] => {
  const a = [...arr];
  let s = seed * 9301 + 49297;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
};

// 지상 공룡 실루엣 자리: [왼쪽 %, 바닥에서 %, 크기 px, 층(0 먼 곳, 1 가까운 곳)]
const SLOTS: [number, number, number, 0 | 1][] = [
  [6, 27.5, 46, 0], [58, 27.8, 40, 0], [80, 27.2, 52, 0],
  [-4, 18, 118, 1], [64, 17, 104, 1],
];

const Flyer: React.FC<{ top: string; delay: number; dur: number; size: number; color: string }> = ({ top, delay, dur, size, color }) => (
  <div className="absolute dino-fly" style={{ top, left: 0, animationDelay: `${delay}s`, animationDuration: `${dur}s` }}>
    <svg width={size} height={size * 0.45} viewBox="0 0 40 18" className="dino-flap" style={{ animationDuration: `${1.2 + (size % 3) * 0.2}s` }}>
      <path d="M20,9 C14,2 7,1 0,4 C7,5 12,8 17,11 L20,13 L23,11 C28,8 33,5 40,4 C33,1 26,2 20,9 Z M20,9 L25,8 L29,9 L24,10 Z" fill={color} />
    </svg>
  </div>
);

export const DinoBackground: React.FC<{ levelNumber: number }> = ({ levelNumber }) => {
  const era = eraOfLevel(levelNumber);
  const look = ERA_LOOK[era];
  const img = bgOfLevel(levelNumber);

  const walkers = useMemo(() => {
    const ground = DINO_TILES.filter((t) => DINO_ERA_OF[t.id] === era && !['P', 'M'].includes(DINO_BY_ID[t.id]?.group));
    const pool = ground.length >= SLOTS.length ? ground : DINO_TILES.filter((t) => !['P', 'M'].includes(DINO_BY_ID[t.id]?.group));
    return pick(pool, levelNumber, SLOTS.length).map((t, i) => ({ id: t.id, slot: SLOTS[i], flip: (levelNumber + i) % 2 === 0 }));
  }, [era, levelNumber]);

  return (
    <div className="fixed inset-0 -z-0 pointer-events-none overflow-hidden" style={{ background: look.sky }}>
      {img ? (
        // 배경 그림: 아주 천천히 확대·이동 (레벨마다 그림이 바뀐다)
        <div key={img} className="absolute -inset-[6%] dino-pan dino-fade-in" style={{ backgroundImage: `url(${img})`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(0.82) saturate(1.05)' }} />
      ) : (
        <>
          {/* 먼 지평선 (천천히 흘러간다) */}
          <div className="absolute inset-x-[-10%] dino-drift-slow" style={{ bottom: '24%', height: '22%' }}>
            {era === 'cretaceous' && (
              <>
                <div className="absolute dino-lava" style={{ left: '47%', top: '6%', width: '10%', height: '30%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,170,60,0.9), rgba(255,80,30,0) 70%)' }} />
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="absolute rounded-full dino-smoke" style={{ left: '48.5%', top: '14%', width: 34, height: 34, background: 'radial-gradient(circle, rgba(60,40,45,0.75), rgba(60,40,45,0) 70%)', animationDelay: `${i * 2.5}s` }} />
                ))}
              </>
            )}
            <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full"><path d={FAR_RIDGE[era]} fill={look.far} /></svg>
          </div>
          {/* 먼 곳 공룡 */}
          {walkers.filter((w) => w.slot[3] === 0).map((w, i) => (
            <img key={w.id + i} src={`/dinos/${w.id}.png`} alt="" draggable={false} className="absolute dino-graze"
              style={{ left: `${w.slot[0]}%`, bottom: `${w.slot[1]}%`, width: w.slot[2], filter: `brightness(0) blur(0.6px)`, opacity: 0.55, ['--flip' as string]: w.flip ? -1 : 1, animationDelay: `${-i * 5}s`, animationDuration: `${16 + i * 4}s` }} />
          ))}
          {/* 가까운 땅 */}
          <div className="absolute inset-x-[-10%] bottom-0 dino-drift" style={{ height: '27%' }}>
            <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full"><path d={NEAR_GROUND[era]} fill={look.near} /></svg>
          </div>
          {/* 가까운 곳 공룡 */}
          {walkers.filter((w) => w.slot[3] === 1).map((w, i) => (
            <img key={w.id + 'n' + i} src={`/dinos/${w.id}.png`} alt="" draggable={false} className="absolute dino-graze"
              style={{ left: `${w.slot[0]}%`, bottom: `${w.slot[1]}%`, width: w.slot[2], filter: 'brightness(0)', opacity: 0.85, ['--flip' as string]: w.flip ? -1 : 1, animationDelay: `${-i * 7 - 3}s`, animationDuration: `${20 + i * 5}s` }} />
          ))}
        </>
      )}
      {/* 하늘을 나는 익룡 */}
      <Flyer top="14%" delay={0} dur={46} size={30} color="rgba(10,5,5,0.7)" />
      <Flyer top="22%" delay={-18} dur={60} size={20} color="rgba(10,5,5,0.5)" />
      {/* 안개와 빛 입자 */}
      <div className="absolute -inset-x-1/4 top-1/3 h-1/2 opacity-60 dino-mist" style={{ background: `radial-gradient(ellipse at center, ${look.glow}, transparent 60%)`, filter: 'blur(30px)' }} />
      {[...Array(18)].map((_, i) => (
        <span key={i} className="absolute rounded-full dino-mote" style={{
          left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, width: 2 + (i % 3), height: 2 + (i % 3),
          background: look.mote, boxShadow: `0 0 6px ${look.mote}`,
          animationDelay: `${(i * 0.7) % 9}s`, animationDuration: `${9 + (i % 5) * 2}s`,
        }} />
      ))}
      {/* 가운데(게임판)는 살짝 어둡게 해서 알이 잘 보이게 */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 70% 45% at 50% 45%, rgba(0,0,0,0.28), transparent 75%)' }} />
    </div>
  );
};
