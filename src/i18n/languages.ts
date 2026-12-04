// ---------------------------------------------------------------------------
// 공룡카드 지원 언어 (12개)
// 한국어가 원본이고, 나머지 언어는 src/i18n/locales/<코드>/ 에 언어별 파일로 둔다.
// 고른 언어의 파일만 그때 내려받으므로(지연 로딩) 언어를 늘려도 앱이 무거워지지 않는다.
// ---------------------------------------------------------------------------

export const LANGUAGES = [
  { code: 'ko', name: '한국어', gameTitle: '공룡카드' },
  { code: 'en', name: 'English', gameTitle: 'Dino Cards' },
  { code: 'es', name: 'Español', gameTitle: 'Cartas Dino' },
  { code: 'ja', name: '日本語', gameTitle: '恐竜カード' },
  { code: 'zh-Hans', name: '简体中文', gameTitle: '恐龙卡片' },
  { code: 'zh-Hant', name: '繁體中文', gameTitle: '恐龍卡片' },
  { code: 'pt-BR', name: 'Português (Brasil)', gameTitle: 'Cartas Dino' },
  { code: 'fr', name: 'Français', gameTitle: 'Cartes Dino' },
  { code: 'de', name: 'Deutsch', gameTitle: 'Dino-Karten' },
  { code: 'id', name: 'Bahasa Indonesia', gameTitle: 'Kartu Dino' },
  { code: 'vi', name: 'Tiếng Việt', gameTitle: 'Thẻ Khủng Long' },
  { code: 'th', name: 'ไทย', gameTitle: 'การ์ดไดโนเสาร์' },
] as const;

export type LangCode = (typeof LANGUAGES)[number]['code'];

/** 브라우저 언어에서 가장 가까운 지원 언어를 고른다 */
export const detectLanguage = (navLangs: readonly string[] = navigator.languages ?? [navigator.language]): LangCode => {
  for (const raw of navLangs) {
    const l = raw.toLowerCase();
    if (l.startsWith('zh')) return /tw|hk|mo|hant/.test(l) ? 'zh-Hant' : 'zh-Hans';
    if (l.startsWith('pt')) return 'pt-BR';
    const hit = LANGUAGES.find((x) => x.code.toLowerCase() === l.split('-')[0]);
    if (hit) return hit.code;
  }
  return 'en';
};
