import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { DinoEntry } from '../data/dino';

// ---------------------------------------------------------------------------
// 공룡알 타일 (가로로 긴 알). 덮인 알은 어둡게, 맨 위 알은 밝고 테두리가 또렷하게.
// cracking=true 가 되면 금이 가고 위·아래 껍데기가 갈라져 날아가며 사라진다.
// ---------------------------------------------------------------------------

export const EGG_W = 84;
export const EGG_H = 64;

// 한쪽이 조금 더 통통한 알 모양
const EGG_RADIUS = '54% 46% 46% 54% / 52% 50% 50% 48%';

// 시대별 알 껍데기 색 (은은하게만)
const SHELL: Record<DinoEntry['era'], { base: string; rim: string; speck: string }> = {
  triassic: { base: '#f6e7d2', rim: '#d9a77a', speck: 'rgba(150,80,50,0.22)' },
  jurassic: { base: '#eef0dc', rim: '#9fbf96', speck: 'rgba(60,110,80,0.22)' },
  cretaceous: { base: '#f3e4e4', rim: '#c99aa8', speck: 'rgba(120,50,80,0.22)' },
};

const speckles = (c: string) =>
  [
    `radial-gradient(circle at 18% 30%, ${c} 0 2px, transparent 3px)`,
    `radial-gradient(circle at 74% 22%, ${c} 0 1.5px, transparent 2.5px)`,
    `radial-gradient(circle at 82% 70%, ${c} 0 2px, transparent 3px)`,
    `radial-gradient(circle at 30% 78%, ${c} 0 1.5px, transparent 2.5px)`,
    `radial-gradient(circle at 55% 88%, ${c} 0 1px, transparent 2px)`,
  ].join(',');

export const Shell: React.FC<{ dino: Pick<DinoEntry, 'id' | 'era' | 'nameKo'>; covered: boolean; thin?: boolean; noArt?: boolean; layoutId?: string }> = ({ dino, covered, thin, noArt, layoutId }) => {
  const s = SHELL[dino.era];
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          borderRadius: EGG_RADIUS,
          background: `${speckles(s.speck)}, radial-gradient(ellipse at 38% 30%, #fffdf8 0%, ${s.base} 55%, ${s.rim} 100%)`,
          border: `${thin ? 1 : 2}px solid ${covered ? 'rgba(60,45,35,0.9)' : 'rgba(90,60,40,0.55)'}`,
          boxShadow: 'inset 0 -5px 8px rgba(120,80,50,0.25), inset 0 3px 4px rgba(255,255,255,0.9)',
        }}
      />
      {/* 알 껍데기에 그려진 그림처럼: 알 모양 안으로 잘라 넣고 위에 광택을 한 겹 덮는다 */}
      {!noArt && (
        <div className="absolute overflow-hidden" style={{ inset: '7% 6% 8% 6%', borderRadius: EGG_RADIUS }}>
          <motion.img
            layoutId={layoutId}
            src={`/dinos/${dino.id}.png`}
            alt={dino.nameKo}
            draggable={false}
            className="absolute inset-0 w-full h-full pointer-events-none select-none"
            style={{ objectFit: 'contain', transform: 'scale(1.08)', filter: 'saturate(1.08) contrast(1.04)' }}
          />
        </div>
      )}
      {/* 가는 금 장식 */}
      <svg viewBox="0 0 84 64" className="absolute inset-0 pointer-events-none" style={{ opacity: 0.45 }}>
        <path d="M60 6 L57 11 L61 14 L58 19" fill="none" stroke="#6b4a33" strokeWidth={0.7} strokeLinecap="round" />
        <path d="M14 46 L18 49 L16 53" fill="none" stroke="#6b4a33" strokeWidth={0.6} strokeLinecap="round" />
      </svg>
      {/* 안쪽 테두리 그림자 (그림이 껍데기 안쪽에 있는 느낌) */}
      <div className="absolute inset-0 pointer-events-none" style={{ borderRadius: EGG_RADIUS, boxShadow: 'inset 0 0 0 3px rgba(255,250,240,0.55), inset 0 -6px 10px rgba(120,80,50,0.28), inset 0 4px 6px rgba(255,255,255,0.6)' }} />
      {/* 윗면 광택 */}
      <div
        className="absolute pointer-events-none"
        style={{ left: '16%', top: '7%', width: '40%', height: '18%', borderRadius: '50%', background: 'linear-gradient(180deg, rgba(255,255,255,0.75), rgba(255,255,255,0))' }}
      />
      {covered && <div className="absolute inset-0 pointer-events-none" style={{ borderRadius: EGG_RADIUS, background: 'rgba(20,14,10,0.52)' }} />}
    </>
  );
};

// 지그재그 금 (알 가운데를 가로지름)
const CRACK = 'M0,34 L12,28 L20,36 L30,27 L40,37 L50,29 L60,38 L70,30 L84,35';
const clipTop = `polygon(0% 0%, 100% 0%, 100% 54%, 83% 47%, 71% 59%, 60% 45%, 48% 58%, 36% 42%, 24% 56%, 14% 44%, 0% 53%)`;
const clipBottom = `polygon(0% 53%, 14% 44%, 24% 56%, 36% 42%, 48% 58%, 60% 45%, 71% 59%, 83% 47%, 100% 54%, 100% 100%, 0% 100%)`;

