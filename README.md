# 공룡카드 (Dino Cards)

공룡시대 생물로 하는 3-타일 매치 퍼즐 게임. 우주 타일(cosmic-tile)의 엔진을 그대로 복사해서 시작했습니다.
React + Vite + TypeScript + Tailwind CSS.

## 지금 상태
- 게임 엔진(매칭, 레벨 생성, 타일 크기, 도감, 코인)은 우주 타일과 같습니다. 화면에는 아직 우주 타일이 나옵니다.
- 공룡 도감 데이터 215종: `src/data/dino/` (트라이아스기 53 · 쥐라기 73 · 백악기 89)
- 도감 읽기용: `docs/dino-collection.md`
- GPT 그림 요청 문구: `docs/gpt-image-prompts.md`
- 2x2 그림 시트 자르기: `node scripts/split-sheet.mjs <시트 번호> <그림 파일>` → `public/dinos/<id>.png`
- 두 문서는 데이터에서 다시 만들어요: `npx tsx scripts/gen-dino-docs.ts`
- 12개 언어 구조: `src/i18n/` (언어별 파일, 고른 언어만 내려받기)

## 시대 구성
| 시대 | 배경 | 카드 박(Foil) 색 |
|---|---|---|
| 트라이아스기 | 붉은 사막 | 호박 골드 + 로즈골드 |
| 쥐라기 | 밀림 | 에메랄드 + 진주빛 시안 |
| 백악기 | 화산과 꽃 핀 숲 | 다크 루비 + 오로라 바이올렛 |

## 배포 (Vercel)
- Framework Preset: **Vite** / Build Command: `npm run build` / Output Directory: `dist`

© 2026 아이디어믹스랩. All rights reserved.
