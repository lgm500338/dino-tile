import type { TileThemeItem } from '../../types/game';
import { DINO_ENTRIES, ERA_KO } from './index';
import sheets from '../../../public/dinos/sheets.json';

// 그림이 준비된 공룡만 게임에 쓴다. 그림 목록은 public/dinos/ 의 png 파일에서 빌드할 때 읽는다.
const ART = import.meta.glob('../../../public/dinos/d_*.png', { query: '?url', import: 'default', eager: true });
const HAS_ART = new Set(Object.keys(ART).map((p) => p.split('/').pop()!.replace('.png', '')));

// 순서: 시트 순서(유명한 공룡 먼저) → 앞 레벨일수록 유명한 공룡이 나온다
const ORDER: string[] = Object.keys(sheets).sort().flatMap((k) => (sheets as Record<string, string[]>)[k]);

const PALETTE: Pick<TileThemeItem, 'primaryColor' | 'glowColor' | 'textColor' | 'badgeBg'> = {
  primaryColor: 'from-amber-200 via-amber-400 to-orange-600',
  glowColor: 'rgba(251, 191, 36, 0.6)',
  textColor: 'text-amber-950',
  badgeBg: 'bg-amber-400',
};

export const DINO_TILES: TileThemeItem[] = ORDER.filter((id) => HAS_ART.has(id)).map((id) => {
  const d = DINO_ENTRIES.find((x) => x.id === id)!;
  return {
    id: d.id,
    name: d.scientificName,
    titleKo: d.nameKo,
    shortLabel: d.nameKo.slice(0, 4),
    emoji: d.id, // 그림 파일 이름 (renderTileGraphic 의 'dino' 에서 쓴다)
    symbolType: 'dino',
    ...PALETTE,
    category: `${ERA_KO[d.era]} · ${d.groupKo} · ${d.size}`,
    discoveryDate: `${d.age} · ${d.foundIn}`,
    description: `${d.trait}`,
    factsDetail: `알고 있었나요? ${d.funFact}`,
    descriptionEn: d.trait,
  };
});

export const DINO_ERA_OF: Record<string, string> = Object.fromEntries(DINO_ENTRIES.map((d) => [d.id, d.era]));
