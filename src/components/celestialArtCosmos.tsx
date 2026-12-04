import React from 'react';

// ---------------------------------------------------------------------------
// 다섯 번째로 추가한 천체 28종의 타일 그림 (200 → 228종)
// 기존 그림과 같은 방식: 44x44 캔버스, 가운데(22,22)에 크게, 진한 그라데이션 + 위쪽 하이라이트.
// 그라데이션 id는 'gc_' 로 시작 (타일마다 고유하게 바꾸는 처리는 JellyTile 쪽에서 한다)
// 같은 구간에 함께 나와도 헷갈리지 않도록 색·모양을 서로 확실히 다르게 그린다.
// ---------------------------------------------------------------------------

const lin = (id: string, a: string, b: string, c: string) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stopColor={a} />
    <stop offset="55%" stopColor={b} />
    <stop offset="100%" stopColor={c} />
  </linearGradient>
);

/** 가운데가 밝고 바깥으로 사라지는 빛 번짐 */
const rad = (id: string, a: string, b: string, c: string) => (
  <radialGradient id={id} cx="50%" cy="50%" r="50%">
    <stop offset="0%" stopColor={a} />
    <stop offset="45%" stopColor={b} />
    <stop offset="100%" stopColor={c} stopOpacity="0" />
  </radialGradient>
);

/** 끝까지 진한 구형 그라데이션 */
const solid = (id: string, a: string, b: string, c: string) => (
  <radialGradient id={id} cx="38%" cy="35%" r="70%">
    <stop offset="0%" stopColor={a} />
    <stop offset="55%" stopColor={b} />
    <stop offset="100%" stopColor={c} />
  </radialGradient>
);

const glint = (cx = 17, cy = 13.5, rx = 6, ry = 2.5, op = 0.5) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#ffffff" opacity={op} />
);

const starPoints = (n: number, R: number, r: number, cx = 22, cy = 22, rot = -90) => {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const rr = i % 2 === 0 ? R : r;
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
};

/** 네 갈래 반짝 별 */
const spark = (cx: number, cy: number, R: number, fill: string, key?: React.Key) => (
  <polygon key={key} points={starPoints(4, R, R * 0.3, cx, cy, -90)} fill={fill} />
);

/** 결정적 난수 (그림이 매번 같게) */
const rng = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
};

/** 밤하늘 원판 (딥스카이 타일 바탕) */
const skyDisk = (id: string, a = '#312e81', b = '#1e1b4b', c = '#020617', r = 18) => (
  <>
    <circle cx="22" cy="22" r={r} fill={`url(#${id})`} />
    <defs>{solid(id, a, b, c)}</defs>
  </>
);

const tinyStars = (seed: number, n: number, R = 16, color = '#e0e7ff') => {
  const r = rng(seed);
  const out: React.ReactElement[] = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * R;
    out.push(<circle key={i} cx={22 + Math.cos(a) * d} cy={22 + Math.sin(a) * d} r={0.35 + r() * 0.45} fill={color} opacity={0.5 + r() * 0.5} />);
  }
  return out;
};

/** 나선팔 위에 흩어진 조각들 (얼굴을 정면으로 보는 나선 은하) */
const spiralClumps = (seed: number, arms: number, turns: number, R: number, colors: string[], n: number, size = 1) => {
  const r = rng(seed);
  const out: React.ReactElement[] = [];
  for (let i = 0; i < n; i++) {
    const arm = i % arms;
    const t = 0.12 + r() * 0.88;
    const a = (arm / arms) * Math.PI * 2 + t * turns * Math.PI * 2 + (r() - 0.5) * 0.5;
    const d = t * R + (r() - 0.5) * 2;
    out.push(<circle key={i} cx={22 + Math.cos(a) * d} cy={22 + Math.sin(a) * d} r={(0.6 + r() * 1.1) * size} fill={colors[i % colors.length]} opacity={0.75 + r() * 0.25} />);
  }
  return out;
};

/** 나선팔 한 줄 (path) */
const armPath = (offset: number, turns: number, R: number, cx = 22, cy = 22, squash = 1) => {
  const pts: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const a = offset + t * turns * Math.PI * 2;
    const d = 2 + t * R;
    pts.push(`${(cx + Math.cos(a) * d).toFixed(2)},${(cy + Math.sin(a) * d * squash).toFixed(2)}`);
  }
  return 'M ' + pts.join(' L ');
};

/** 행성 둘레 얇은 빛 테두리 + 하이라이트 */
const planetRim = (r: number, color = '#ffffff', cx = 22, cy = 22) => (
  <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="0.8" opacity="0.55" />
);

// 그림마다 실제로 그려진 범위 (타일을 꽉 채우도록)
export const COSMOS_VIEWBOX: Record<string, string> = {
  kepler22b: '3 3 38 38', osiris: '2 3 40 38', toi700d: '3 3 38 38', lhs1140b: '3 3 38 38',
  k218b: '3 3 38 38', gliese667cc: '2 2 40 40', kelt9b: '2 2 40 40', wasp12b: '1 5 42 34',
  kepler10b: '3 3 38 38', tres2b: '3 3 38 38', hr8799: '3 3 38 38', betapicb: '1 5 42 34',
  psrplanets: '2 2 40 40',
  m63: '3 3 38 38', m81: '3 3 38 38', leotriplet: '3 3 38 38', needle: '3 3 38 38',
  hoag: '3 3 38 38', ngc1300: '3 3 38 38', mice: '3 3 38 38', tadpole: '3 3 38 38',
  sculptor: '3 3 38 38', fireworks: '3 3 38 38', m74: '3 3 38 38', bullet: '2 5 40 34',
  virgo: '3 3 38 38', abell2744: '3 3 38 38', laniakea: '3 3 38 38',
};

