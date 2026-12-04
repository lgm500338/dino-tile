import { DINO_ENTRIES, type DinoEntry } from '../data/dino';
import type { LangCode } from './languages';

/** 번역 파일 한 항목: 한국어 원본에서 글자로 된 칸만 바꾼다 (학명·시대·무리는 그대로) */
export type DinoTextFields = Pick<DinoEntry, 'nameKo' | 'age' | 'nameMeaning' | 'size' | 'diet' | 'foundIn' | 'trait' | 'funFact'>;
export type DinoLocaleFile = Record<string, Partial<DinoTextFields>>;

// 언어별 도감 번역 파일: src/i18n/locales/<코드>/dino.json  ({ "d_tyrannosaurus": { "nameKo": "Tyrannosaurus", ... } })
// import.meta.glob 의 지연 로딩 덕분에 고른 언어 파일 하나만 내려받는다.
const LOADERS = import.meta.glob<DinoLocaleFile>('./locales/*/dino.json', { import: 'default' });

const cache = new Map<LangCode, DinoEntry[]>();

/** 고른 언어의 도감을 돌려준다. 번역이 없는 칸은 한국어 원본(영어 사용자는 학명)으로 채운다. */
export const loadDinoEntries = async (lang: LangCode): Promise<DinoEntry[]> => {
  if (lang === 'ko') return DINO_ENTRIES;
  const hit = cache.get(lang);
  if (hit) return hit;
  const loader = LOADERS[`./locales/${lang}/dino.json`];
  const tr: DinoLocaleFile = loader ? await loader() : {};
  const merged = DINO_ENTRIES.map((d) => ({ ...d, nameKo: d.scientificName, ...tr[d.id] }));
  cache.set(lang, merged);
  return merged;
};
