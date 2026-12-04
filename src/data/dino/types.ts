// ---------------------------------------------------------------------------
// 공룡시대 도감 데이터 형식
// 과학적으로 확인된 사실만 쓰고, 단정할 수 없는 내용은 "~로 여겨집니다/추정됩니다"로 적는다.
// 크기는 대략적인 몸길이(익룡은 날개 편 길이)이며, 연구마다 조금씩 다를 수 있다.
// ---------------------------------------------------------------------------

export type DinoEra = 'triassic' | 'jurassic' | 'cretaceous';

/**
 * 무리
 * T 수각류(두 발 육식 공룡과 그 친척, 새 포함)
 * S 용각형류(목 긴 공룡)
 * O 조반류(뿔·갑옷·오리주둥이·골판 공룡 등)
 * P 익룡
 * M 바다 파충류(어룡·수장룡·모사사우루스 등)와 바다 생물
 * X 그 밖의 공룡시대 생물(악어 친척, 포유류 친척, 거북, 양서류 등)
 */
export type DinoGroup = 'T' | 'S' | 'O' | 'P' | 'M' | 'X';

// [id, 학명, 한글 이름, 무리, 살았던 때, 이름 뜻, 크기, 먹이, 발견된 곳, 특이점, 알고 있었나요?, 그림용 외형 설명(영어)]
export type DinoRow = [
  string, string, string, DinoGroup, string, string, string, string, string, string, string, string,
];

export interface DinoEntry {
  id: string;
  era: DinoEra;
  scientificName: string;
  nameKo: string;
  group: DinoGroup;
  groupKo: string;
  age: string;
  nameMeaning: string;
  size: string;
  diet: string;
  foundIn: string;
  trait: string;
  funFact: string;
  /** GPT 그림 요청용 외형 설명 (영어) */
  look: string;
}

export const GROUP_KO: Record<DinoGroup, string> = {
  T: '수각류',
  S: '용각형류',
  O: '조반류',
  P: '익룡',
  M: '바다 생물',
  X: '공룡시대 생물',
};

export const ERA_KO: Record<DinoEra, string> = {
  triassic: '트라이아스기',
  jurassic: '쥐라기',
  cretaceous: '백악기',
};

export const toEntries = (era: DinoEra, rows: DinoRow[]): DinoEntry[] =>
  rows.map(([id, scientificName, nameKo, group, age, nameMeaning, size, diet, foundIn, trait, funFact, look]) => ({
    id, era, scientificName, nameKo, group, groupKo: GROUP_KO[group], age, nameMeaning, size, diet, foundIn, trait, funFact, look,
  }));
