import React from 'react';
import {
  CalendarCheck,
  Compass,
  Coins,
  GraduationCap,
  Moon,
  RotateCcw,
  Sparkles,
  Store,
  Sun,
  TicketCheck,
  X,
} from 'lucide-react';
import {
  MAX_ACTIVE_BOOKINGS,
  ROLL_NUMBER,
  STARTING_CREDITS,
} from '../engine/skillswapEngine';
import type { Member, ModuleId } from '../types/skillswap';

interface SidebarRailProps {
  activeModule: ModuleId;
  onSelectModule: (mod: ModuleId) => void;
  members: Member[];
  activeMember: Member | undefined;
  balance: number;
  activeBookingsCount: number;
  offersCount: number;
  ledgerCount: number;
  learnerSessionsCount: number;
  mentorBookingsCount: number;
  isDark: boolean;
  onToggleTheme: () => void;
  reducedMotion: boolean;
  onToggleMotion: () => void;
  onSwitchMember: (memberId: string) => void;
  onResetDemo: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const COMPASS_IMG = '/src/assets/images/grand_line_compass_emblem_1797243786480.jpg';

export const SidebarRail: React.FC<SidebarRailProps> = ({
  activeModule,
  onSelectModule,
  members,
  activeMember,
  balance,
  activeBookingsCount,
  offersCount,
  ledgerCount,
  learnerSessionsCount,
  mentorBookingsCount,
  isDark,
  onToggleTheme,
  reducedMotion,
  onToggleMotion,
  onSwitchMember,
  onResetDemo,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems: Array<{
    id: ModuleId;
    num: string;
    label: string;
    count: number | string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'marketplace',
      num: '01',
      label: 'Skill Marketplace',
      count: offersCount,
      icon: <Store className="h-4 w-4 shrink-0" />,
    },
    {
      id: 'booking',
      num: '02',
      label: 'Session Booking',
      count: `${activeBookingsCount}/${MAX_ACTIVE_BOOKINGS}`,
      icon: <TicketCheck className="h-4 w-4 shrink-0" />,
    },
    {
      id: 'wallet',
      num: '03',
      label: 'Credit Wallet',
      count: ledgerCount,
      icon: <Coins className="h-4 w-4 shrink-0" />,
    },
    {
      id: 'sessions',
      num: '04',
      label: 'My Sessions',
      count: learnerSessionsCount,
      icon: <CalendarCheck className="h-4 w-4 shrink-0" />,
    },
    {
      id: 'mentor',
      num: '05',
      label: 'Mentor Desk',
      count: mentorBookingsCount,
      icon: <GraduationCap className="h-4 w-4 shrink-0" />,
    },
  ];

  const creditFillPct = Math.min(100, Math.max(8, Math.round((balance / 15) * 100)));

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white/88 dark:bg-[#090E1B]/86 backdrop-blur-md border-r border-slate-200 dark:border-white/10 p-4 text-slate-900 dark:text-slate-100">
      <div className="space-y-4">
        {/* Brand Block */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-amber-500/40 bg-slate-900">
              <img
                src={COMPASS_IMG}
                alt="SkillSwap Log Pose Compass"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <Compass className="pointer-events-none absolute inset-0 m-auto h-5 w-5 text-amber-400 opacity-30" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-base font-bold tracking-wide text-slate-900 dark:text-white truncate">
                SkillSwap
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Grand Line Exchange
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Roll Number High-Contrast Box */}
        <div className="flex items-center justify-between rounded-lg border border-emerald-500/35 bg-emerald-500/10 px-3 py-2">
          <span className="text-[11px] font-semibold tracking-wider text-emerald-700 dark:text-emerald-300">
            ROLL NO
          </span>
          <span className="font-mono-tabular text-xs font-bold tracking-wider text-emerald-800 dark:text-emerald-200">
            {ROLL_NUMBER}
          </span>
        </div>

        {/* Live Credit Core */}
        <div className="rounded-xl border border-slate-200 dark:border-emerald-500/25 bg-slate-50 dark:bg-[#0D1527] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-wide">
            <span className="text-slate-500 dark:text-slate-400">Live Credit Core</span>
            <span className="text-emerald-600 dark:text-emerald-400">Reconciled</span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono-tabular text-2xl font-bold text-slate-900 dark:text-white">
                {balance}
              </span>
              <span className="font-mono-tabular text-xs font-semibold text-amber-600 dark:text-amber-400">
                CR
              </span>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-rose-600 dark:text-rose-400">
              {activeBookingsCount}/{MAX_ACTIVE_BOOKINGS} ACTIVE
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 transition-all duration-300"
              style={{ width: `${creditFillPct}%` }}
            />
          </div>
          <div className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
            {STARTING_CREDITS} + sum({ledgerCount} entries) = {balance} CR
          </div>
        </div>

        {/* Demo Member Switcher */}
        <div className="space-y-1.5">
          <label
            htmlFor="sidebar-member-select"
            className="block text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400"
          >
            Demo Crew Switcher
          </label>
          <select
            id="sidebar-member-select"
            value={activeMember?.id ?? 'luffy'}
            onChange={(e) => onSwitchMember(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0D1527] px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.avatarBadge} {m.name}
              </option>
            ))}
          </select>
          {activeMember && (
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {activeMember.epithet} · {activeMember.roleTitle}
            </p>
          )}
        </div>

        {/* 5 Command Modules */}
        <nav className="space-y-1" aria-label="SkillSwap Modules">
          <div className="px-1 pb-1 text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">
            Command Modules
          </div>
          {navItems.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectModule(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono-tabular text-[11px] opacity-65">
                    {item.num}
                  </span>
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                <span
                  className={`font-mono-tabular text-xs px-1.5 py-0.5 rounded ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Controls */}
      <div className="pt-4 mt-4 border-t border-slate-200 dark:border-white/10 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-slate-600" />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleMotion}
            aria-pressed={!reducedMotion}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <Sparkles className={`h-3.5 w-3.5 ${reducedMotion ? 'text-slate-400' : 'text-rose-400'}`} />
            <span>{reducedMotion ? 'FX Off' : 'FX On'}</span>
          </button>
        </div>
        <button
          type="button"
          onClick={onResetDemo}
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-colors whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Demo Data</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Rail */}
      <aside className="hidden lg:block w-[272px] shrink-0 sticky top-0 h-screen z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 w-72 max-w-[85vw] h-full">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
