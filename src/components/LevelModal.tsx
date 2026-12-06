import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { X, Lock, Play, Check, Eye } from 'lucide-react';
import { AppLanguage } from '../types/game';
import { bgOfLevel, eraOfLevel } from './DinoBackground';

// 단계 고르기: 지금까지 열린 단계는 언제든 다시 할 수 있고, 아직 안 열린 단계는 자물쇠 하나로만 보여 준다.
interface LevelModalProps {
  currentLevel: number;
  highestUnlockedLevel: number;
  language?: AppLanguage;
  onSelectLevel: (levelNum: number) => void;
  onOpenBriefing?: () => void;
  onClose: () => void;
}

const ERA_NAME: Record<string, { ko: string; en: string; color: string }> = {
  triassic: { ko: '트라이아스기', en: 'Triassic', color: 'text-orange-300' },
  jurassic: { ko: '쥐라기', en: 'Jurassic', color: 'text-emerald-300' },
  cretaceous: { ko: '백악기', en: 'Cretaceous', color: 'text-rose-300' },
};

const thumb = (lvl: number) => {
  const bg = bgOfLevel(lvl);
  return bg ? bg.replace('/bgs/', '/bgs/thumbs/') : null;
};

export const LevelModal: React.FC<LevelModalProps> = ({ currentLevel, highestUnlockedLevel, language = 'ko', onSelectLevel, onOpenBriefing, onClose }) => {
  const isKo = language === 'ko';
  const top = Math.max(1, highestUnlockedLevel);
  const groups: number[][] = [];
  for (let lvl = 1; lvl <= top; lvl++) {
    const g = Math.floor((lvl - 1) / 10);
    (groups[g] ||= []).push(lvl);
  }
  const currentRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { currentRef.current?.scrollIntoView({ block: 'center' }); }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md max-h-[85vh] rounded-3xl bg-slate-900 border border-slate-700/80 p-4 flex flex-col shadow-2xl relative text-white"
      >
        <div className="flex items-center justify-between mb-3 shrink-0">
          <div>
            <h3 className="text-lg font-black tracking-tight">{isKo ? '발굴 단계 고르기' : 'Choose a Dig Site'}</h3>
            <p className="text-[11px] text-slate-400">{isKo ? '깬 단계는 언제든 다시 할 수 있어요 (보상은 처음 깰 때만)' : 'Replay any cleared stage (rewards only the first time)'}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {onOpenBriefing && (
          <button type="button" onClick={onOpenBriefing}
            className="mb-3 shrink-0 w-full py-2 rounded-xl bg-amber-400/15 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-amber-400/25">
            <Eye className="w-4 h-4" />
            {isKo ? `${currentLevel}단계에 나오는 공룡 보기` : `See the dinosaurs of stage ${currentLevel}`}
          </button>
        )}

        <div className="overflow-y-auto pr-1 flex-1 flex flex-col gap-4">
          {groups.map((lvls, gi) => {
            const era = ERA_NAME[eraOfLevel(lvls[0])];
            return (
              <div key={gi}>
                <div className={`text-xs font-black mb-1.5 ${era.color}`}>
                  {isKo ? era.ko : era.en} <span className="text-slate-500 font-bold">· {lvls[0]}~{gi * 10 + 10}</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {lvls.map(lvl => {
                    const isCurrent = lvl === currentLevel;
                    const cleared = lvl < highestUnlockedLevel;
                    const img = thumb(lvl);
                    return (
                      <button
                        key={lvl}
                        ref={isCurrent ? currentRef : undefined}
                        type="button"
                        onClick={() => { onSelectLevel(lvl); onClose(); }}
                        className={`relative h-16 rounded-xl overflow-hidden border-2 cursor-pointer transition-transform active:scale-95 ${isCurrent ? 'border-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.6)]' : 'border-slate-700 hover:border-slate-500'}`}
                        style={{ background: img ? `center/cover url(${img})` : '#1e293b' }}
                      >
                        <div className="absolute inset-0 bg-black/35" />
                        <span className="relative text-base font-black drop-shadow">{lvl}</span>
                        {cleared && !isCurrent && <Check className="absolute top-1 right-1 w-3.5 h-3.5 text-emerald-300 drop-shadow" />}
                        {isCurrent && <Play className="absolute bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 fill-amber-300 text-amber-300" />}
                      </button>
                    );
                  })}
                  {/* 다음 단계들: 깨면 하나씩 열린다 */}
                  {gi === groups.length - 1 && (
                    <div className="h-16 rounded-xl border-2 border-dashed border-slate-700 bg-slate-950/60 flex flex-col items-center justify-center text-slate-500">
                      <Lock className="w-4 h-4" />
                      <span className="text-[9px] font-bold mt-0.5">{isKo ? '깨면 열려요' : 'Locked'}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};