export function renderCosmosArt(symbolType: string): React.ReactElement | null {
  switch (symbolType) {
    // ================= 4구간: 외계행성 =================
    case 'kepler22b': // 짙푸른 바다 행성 + 흰 구름 소용돌이 + 구석의 노란 해
      return (
        <>
          <circle cx="36" cy="8" r="6" fill="url(#gc_k22_sun)" />
          <circle cx="36" cy="8" r="2.6" fill="#fef9c3" />
          <circle cx="21" cy="23" r="16" fill="url(#gc_k22_sea)" />
          <path d="M 8 18 Q 15 14 22 18 Q 29 22 34 17" stroke="#f0f9ff" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.9" />
          <path d="M 7 27 Q 13 24 18 27 Q 24 31 31 27 Q 34 25 36 27" stroke="#e0f2fe" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.85" />
          <path d="M 23 33 Q 27 30 30 33 Q 27 36 23 33" fill="#f0f9ff" opacity="0.8" />
          <circle cx="15" cy="22.5" r="2.2" fill="none" stroke="#f0f9ff" strokeWidth="1.2" opacity="0.8" />
          {planetRim(16, '#bae6fd', 21, 23)}
          {glint(15, 12.5, 5.5, 2, 0.5)}
          <defs>
            {rad('gc_k22_sun', '#fffbeb', '#fbbf24', '#f59e0b')}
            {solid('gc_k22_sea', '#38bdf8', '#1d4ed8', '#172554')}
          </defs>
        </>
      );

    case 'osiris': // 주황 가스 행성 + 별 반대쪽으로 혜성처럼 날아가는 푸른 대기 꼬리
      return (
        <>
          <circle cx="7" cy="9" r="6" fill="url(#gc_osi_star)" />
          <circle cx="7" cy="9" r="2.8" fill="#fffbeb" />
          <path d="M 22 12 Q 35 15 42 31 Q 35 26 30 33 Q 31 25 21 32 Z" fill="url(#gc_osi_tail)" />
          <path d="M 25 15 Q 33 19 39 27" stroke="#e0f2fe" strokeWidth="0.8" fill="none" opacity="0.7" />
          <circle cx="20" cy="22" r="10.5" fill="url(#gc_osi_body)" />
          <path d="M 10.5 19 Q 20 21 29.8 19 M 10 24 Q 20 26.5 30 24" stroke="#9a3412" strokeWidth="1.3" fill="none" opacity="0.7" />
          {planetRim(10.5, '#fed7aa', 20, 22)}
          {glint(16, 15.5, 4, 1.6, 0.5)}
          <defs>
            {rad('gc_osi_star', '#ffffff', '#fde68a', '#f59e0b')}
            {solid('gc_osi_body', '#fdba74', '#ea580c', '#7c2d12')}
            <linearGradient id="gc_osi_tail" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="60%" stopColor="#2563eb" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.15" />
            </linearGradient>
          </defs>
        </>
      );

    case 'toi700d': // '눈알 행성': 늘 별을 보는 쪽은 둥근 바다, 둘레는 얼음, 반대쪽은 어두운 밤
      return (
        <>
          <circle cx="22" cy="22" r="17" fill="url(#gc_toi_night)" />
          <circle cx="20" cy="20" r="12.5" fill="#e0f2fe" />
          <circle cx="20" cy="20" r="9" fill="url(#gc_toi_sea)" />
          <circle cx="20" cy="20" r="4" fill="#14b8a6" />
          <circle cx="18.5" cy="18.5" r="1.6" fill="#ccfbf1" />
          <path d="M 7 31 Q 22 42 37 29" stroke="#0f172a" strokeWidth="2.5" fill="none" opacity="0.5" />
          {planetRim(17, '#5eead4')}
          {glint(15, 10, 5, 1.8, 0.45)}
          <defs>
            {solid('gc_toi_night', '#334155', '#1e293b', '#020617')}
            {solid('gc_toi_sea', '#2dd4bf', '#0f766e', '#134e4a')}
          </defs>
        </>
      );

    case 'lhs1140b': // 청록 물의 행성 + 물결 줄무늬 + 하얀 얼음 극관
      return (
        <>
          <circle cx="22" cy="22" r="17" fill="url(#gc_lhs_body)" />
          <path d="M 10 10.5 Q 22 2 34 10.5 Q 28 13.5 22 12 Q 16 13.5 10 10.5 Z" fill="#f8fafc" />
          <path d="M 6.5 18 Q 10 16 13.5 18 T 20.5 18 T 27.5 18 T 34.5 18 T 38 17.5" stroke="#99f6e4" strokeWidth="1.3" fill="none" />
          <path d="M 5.5 24 Q 9 22 12.5 24 T 19.5 24 T 26.5 24 T 33.5 24 T 38.5 23.5" stroke="#5eead4" strokeWidth="1.3" fill="none" opacity="0.85" />
          <path d="M 7.5 30 Q 11 28 14.5 30 T 21.5 30 T 28.5 30 T 35.5 30" stroke="#2dd4bf" strokeWidth="1.2" fill="none" opacity="0.7" />
          <path d="M 13 35 Q 22 40 31 35 Q 26 37 22 36.5 Q 18 37 13 35 Z" fill="#e2e8f0" opacity="0.85" />
          {planetRim(17, '#a5f3fc')}
          {glint(15.5, 14.5, 4.5, 1.6, 0.45)}
          <defs>{solid('gc_lhs_body', '#22d3ee', '#0e7490', '#083344')}</defs>
        </>
      );

    case 'k218b': // 연보라 안개 행성 + 떠오르는 분자 방울 (메탄·이산화탄소)
      return (
        <>
          <circle cx="19" cy="24" r="15" fill="url(#gc_k218_body)" />
          <path d="M 5 21 Q 19 25 33 21 M 4.5 27 Q 19 31 33.5 27" stroke="#ddd6fe" strokeWidth="1.2" fill="none" opacity="0.55" />
          {planetRim(15, '#e9d5ff', 19, 24)}
          {glint(13, 15, 4.5, 1.6, 0.45)}
          {/* 메탄 CH4: 가운데 하나 + 네 개 */}
          <g>
            <line x1="34" y1="9" x2="30" y2="5.5" stroke="#f5f3ff" strokeWidth="0.8" />
            <line x1="34" y1="9" x2="38.5" y2="6" stroke="#f5f3ff" strokeWidth="0.8" />
            <line x1="34" y1="9" x2="31" y2="13" stroke="#f5f3ff" strokeWidth="0.8" />
            <line x1="34" y1="9" x2="38" y2="12.5" stroke="#f5f3ff" strokeWidth="0.8" />
            <circle cx="34" cy="9" r="2.4" fill="#475569" stroke="#e2e8f0" strokeWidth="0.5" />
            {[[30, 5.5], [38.5, 6], [31, 13], [38, 12.5]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1.3" fill="#f8fafc" />
            ))}
          </g>
          {/* 이산화탄소 CO2: 빨강-검정-빨강 */}
          <g>
            <line x1="33" y1="24" x2="41" y2="24" stroke="#f5f3ff" strokeWidth="0.8" />
            <circle cx="33" cy="24" r="1.7" fill="#ef4444" />
            <circle cx="37" cy="24" r="1.9" fill="#475569" stroke="#e2e8f0" strokeWidth="0.5" />
            <circle cx="41" cy="24" r="1.7" fill="#ef4444" />
          </g>
          <defs>{solid('gc_k218_body', '#c4b5fd', '#7c3aed', '#3b0764')}</defs>
        </>
      );

    case 'gliese667cc': // 붉은 해 하나 + 멀리 빛나는 두 별 + 아래 주황 바위 행성
      return (
        <>
          <circle cx="22" cy="22" r="19" fill="url(#gc_g667_sky)" />
          <circle cx="13" cy="12" r="6.5" fill="url(#gc_g667_red)" />
          <circle cx="13" cy="12" r="3.2" fill="#fecaca" />
          {spark(29, 9, 3.8, '#fef08a')}
          <circle cx="29" cy="9" r="1.2" fill="#ffffff" />
          {spark(35.5, 15, 3, '#fde68a')}
          <circle cx="35.5" cy="15" r="0.95" fill="#ffffff" />
          <path d="M 3.5 30 Q 22 19 40.5 30 A 19 19 0 0 1 3.5 30 Z" fill="url(#gc_g667_ground)" />
          <polygon points="8,33 11,29.5 14,33" fill="#7c2d12" />
          <polygon points="27,31 31,26.5 35,31" fill="#7c2d12" />
          <polygon points="31,31 33,28.5 36,31" fill="#9a3412" />
          <circle cx="20" cy="35" r="1.4" fill="#9a3412" />
          <path d="M 5 29.5 Q 22 19.5 39 29.5" stroke="#fdba74" strokeWidth="0.9" fill="none" opacity="0.8" />
          <defs>
            {solid('gc_g667_sky', '#7f1d1d', '#450a0a', '#1c0505')}
            {rad('gc_g667_red', '#fee2e2', '#ef4444', '#b91c1c')}
            {solid('gc_g667_ground', '#fb923c', '#c2410c', '#431407')}
          </defs>
        </>
      );

    case 'kelt9b': // 하얗게 달아오른 행성 + 이글거리는 빛 번짐 + 열에 흩어져 날아가는 원자 알갱이 + 옆의 푸른 별
      return (
        <>
          <circle cx="36" cy="8" r="7" fill="url(#gc_k9_star)" />
          <circle cx="36" cy="8" r="3.2" fill="#eff6ff" />
          <circle cx="19" cy="24" r="17" fill="url(#gc_k9_aura)" />
          <circle cx="19" cy="24" r="12" fill="url(#gc_k9_body)" />
          <path d="M 8 21 Q 19 24 30 21" stroke="#ea580c" strokeWidth="1.4" fill="none" opacity="0.7" />
          <path d="M 7.5 27 Q 19 30 30.5 27" stroke="#ea580c" strokeWidth="1.2" fill="none" opacity="0.6" />
          {[[33, 25, 1.3], [36.5, 28.5, 1], [39.5, 32, 0.8], [34, 32, 0.9], [38, 37, 0.7], [31, 35.5, 0.8]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#fde047' : '#ffffff'} />
          ))}
          {planetRim(12, '#fff7ed', 19, 24)}
          {glint(14, 17, 4.5, 1.6, 0.6)}
          <defs>
            {rad('gc_k9_star', '#ffffff', '#93c5fd', '#2563eb')}
            {rad('gc_k9_aura', '#fde047', '#f97316', '#dc2626')}
            {solid('gc_k9_body', '#ffffff', '#fde047', '#f59e0b')}
          </defs>
        </>
      );

    case 'wasp12b': // 왼쪽 큰 주황 별로 가스가 빨려 가는, 달걀처럼 늘어난 검은 행성
      return (
        <>
          <circle cx="6" cy="22" r="14" fill="url(#gc_w12_star)" />
          <circle cx="3" cy="22" r="8" fill="#fef3c7" opacity="0.8" />
          <path d="M 25 19 Q 20 15 15 18 Q 18 21 15 25 Q 20 28 25 25 Z" fill="url(#gc_w12_stream)" opacity="0.9" />
          <ellipse cx="31" cy="22" rx="10" ry="7.5" fill="url(#gc_w12_body)" />
          <ellipse cx="31" cy="22" rx="10" ry="7.5" fill="none" stroke="#fb923c" strokeWidth="0.9" opacity="0.7" />
          <path d="M 22 20 Q 31 22 40.5 20" stroke="#57534e" strokeWidth="0.9" fill="none" />
          {glint(29, 16.5, 4, 1.3, 0.35)}
          <defs>
            {rad('gc_w12_star', '#fffbeb', '#fb923c', '#ea580c')}
            {lin('gc_w12_stream', '#fdba74', '#f97316', '#c2410c')}
            {solid('gc_w12_body', '#57534e', '#292524', '#0c0a09')}
          </defs>
        </>
      );

    case 'kepler10b': // 바로 뒤의 커다란 별빛 + 그 앞의 회갈색 바위 행성 (빛나는 가장자리)
      return (
        <>
          <circle cx="22" cy="22" r="18" fill="url(#gc_k10_sky)" />
          <path d="M 4 34 A 20 20 0 0 1 40 34 L 40 40 L 4 40 Z" fill="url(#gc_k10_sun)" opacity="0.95" />
          <circle cx="22" cy="20" r="10.5" fill="url(#gc_k10_body)" />
          <path d="M 12 24 A 10.5 10.5 0 0 0 32 24" stroke="#fb923c" strokeWidth="1.8" fill="none" />
          <circle cx="18" cy="16.5" r="2.2" fill="#44403c" />
          <circle cx="25.5" cy="20" r="1.6" fill="#44403c" />
          <circle cx="20" cy="23.5" r="1.2" fill="#57534e" />
          <path d="M 23 14 L 26 17 L 24.5 19 M 16 21 L 19 22.5" stroke="#f97316" strokeWidth="0.7" fill="none" opacity="0.9" />
          {glint(18, 12.5, 3.8, 1.3, 0.35)}
          <defs>
            {solid('gc_k10_sky', '#1e1b4b', '#0f0a2a', '#000000')}
            {lin('gc_k10_sun', '#fef3c7', '#fbbf24', '#ea580c')}
            {solid('gc_k10_body', '#a8a29e', '#57534e', '#1c1917')}
          </defs>
        </>
      );

    case 'tres2b': // 석탄보다 검은 행성 + 희미한 붉은 빛 테두리 + 별 가득한 하늘
      return (
        <>
          {skyDisk('gc_tr2_sky', '#1e3a8a', '#172554', '#020617')}
          {tinyStars(2006, 18, 17, '#dbeafe')}
          <circle cx="22" cy="22" r="13.5" fill="url(#gc_tr2_glow)" />
          <circle cx="22" cy="22" r="11.5" fill="url(#gc_tr2_body)" />
          <circle cx="22" cy="22" r="11.5" fill="none" stroke="#dc2626" strokeWidth="1" opacity="0.85" />
          <path d="M 14 28 A 11 11 0 0 0 30 28" stroke="#991b1b" strokeWidth="1.5" fill="none" opacity="0.8" />
          {glint(18, 15.5, 3.5, 1.2, 0.18)}
          <defs>
            {rad('gc_tr2_glow', '#ef4444', '#b91c1c', '#7f1d1d')}
            {solid('gc_tr2_body', '#292524', '#0c0a09', '#000000')}
          </defs>
        </>
      );

    case 'hr8799': // 가운데 가려진 밝은 별 + 네 궤도 위의 네 행성 (직접 촬영 사진 느낌)
      return (
        <>
          {skyDisk('gc_hr_sky', '#2e1065', '#1e1b4b', '#020617')}
          {[5, 8.5, 12, 16].map((r, i) => (
            <ellipse key={i} cx="22" cy="22" rx={r} ry={r * 0.82} fill="none" stroke="#c4b5fd" strokeWidth="0.55" opacity="0.6" strokeDasharray="1.2 1.2" />
          ))}
          <circle cx="22" cy="22" r="3.6" fill="url(#gc_hr_star)" />
          <circle cx="22" cy="22" r="1.5" fill="#ffffff" />
          <circle cx="26.5" cy="19.5" r="1.6" fill="#f472b6" />
          <circle cx="15" cy="25.5" r="1.9" fill="#fb923c" />
          <circle cx="31.5" cy="27.5" r="2.1" fill="#facc15" />
          <circle cx="10" cy="13.5" r="2.4" fill="#f87171" />
          <defs>{rad('gc_hr_star', '#ffffff', '#e9d5ff', '#a78bfa')}</defs>
        </>
      );

    case 'betapicb': // 비스듬히 누운 주황 먼지 원반 + 가운데 별 + 원반 위의 작은 행성
      return (
        <>
          <ellipse cx="22" cy="22" rx="21" ry="14" fill="url(#gc_bp_sky)" />
          <g transform="rotate(-14 22 22)">
            <ellipse cx="22" cy="22" rx="20.5" ry="3.6" fill="url(#gc_bp_disk)" />
            <ellipse cx="22" cy="22" rx="20.5" ry="3.6" fill="none" stroke="#fde68a" strokeWidth="0.5" opacity="0.6" />
            <ellipse cx="22" cy="22" rx="12" ry="1.6" fill="#fdba74" opacity="0.8" />
          </g>
          <circle cx="22" cy="22" r="4.2" fill="url(#gc_bp_star)" />
          <circle cx="22" cy="22" r="1.8" fill="#ffffff" />
          <circle cx="30" cy="16" r="2.3" fill="url(#gc_bp_planet)" />
          <circle cx="30" cy="16" r="3.4" fill="none" stroke="#fde68a" strokeWidth="0.5" opacity="0.7" />
          <defs>
            {solid('gc_bp_sky', '#1e1b4b', '#0f172a', '#020617')}
            <linearGradient id="gc_bp_disk" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c2d12" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#7c2d12" stopOpacity="0.2" />
            </linearGradient>
            {rad('gc_bp_star', '#ffffff', '#fde68a', '#f59e0b')}
            {solid('gc_bp_planet', '#fecaca', '#dc2626', '#7f1d1d')}
          </defs>
        </>
      );

    case 'psrplanets': // 분홍 빛줄기를 쏘는 펄서 + 둘레를 도는 세 작은 행성
      return (
        <>
          {skyDisk('gc_psrp_sky', '#4a044e', '#2e1065', '#020617', 19)}
          <polygon points="22,22 17,2 27,2" fill="url(#gc_psrp_beam)" opacity="0.85" />
          <polygon points="22,22 17,42 27,42" fill="url(#gc_psrp_beam2)" opacity="0.85" />
          <ellipse cx="22" cy="22" rx="8" ry="4.5" fill="none" stroke="#f0abfc" strokeWidth="0.6" opacity="0.7" />
          <ellipse cx="22" cy="22" rx="12.5" ry="7" fill="none" stroke="#f0abfc" strokeWidth="0.6" opacity="0.6" />
          <ellipse cx="22" cy="22" rx="17" ry="9.5" fill="none" stroke="#f0abfc" strokeWidth="0.6" opacity="0.5" />
          <circle cx="22" cy="22" r="3.6" fill="url(#gc_psrp_core)" />
          <circle cx="22" cy="22" r="1.5" fill="#ffffff" />
          <circle cx="29.5" cy="20.5" r="1.3" fill="#a5b4fc" />
          <circle cx="11" cy="25.5" r="2.1" fill="#fcd34d" />
          <circle cx="36" cy="27" r="2.2" fill="#5eead4" />
          <defs>
            <linearGradient id="gc_psrp_beam" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#c026d3" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="gc_psrp_beam2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#c026d3" stopOpacity="0" />
            </linearGradient>
            {rad('gc_psrp_core', '#ffffff', '#f9a8d4', '#db2777')}
          </defs>
        </>
      );

    // ================= 5구간: 은하와 은하단 =================
    case 'm63': // 금빛 중심 + 해바라기 씨처럼 조각조각 흩어진 나선팔
      return (
        <>
          {skyDisk('gc_m63_sky', '#172554', '#0b1437', '#020617')}
          <circle cx="22" cy="22" r="15" fill="url(#gc_m63_halo)" />
          {spiralClumps(1779, 3, 0.9, 15, ['#facc15', '#fde047', '#84cc16', '#f59e0b', '#fef08a'], 95, 0.9)}
          <circle cx="22" cy="22" r="6" fill="url(#gc_m63_core)" />
          <circle cx="22" cy="22" r="2.4" fill="#fffbeb" />
          <defs>
            {rad('gc_m63_halo', '#a16207', '#713f12', '#1e1b4b')}
            {rad('gc_m63_core', '#fffbeb', '#fbbf24', '#d97706')}
          </defs>
        </>
      );

    case 'm81': // 비스듬히 기운 나선 은하: 크고 노란 중심 + 푸른 두 팔
      return (
        <>
          {skyDisk('gc_m81_sky', '#1e3a8a', '#172554', '#020617')}
          {tinyStars(1774, 9, 17)}
          <g transform="rotate(-35 22 22)">
            <ellipse cx="22" cy="22" rx="17" ry="10" fill="url(#gc_m81_disk)" />
            <path d={armPath(0, 0.85, 15, 22, 22, 0.58)} stroke="#93c5fd" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d={armPath(Math.PI, 0.85, 15, 22, 22, 0.58)} stroke="#93c5fd" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d={armPath(0, 0.85, 15, 22, 22, 0.58)} stroke="#e0f2fe" strokeWidth="0.8" fill="none" opacity="0.8" />
            <path d={armPath(Math.PI, 0.85, 15, 22, 22, 0.58)} stroke="#e0f2fe" strokeWidth="0.8" fill="none" opacity="0.8" />
            <ellipse cx="22" cy="22" rx="7" ry="4.6" fill="url(#gc_m81_core)" />
          </g>
          <circle cx="22" cy="22" r="2" fill="#fffbeb" />
          <defs>
            {rad('gc_m81_disk', '#3b82f6', '#1d4ed8', '#1e3a8a')}
            {rad('gc_m81_core', '#fffbeb', '#fde047', '#f59e0b')}
          </defs>
        </>
      );

    case 'leotriplet': // 보랏빛 하늘의 세 은하 (두 나선 + 먼지 띠가 있는 옆모습 '햄버거')
      return (
        <>
          {skyDisk('gc_leo_sky', '#4c1d95', '#2e1065', '#020617')}
          {tinyStars(1780, 9, 17)}
          <g transform="rotate(-60 13 15)">
            <ellipse cx="13" cy="15" rx="7" ry="2.8" fill="url(#gc_leo_a)" />
            <circle cx="13" cy="15" r="1.3" fill="#fffbeb" />
          </g>
          <g transform="rotate(-75 15 30)">
            <ellipse cx="15" cy="30" rx="7.5" ry="3.4" fill="url(#gc_leo_b)" />
            <ellipse cx="15" cy="30" rx="5.5" ry="1.8" fill="none" stroke="#fde68a" strokeWidth="0.6" opacity="0.8" />
            <circle cx="15" cy="30" r="1.4" fill="#fffbeb" />
          </g>
          <g transform="rotate(-25 31 22)">
            <ellipse cx="31" cy="22" rx="9" ry="3.2" fill="url(#gc_leo_c)" />
            <rect x="22" y="21.4" width="18" height="1.3" rx="0.6" fill="#3b0764" />
          </g>
          <defs>
            {rad('gc_leo_a', '#fef9c3', '#fbbf24', '#b45309')}
            {rad('gc_leo_b', '#fef3c7', '#f9a8d4', '#a21caf')}
            {rad('gc_leo_c', '#fff7ed', '#fdba74', '#c2410c')}
          </defs>
        </>
      );

    case 'needle': // 대각선으로 길게 누운 바늘 같은 은하 + 가운데 검은 먼지 띠 + 볼록한 중심
      return (
        <>
          {skyDisk('gc_ndl_sky', '#134e4a', '#042f2e', '#020617')}
          {tinyStars(1785, 10, 17, '#ccfbf1')}
          <g transform="rotate(-38 22 22)">
            <ellipse cx="22" cy="22" rx="19" ry="3.6" fill="url(#gc_ndl_body)" />
            <ellipse cx="22" cy="21.2" rx="5" ry="3.6" fill="url(#gc_ndl_bulge)" />
            <rect x="4" y="21.9" width="36" height="1.2" rx="0.6" fill="#1c1917" opacity="0.9" />
            <ellipse cx="22" cy="21" rx="2" ry="1.3" fill="#fffbeb" />
          </g>
          <defs>
            <linearGradient id="gc_ndl_body" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#5eead4" stopOpacity="0.1" />
              <stop offset="30%" stopColor="#99f6e4" />
              <stop offset="50%" stopColor="#fef3c7" />
              <stop offset="70%" stopColor="#99f6e4" />
              <stop offset="100%" stopColor="#5eead4" stopOpacity="0.1" />
            </linearGradient>
            {rad('gc_ndl_bulge', '#fffbeb', '#fde68a', '#f59e0b')}
          </defs>
        </>
      );

    case 'hoag': // 노란 공 같은 중심 + 완벽한 푸른 고리 + 틈 사이로 비치는 작은 붉은 고리
      return (
        <>
          {skyDisk('gc_hog_sky', '#0f172a', '#020617', '#000000')}
          {tinyStars(1950, 10, 17, '#dbeafe')}
          <circle cx="22" cy="22" r="13" fill="none" stroke="url(#gc_hog_ring)" strokeWidth="5" />
          {(() => {
            const r = rng(1950);
            const out: React.ReactElement[] = [];
            for (let i = 0; i < 26; i++) {
              const a = (i / 26) * Math.PI * 2 + r() * 0.2;
              const d = 13 + (r() - 0.5) * 3.5;
              out.push(<circle key={i} cx={22 + Math.cos(a) * d} cy={22 + Math.sin(a) * d} r={0.5 + r() * 0.7} fill="#e0f2fe" opacity={0.85} />);
            }
            return out;
          })()}
          <circle cx="22" cy="22" r="5.8" fill="url(#gc_hog_core)" />
          <circle cx="22" cy="22" r="2.2" fill="#fffbeb" />
          <circle cx="29.5" cy="17" r="1.6" fill="none" stroke="#f87171" strokeWidth="0.8" />
          <circle cx="29.5" cy="17" r="0.5" fill="#fca5a5" />
          <defs>
            {lin('gc_hog_ring', '#7dd3fc', '#2563eb', '#60a5fa')}
            {rad('gc_hog_core', '#fffbeb', '#facc15', '#ca8a04')}
          </defs>
        </>
      );

    case 'ngc1300': // 곧은 주황 막대 + 막대 끝에서 휘어져 나오는 푸른 두 팔
      return (
        <>
          {skyDisk('gc_n13_sky', '#1e293b', '#0f172a', '#020617')}
          {tinyStars(1835, 8, 17)}
          <g transform="rotate(-20 22 22)">
            <path d="M 34 22 Q 38 10 26 7 Q 16 5.5 11 12" stroke="#60a5fa" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M 10 22 Q 6 34 18 37 Q 28 38.5 33 32" stroke="#60a5fa" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M 34 22 Q 38 10 26 7 Q 16 5.5 11 12" stroke="#dbeafe" strokeWidth="1" fill="none" strokeLinecap="round" />
            <path d="M 10 22 Q 6 34 18 37 Q 28 38.5 33 32" stroke="#dbeafe" strokeWidth="1" fill="none" strokeLinecap="round" />
            <rect x="9" y="19.5" width="26" height="5" rx="2.5" fill="url(#gc_n13_bar)" />
            <path d="M 11 21.3 H 33" stroke="#7c2d12" strokeWidth="0.6" opacity="0.6" />
          </g>
          <circle cx="22" cy="22" r="3.6" fill="url(#gc_n13_core)" />
          <circle cx="22" cy="22" r="1.4" fill="#ffffff" />
          <defs>
            {lin('gc_n13_bar', '#fed7aa', '#f59e0b', '#c2410c')}
            {rad('gc_n13_core', '#fffbeb', '#fde68a', '#f59e0b')}
          </defs>
        </>
      );

    case 'mice': // 서로 끌어당기는 두 은하 + 생쥐 꼬리처럼 길게 휜 꼬리
      return (
        <>
          {skyDisk('gc_mic_sky', '#3b0764', '#1e1b4b', '#020617')}
          {tinyStars(4676, 8, 17)}
          <path d="M 17 13 Q 9 22 13 31 Q 15 36 12 40" stroke="url(#gc_mic_tail)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M 27 29 Q 35 22 31 13 Q 29 8 32 4" stroke="url(#gc_mic_tail)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <ellipse cx="18.5" cy="14" rx="5" ry="3.4" fill="url(#gc_mic_body)" transform="rotate(-30 18.5 14)" />
          <ellipse cx="25.5" cy="29" rx="5" ry="3.4" fill="url(#gc_mic_body)" transform="rotate(-30 25.5 29)" />
          <circle cx="18.5" cy="14" r="1.5" fill="#fff1f2" />
          <circle cx="25.5" cy="29" r="1.5" fill="#fff1f2" />
          <path d="M 21 17 Q 22.5 21.5 23.5 26" stroke="#f9a8d4" strokeWidth="1" fill="none" opacity="0.8" />
          <defs>
            <linearGradient id="gc_mic_tail" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bfdbfe" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.4" />
            </linearGradient>
            {rad('gc_mic_body', '#fff1f2', '#f472b6', '#be185d')}
          </defs>
        </>
      );

    case 'tadpole': // 푸른 나선 머리 + 꼬리를 따라 늘어선 푸른 별 무리
      return (
        <>
          {skyDisk('gc_tad_sky', '#172554', '#0b1437', '#020617')}
          {tinyStars(2002, 8, 17)}
          <path d="M 18 18 Q 22 28 32 30 Q 38 31 40 37" stroke="url(#gc_tad_tail)" strokeWidth="4" fill="none" strokeLinecap="round" />
          {[[24, 26], [28, 29], [32.5, 30.5], [36, 33], [38.5, 36]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.3 - i * 0.12} fill="#e0f2fe" />
          ))}
          <circle cx="15" cy="15" r="9" fill="url(#gc_tad_head)" />
          <path d={armPath(0.4, 0.7, 7, 15, 15)} stroke="#bfdbfe" strokeWidth="1.3" fill="none" />
          <path d={armPath(0.4 + Math.PI, 0.7, 7, 15, 15)} stroke="#bfdbfe" strokeWidth="1.3" fill="none" />
          <circle cx="15" cy="15" r="2.4" fill="#fef9c3" />
          <defs>
            {rad('gc_tad_head', '#93c5fd', '#2563eb', '#1e40af')}
            <linearGradient id="gc_tad_tail" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </>
      );

    case 'sculptor': // 비스듬한 은빛 원반 + 얼룩진 갈색 먼지 + 분홍 별 탄생 구름
      return (
        <>
          {skyDisk('gc_scl_sky', '#334155', '#1e293b', '#020617')}
          {tinyStars(1783, 8, 17)}
          <g transform="rotate(-40 22 22)">
            <ellipse cx="22" cy="22" rx="18" ry="7" fill="url(#gc_scl_disk)" />
            <ellipse cx="22" cy="22" rx="18" ry="7" fill="none" stroke="#f1f5f9" strokeWidth="0.7" opacity="0.8" />
            {[[12, 20.5, 2.6, 1.2], [17, 24, 3, 1.3], [27, 19.5, 3, 1.2], [32, 23.5, 2.4, 1.1], [22, 25, 2, 0.9]].map(([x, y, rx, ry], i) => (
              <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#57534e" opacity="0.85" />
            ))}
            {[[14.5, 22], [29.5, 21.5], [20, 19.5]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1.1" fill="#f472b6" />
            ))}
            <ellipse cx="22" cy="22" rx="4" ry="2.4" fill="url(#gc_scl_core)" />
          </g>
          {glint(15, 11.5, 4, 1.4, 0.35)}
          <defs>
            {rad('gc_scl_disk', '#ffffff', '#cbd5e1', '#64748b')}
            {rad('gc_scl_core', '#fffbeb', '#fde68a', '#d97706')}
          </defs>
        </>
      );

    case 'fireworks': // 붉고 분홍빛 정면 나선 + 여기저기 터지는 초신성 반짝임
      return (
        <>
          {skyDisk('gc_fwk_sky', '#450a0a', '#1c0505', '#000000')}
          <circle cx="22" cy="22" r="15" fill="url(#gc_fwk_halo)" />
          <path d={armPath(0, 1, 15)} stroke="#fb7185" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <path d={armPath(Math.PI * 0.66, 1, 15)} stroke="#f43f5e" strokeWidth="2.3" fill="none" strokeLinecap="round" />
          <path d={armPath(Math.PI * 1.33, 1, 15)} stroke="#fda4af" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          <circle cx="22" cy="22" r="4.2" fill="url(#gc_fwk_core)" />
          {[[33, 13, 4], [11, 30, 3.6], [30, 33, 3], [12, 12, 2.8]].map(([x, y, R], i) => (
            <g key={i}>
              {spark(x, y, R, i % 2 ? '#fde047' : '#ffffff')}
              <circle cx={x} cy={y} r={R * 0.28} fill="#ffffff" />
            </g>
          ))}
          <defs>
            {rad('gc_fwk_halo', '#be123c', '#881337', '#450a0a')}
            {rad('gc_fwk_core', '#fffbeb', '#fde68a', '#f97316')}
          </defs>
        </>
      );

    case 'm74': // 제임스 웹이 찍은 거미줄 같은 주황 나선팔 + 청록 중심 (희미한 유령)
      return (
        <>
          {skyDisk('gc_m74_sky', '#1e1b4b', '#0b0a1f', '#000000')}
          {[0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((o, i) => (
            <path key={i} d={armPath(o, 0.9, 16)} stroke="#fb923c" strokeWidth="1.6" fill="none" opacity="0.95" />
          ))}
          {[Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75].map((o, i) => (
            <path key={i} d={armPath(o, 0.8, 13)} stroke="#f97316" strokeWidth="0.8" fill="none" opacity="0.7" />
          ))}
          {spiralClumps(74, 4, 0.9, 15, ['#fdba74', '#fde68a'], 24, 0.55)}
          <circle cx="22" cy="22" r="6" fill="url(#gc_m74_core)" />
          <circle cx="22" cy="22" r="2.1" fill="#ecfeff" />
          <defs>{rad('gc_m74_core', '#ecfeff', '#22d3ee', '#0e7490')}</defs>
        </>
      );

    case 'bullet': // 가운데 분홍 뜨거운 가스 둘 + 양옆 푸른 보이지 않는 질량(암흑물질)
      return (
        <>
          <ellipse cx="22" cy="22" rx="20" ry="16" fill="url(#gc_bul_sky)" />
          <ellipse cx="12" cy="22" rx="9" ry="9" fill="url(#gc_bul_blue)" />
          <ellipse cx="32" cy="22" rx="8" ry="8" fill="url(#gc_bul_blue)" />
          <ellipse cx="18.5" cy="22" rx="6.5" ry="5.5" fill="url(#gc_bul_pink)" />
          <path d="M 25 18 Q 31.5 22 25 26 Q 27.5 22 25 18 Z" fill="#fbcfe8" />
          <path d="M 24 17.5 Q 33 22 24 26.5" stroke="#f472b6" strokeWidth="1.4" fill="none" />
          {[[9, 18], [13, 25], [11, 21], [31, 19], [34, 24], [30, 25.5], [20, 21]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={0.8} fill="#fef3c7" />
          ))}
          <defs>
            {solid('gc_bul_sky', '#1e1b4b', '#0b0a1f', '#000000')}
            {rad('gc_bul_blue', '#93c5fd', '#3b82f6', '#1e3a8a')}
            {rad('gc_bul_pink', '#fdf2f8', '#ec4899', '#9d174d')}
          </defs>
        </>
      );

    case 'virgo': // 금빛 하늘에 모인 많은 은하 + 한가운데 거대한 M87
      return (
        <>
          {skyDisk('gc_vir_sky', '#422006', '#1c1003', '#000000')}
          {(() => {
            const r = rng(1781);
            const out: React.ReactElement[] = [];
            for (let i = 0; i < 16; i++) {
              const a = r() * Math.PI * 2;
              const d = 6 + r() * 10.5;
              const x = 22 + Math.cos(a) * d;
              const y = 22 + Math.sin(a) * d;
              const rx = 1 + r() * 1.7;
              out.push(
                <g key={i} transform={`rotate(${Math.floor(r() * 180)} ${x} ${y})`}>
                  <ellipse cx={x} cy={y} rx={rx} ry={rx * (0.5 + r() * 0.4)} fill={i % 4 === 0 ? '#93c5fd' : '#fde68a'} opacity="0.95" />
                </g>
              );
            }
            return out;
          })()}
          <circle cx="22" cy="22" r="7.5" fill="url(#gc_vir_m87)" />
          <circle cx="22" cy="22" r="2.6" fill="#ffffff" />
          <defs>{rad('gc_vir_m87', '#fffbeb', '#facc15', '#b45309')}</defs>
        </>
      );

    case 'abell2744': // 금빛 은하 무리 + 중력 렌즈로 휘어진 여러 개의 빛 호(파랑·빨강)
      return (
        <>
          {skyDisk('gc_a27_sky', '#1c1917', '#0c0a09', '#000000')}
          {[[17, 18, 3.5], [27, 17, 3], [22, 26, 3.8], [14, 28, 2.4], [30, 27, 2.6], [21, 13, 2]].map(([x, y, R], i) => (
            <circle key={i} cx={x} cy={y} r={R} fill="url(#gc_a27_gal)" />
          ))}
          {[[17, 18], [27, 17], [22, 26]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1" fill="#fffbeb" />
          ))}
          <path d="M 6 16 A 17 17 0 0 1 14 6.5" stroke="#60a5fa" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          <path d="M 33 7 A 17 17 0 0 1 38.5 17" stroke="#f87171" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M 37 30 A 17 17 0 0 1 28 38.5" stroke="#a5b4fc" strokeWidth="1.7" fill="none" strokeLinecap="round" />
          <path d="M 12 37 A 17 17 0 0 1 5.5 28" stroke="#f472b6" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <defs>{rad('gc_a27_gal', '#fffbeb', '#fbbf24', '#b45309')}</defs>
        </>
      );

    case 'laniakea': // 청록 하늘에 꽃잎처럼 한곳으로 모여드는 은하 흐름 + 가장자리의 우리 은하(빨간 점)
      return (
        <>
          {skyDisk('gc_lan_sky', '#115e59', '#042f2e', '#020617')}
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            const x1 = 22 + Math.cos(a) * 16;
            const y1 = 22 + Math.sin(a) * 16;
            const cx = 22 + Math.cos(a + 0.6) * 10;
            const cy = 22 + Math.sin(a + 0.6) * 10;
            return <path key={i} d={`M ${x1.toFixed(2)} ${y1.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} 22 22`} stroke="url(#gc_lan_flow)" strokeWidth={i % 2 ? 1.2 : 1.8} fill="none" strokeLinecap="round" />;
          })}
          {tinyStars(2014, 22, 15, '#ccfbf1')}
          <circle cx="22" cy="22" r="4" fill="url(#gc_lan_core)" />
          <circle cx="33" cy="30" r="2.6" fill="#fecaca" opacity="0.5" />
          <circle cx="33" cy="30" r="1.4" fill="#ef4444" />
          <defs>
            <linearGradient id="gc_lan_flow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#99f6e4" />
              <stop offset="100%" stopColor="#f0fdfa" />
            </linearGradient>
            {rad('gc_lan_core', '#ffffff', '#5eead4', '#0d9488')}
          </defs>
        </>
      );

    default:
      return null;
  }
}
