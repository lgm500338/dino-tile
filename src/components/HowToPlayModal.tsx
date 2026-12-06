import React from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { AppLanguage } from '../types/game';

interface HowToPlayModalProps {
  language?: AppLanguage;
  onClose: () => void;
}

// 공룡카드 게임 방법
const STEPS: { icon: string; ko: [string, string]; en: [string, string] }[] = [
  {
    icon: '🥚',
    ko: ['같은 공룡 3마리를 모으세요', '알을 누르면 알이 깨지고, 공룡이 위쪽 보관함(7칸)으로 날아가요. 같은 공룡이 3마리 모이면 사라져요.'],
    en: ['Gather 3 of the same dinosaur', 'Tap an egg to crack it. The dinosaur flies up into the 7-slot tray, and 3 of the same dinosaur disappear together.'],
  },
  {
    icon: '🌑',
    ko: ['어두운 알은 아직 덮여 있어요', '다른 알 아래에 깔린 알은 어둡게 보이고 누를 수 없어요. 위에 있는 알부터 치우면 밝아져요.'],
    en: ['Dark eggs are still buried', 'Eggs under other eggs look dark and cannot be tapped. Clear the eggs on top first.'],
  },
  {
    icon: '⚠️',
    ko: ['보관함 7칸이 다 차면 실패', '3마리를 맞추지 못한 채 7칸이 다 차면 그 단계는 실패예요. 막힐 땐 아래의 되돌리기, 타일 제거, 섞기를 써 보세요.'],
    en: ['A full tray ends the stage', 'If all 7 slots fill up without a match, the stage is lost. Use Undo, Remove or Shuffle at the bottom when stuck.'],
  },
  {
    icon: '🌋',
    ko: ['시대를 따라 여행해요', '10단계마다 트라이아스기(붉은 사막), 쥐라기(밀림), 백악기(화산)로 바뀌고, 배경과 나오는 공룡도 달라져요.'],
    en: ['Travel through the ages', 'Every 10 stages the era changes: Triassic deserts, Jurassic jungles, Cretaceous volcanoes, with new backgrounds and dinosaurs.'],
  },
  {
    icon: '🗺️',
    ko: ['단계 고르기와 공룡 알아보기', '화면 위의 단계 이름을 누르면 깬 단계를 언제든 다시 할 수 있어요. 거기서 그 단계에 나오는 공룡의 이름과 특징도 볼 수 있어요.'],
    en: ['Pick a stage, meet the dinosaurs', 'Tap the stage name at the top to replay any cleared stage, and to see the names and facts of that stage\'s dinosaurs.'],
  },
];

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ language = 'ko', onClose }) => {
  const isEn = language === 'en';
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md max-h-[88vh] rounded-3xl bg-slate-900 border border-slate-700/80 p-5 flex flex-col shadow-2xl relative"
      >
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div>
            <h3 className="text-lg font-black text-white tracking-tight">{isEn ? 'How to Play' : '게임 방법'}</h3>
            <p className="text-xs text-slate-400">{isEn ? 'Dino Cards · crack the eggs, gather the dinosaurs' : '공룡카드 · 알을 깨고 공룡을 모아요'}</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto pr-1 flex flex-col gap-2.5">
          {STEPS.map((s, i) => {
            const [title, body] = isEn ? s.en : s.ko;
            return (
              <div key={i} className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-400/15 flex items-center justify-center shrink-0 text-lg">{s.icon}</div>
                <div>
                  <div className="text-sm font-bold text-white mb-0.5">{i + 1}. {title}</div>
                  <div className="text-xs text-slate-400 leading-relaxed">{body}</div>
                </div>
              </div>
            );
          })}
        </div>

        <button type="button" onClick={onClose} className="w-full mt-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-sm transition-colors cursor-pointer">
          {isEn ? 'Got it!' : '알겠어요!'}
        </button>
      </motion.div>
    </div>
  );
};
