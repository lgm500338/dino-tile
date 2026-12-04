import { TRIASSIC } from './triassic';
import { JURASSIC } from './jurassic';
import { CRETACEOUS } from './cretaceous';
import type { DinoEntry, DinoEra } from './types';

export * from './types';
export { TRIASSIC, JURASSIC, CRETACEOUS };

/** 공룡카드 도감 전체 (한국어 원본). 시대 순서: 트라이아스기 → 쥐라기 → 백악기 */
export const DINO_ENTRIES: DinoEntry[] = [...TRIASSIC, ...JURASSIC, ...CRETACEOUS];

export const DINO_BY_ID: Record<string, DinoEntry> = Object.fromEntries(DINO_ENTRIES.map((d) => [d.id, d]));

export const entriesOfEra = (era: DinoEra) => DINO_ENTRIES.filter((d) => d.era === era);
