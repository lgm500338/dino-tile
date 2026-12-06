import React, { useState } from 'react';
import { LANGUAGES } from '../i18n/languages';

// 지금 화면 문구가 번역된 언어만 보여 준다 (나머지는 번역이 끝나면 여기에 나타난다)
const UI_LANGUAGES = LANGUAGES.filter(l => l.code === 'ko' || l.code === 'en') as unknown as { code: AppLanguage; name: string }[];
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  ChevronDown,
  Settings,
  Trophy,
  CalendarCheck,
  Globe,
} from 'lucide-react';
import { AppLanguage, GameTheme } from '../types/game';
import { TRANSLATIONS } from '../data/translations';

interface GameHUDProps {
  levelNumber: number;
  isReplay?: boolean; // 이미 깬 단계를 다시 하는 중 (보상 없음)
  coins: number;
  earnedFloatingCoins: number;
  remainingTiles: number;
  totalTiles: number;
  isMuted: boolean;
  isVoiceEnabled: boolean;
  showTileText: boolean;
  currentTheme: GameTheme;
  language: AppLanguage;
  canClaimAttendance?: boolean;
  onToggleMute: () => void;
  onToggleVoice: () => void;
  onToggleTileText: () => void;
  onToggleLanguage: () => void;
  onSelectLanguage: (lang: AppLanguage) => void;
  onOpenLevels: () => void;
  onOpenBriefing: () => void;
  onOpenSettings: () => void;
  onOpenDailyQuest?: () => void;
  onOpenAttendance?: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  levelNumber,
  isReplay = false,
  coins,
  earnedFloatingCoins,
  remainingTiles,
  totalTiles,
  isMuted,
  isVoiceEnabled,
  showTileText,
  language,
  canClaimAttendance,
  onToggleMute,
  onToggleVoice,
  onToggleTileText,
  onToggleLanguage,
  onSelectLanguage,
  onOpenLevels,
  onOpenBriefing,
  onOpenSettings,
  onOpenDailyQuest,
  onOpenAttendance,
}) => {
  const t = TRANSLATIONS[language];
  const [langOpen, setLangOpen] = useState(false);
  const progressPercent = Math.max(
    0,
    Math.min(100, Math.round(((totalTiles - remainingTiles) / Math.max(totalTiles, 1)) * 100))
  );

  return (
    <header className={`relative w-full max-w-[430px] px-2 pt-1.5 pb-0.5 flex flex-col gap-1 select-none shrink-0 pointer-events-none ${langOpen ? 'z-[60]' : 'z-20'}`}>
      {/* Row 1: Left (Back, Settings), Center (Level Title), Right (Coins, Shop, Icons) - Exact layout of image.png */}
      <div className="flex items-center justify-between gap-1 w-full pointer-events-auto">
        {/* Left: Back & Settings (Matching image.png) */}
        <div className="flex items-center gap-[3px] shrink-0">

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-8 h-8 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm"
            title={language === 'ko' ? '설정' : 'Settings'}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Center: Level Title (Matching image.png '레벨 63') */}
        <button
          type="button"
          onClick={onOpenLevels}
          className="flex items-center gap-1 px-2 py-1 min-w-0 shrink rounded-xl bg-slate-900/90 border border-amber-400/40 text-white hover:text-amber-300 transition-colors cursor-pointer shadow-sm"
          title={language === 'ko' ? '단계 고르기' : 'Choose stage'}
        >
          <span className="text-sm font-black whitespace-nowrap truncate text-amber-300 tracking-tight">
            <span className="hidden min-[400px]:inline">{t.levelText(levelNumber)}</span>
            <span className="min-[400px]:hidden">Lv.{levelNumber}</span>
          </span>
          {isReplay && (
            <span
              className="shrink-0 text-[9px] font-black px-1.5 py-0.5 rounded-full bg-slate-700 text-slate-200 border border-slate-500"
              title={language === 'ko' ? '이미 깬 단계라 코인·보상이 없어요' : 'Already cleared — no coins or rewards'}
            >
              {language === 'ko' ? '다시하기' : 'Replay'}
            </span>
          )}
          <ChevronDown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        </button>

        {/* Right: Golden Coin Counter, Shop, & Compact Utilities (Matching image.png) */}
        <div className="flex items-center gap-[3px] shrink-0">
          <div
            className="relative flex items-center gap-1 px-2 py-1 rounded-full bg-slate-900/90 border border-amber-400/50 text-amber-300 text-xs font-black shadow-sm"
            title={language === 'ko' ? '보유 코인' : 'Coins'}
          >
            <span className="text-xs leading-none hidden min-[380px]:inline">🪙</span>
            <span className="tabular-nums font-mono text-xs">{coins.toLocaleString()}</span>

            {/* Floating Coin Indicator */}
            {earnedFloatingCoins > 0 && (
              <span className="absolute -bottom-3 right-0 text-[10px] font-black text-amber-300 animate-bounce">
                +{earnedFloatingCoins}
              </span>
            )}
          </div>

          {/* Attendance Notification Ping */}
          {onOpenAttendance && canClaimAttendance && (
            <button
              type="button"
              onClick={onOpenAttendance}
              className="relative w-8 h-8 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 flex items-center justify-center transition-colors cursor-pointer shadow-sm"
              title={t.attendanceSubtitle}
            >
              <CalendarCheck className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-slate-900 animate-ping" />
            </button>
          )}

          {/* 언어 고르기 */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangOpen(o => !o)}
              className="h-8 px-2 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:bg-slate-800 text-slate-200 flex items-center gap-1 transition-colors cursor-pointer shadow-sm"
              title={language === 'ko' ? '언어' : 'Language'}
            >
              <Globe className="w-3.5 h-3.5 text-cyan-300" />
              <span className="text-[11px] font-black">{language.toUpperCase()}</span>
            </button>
            {langOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />
                <div className="absolute right-0 top-9 z-50 w-40 rounded-2xl bg-slate-900/95 border border-slate-700 shadow-2xl p-1.5 flex flex-col gap-0.5">
                  {UI_LANGUAGES.map(l => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => { onSelectLanguage(l.code); setLangOpen(false); }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-sm font-bold flex items-center justify-between cursor-pointer ${l.code === language ? 'bg-amber-400/20 text-amber-200' : 'text-slate-200 hover:bg-slate-800'}`}
                    >
                      <span>{l.name}</span>
                      {l.code === language && <span>✓</span>}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleMute}
            className="w-8 h-8 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:bg-slate-800 text-slate-300 flex items-center justify-center transition-colors cursor-pointer shadow-sm"
            title={t.soundToggle}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-rose-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-cyan-400" />
            )}
          </button>
        </div>
      </div>

      {/* Row 2: Sleek Hairline Progress Bar */}
      <div className="w-full h-1 bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/30 mt-0.5">
        <div
          className="h-full bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 transition-all duration-300 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </header>
  );
};
