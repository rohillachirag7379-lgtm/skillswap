import React from 'react';
import { Menu, Moon, RotateCcw, Sparkles, Sun } from 'lucide-react';
import { MAX_ACTIVE_BOOKINGS, ROLL_NUMBER } from '../engine/skillswapEngine';
import type { Member, ModuleId } from '../types/skillswap';

interface TopBarProps {
  activeModule: ModuleId;
  members: Member[];
  activeMember: Member | undefined;
  balance: number;
  activeBookingsCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  reducedMotion: boolean;
  onToggleMotion: () => void;
  onSwitchMember: (memberId: string) => void;
  onResetDemo: () => void;
  onOpenMobileMenu: () => void;
}

const MODULE_LABELS: Record<ModuleId, string> = {
  marketplace: 'Skill Marketplace',
  booking: 'Session Booking',
  wallet: 'Credit Wallet',
  sessions: 'My Sessions',
  mentor: 'Mentor Desk',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeModule,
  members,
  activeMember,
  balance,
  activeBookingsCount,
  isDark,
  onToggleTheme,
  reducedMotion,
  onToggleMotion,
  onSwitchMember,
  onResetDemo,
  onOpenMobileMenu,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#070B14]/88 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Mobile Menu + Active Module Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <span className="hidden sm:inline font-display text-sm font-bold text-slate-900 dark:text-white whitespace-nowrap shrink-0">
              SkillSwap
            </span>
            <span className="hidden sm:inline text-slate-400 dark:text-slate-600" aria-hidden="true">
              /
            </span>
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
              {MODULE_LABELS[activeModule]}
            </span>
          </div>
        </div>

        {/* Right: Compact Live Telemetry + Switcher + Toggles + Roll No 2601010012 Badge */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Live Credit & Active Readout */}
          <div className="hidden md:flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-[#0D1424] px-2.5 py-1.5 text-xs font-mono-tabular whitespace-nowrap shrink-0">
            <span className="font-bold text-amber-600 dark:text-amber-400">
              {balance} CR
            </span>
            <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {activeBookingsCount}/{MAX_ACTIVE_BOOKINGS} ACTIVE
            </span>
          </div>

          {/* Compact Member Switcher */}
          <select
            aria-label="Switch active crew member"
            value={activeMember?.id ?? 'luffy'}
            onChange={(e) => onSwitchMember(e.target.value)}
            className="hidden sm:block max-w-[165px] rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1424] px-2.5 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.avatarBadge} {m.name}
              </option>
            ))}
          </select>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to light sea chart' : 'Switch to obsidian dark'}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1424] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
          >
            {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {/* Motion FX Toggle */}
          <button
            type="button"
            onClick={onToggleMotion}
            aria-pressed={!reducedMotion}
            title="Toggle Onigashima storm & Haki cursor effects"
            aria-label="Toggle storm and cursor motion effects"
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1424] px-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <Sparkles className={`h-3.5 w-3.5 ${reducedMotion ? 'text-slate-400' : 'text-rose-400'}`} />
            <span className="hidden xl:inline">{reducedMotion ? 'Static' : 'Kaido FX'}</span>
          </button>

          {/* Reset Demo Data */}
          <button
            type="button"
            onClick={onResetDemo}
            title="Reset Demo Data"
            aria-label="Reset Demo Data"
            className="hidden sm:inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Reset</span>
          </button>

          {/* High-Contrast Roll Number Top-Corner Badge (Always visible, never overlaps) */}
          <div
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-amber-500/50 bg-slate-900 dark:bg-amber-500/15 px-2.5 text-xs font-mono-tabular font-bold tracking-wider text-amber-300 dark:text-amber-200 shadow-xs whitespace-nowrap"
            aria-label={`Roll Number ${ROLL_NUMBER}`}
          >
            <span className="text-[10px] font-semibold uppercase tracking-widest text-amber-400/90">
              Roll
            </span>
            <span>{ROLL_NUMBER}</span>
          </div>
        </div>
      </div>
    </header>
  );
};