interface Props {
  dino: Pick<DinoEntry, 'id' | 'era' | 'nameKo'>;
  width?: number;
  height?: number;
  /** 1 = 기본 속도, 0.4 = 빠르게 (보관함에서 3개 맞출 때) */
  speed?: number;
  /** 알 껍데기만 (공룡은 보관함으로 날아간 뒤 깨지는 장면) */
  noArt?: boolean;
  /** 보관함으로 날아가는 공룡 그림의 공유 id */
  layoutId?: string;
  /** 버튼 없이 그림만 (게임판·보관함 타일 안에 넣을 때) */
  bare?: boolean;
  covered?: boolean;
  cracking?: boolean;
  onClick?: () => void;
  onCracked?: () => void;
}

export const DinoEggTile: React.FC<Props> = ({ dino, width = EGG_W, height = EGG_H, speed = 1, bare = false, noArt = false, layoutId, covered = false, cracking = false, onClick, onCracked }) => {
  const k = speed;
  const sc = width / EGG_W;
  const [shake, setShake] = useState(false);
  const tap = () => {
    if (covered) { setShake(true); setTimeout(() => setShake(false), 350); return; }
    onClick?.();
  };
  const box = { width, height };

  const inner = (
      <AnimatePresence>
        {!cracking ? (
          <motion.div key="whole" className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.01, delay: 0.18 * k } }}>
            <Shell dino={dino} covered={covered} thin={sc < 0.7} noArt={noArt} layoutId={layoutId} />
          </motion.div>
        ) : (
          <motion.div key="crack" className="absolute inset-0 pointer-events-none" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* 1) 금이 그어진다 */}
            <motion.svg viewBox="0 0 84 64" className="absolute inset-0 z-20" style={{ overflow: 'visible' }} animate={{ opacity: [1, 1, 0] }} transition={{ duration: 0.75 * k, times: [0, 0.4, 0.55] }}>
              <motion.path d={CRACK} fill="none" stroke="#3b2416" strokeWidth={2.2} strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.2 * k }} />
            </motion.svg>
            {/* 2) 위·아래 껍데기가 갈라져 날아간다 */}
            <motion.div className="absolute inset-0" style={{ clipPath: clipTop }}
              animate={{ y: [0, 0, -26 * sc], rotate: [0, 0, -14], opacity: [1, 1, 0] }} transition={{ duration: 0.75 * k, times: [0, 0.38, 1], ease: 'easeOut' }}>
              <Shell dino={dino} covered={false} noArt={noArt} />
            </motion.div>
            <motion.div className="absolute inset-0" style={{ clipPath: clipBottom }}
              animate={{ y: [0, 0, 22 * sc], rotate: [0, 0, 10], opacity: [1, 1, 0] }} transition={{ duration: 0.75 * k, times: [0, 0.38, 1], ease: 'easeOut' }}>
              <Shell dino={dino} covered={false} noArt={noArt} />
            </motion.div>
            {/* 3) 껍데기 조각 */}
            {[...Array(7)].map((_, i) => {
              const a = (i / 7) * Math.PI * 2;
              return (
                <motion.span key={i} className="absolute" style={{ left: '48%', top: '46%', width: 7 * sc, height: 5 * sc, background: SHELL[dino.era].base, border: `1px solid ${SHELL[dino.era].rim}`, borderRadius: '40% 60% 30% 70%' }}
                  initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
                  animate={{ x: Math.cos(a) * 46 * sc, y: (Math.sin(a) * 34 + 10) * sc, opacity: [0, 1, 0], rotate: 180 + i * 40 }}
                  transition={{ duration: 0.55 * k, delay: 0.28 * k, ease: 'easeOut' }} />
              );
            })}
            {/* 4) 은은한 빛 */}
            <motion.div className="absolute" style={{ left: '20%', top: '15%', width: '60%', height: '70%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,230,170,0.9), rgba(255,200,120,0) 70%)' }}
              initial={{ scale: 0.2, opacity: 0 }} animate={{ scale: [0.2, 1.6], opacity: [0, 0.9, 0] }} transition={{ duration: 0.5 * k, delay: 0.25 * k }}
              onAnimationComplete={onCracked} />
          </motion.div>
        )}
      </AnimatePresence>
  );
  if (bare) return <div className="relative pointer-events-none" style={box}>{inner}</div>;
  return (
    <motion.button
      type="button"
      onClick={tap}
      className="relative outline-none"
      style={{ ...box, touchAction: 'manipulation', filter: covered ? 'none' : 'drop-shadow(0 4px 0 rgba(70,45,30,0.55)) drop-shadow(0 8px 10px rgba(0,0,0,0.35))' }}
      whileTap={covered || cracking ? {} : { scaleX: 1.1, scaleY: 0.9 }}
      animate={shake ? { x: [0, -6, 6, -4, 4, 0], transition: { duration: 0.3 } } : { x: 0 }}
    >
      {inner}
    </motion.button>
  );
};
