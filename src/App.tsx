import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { BookingModule } from './components/BookingModule';
import { HakiCursorFX } from './components/HakiCursorFX';
import { HeroSpotlight } from './components/HeroSpotlight';
import { MarketplaceModule } from './components/MarketplaceModule';
import { MentorDeskModule } from './components/MentorDeskModule';
import { OnigashimaBackdrop } from './components/OnigashimaBackdrop';
import { SessionsModule } from './components/SessionsModule';
import { SidebarRail } from './components/SidebarRail';
import { TopBar } from './components/TopBar';
import { WalletModule } from './components/WalletModule';
import {
  bookSession,
  cancelBooking,
  completeSession,
  createOffer,
  filterAndSortOffers,
  getActiveBookings,
  getLearnerBookings,
  getMember,
  getMemberBalance,
  getMemberLedger,
  getMentorBookings,
  loadState,
  rateSession,
  resetState,
  saveState,
  switchMember,
} from './engine/skillswapEngine';
import type {
  CreateOfferInput,
  ModuleId,
  SkillSwapState,
  ToastNotice,
} from './types/skillswap';

export default function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadState(Date.now()));
  const [activeModule, setActiveModule] = useState<ModuleId>('marketplace');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [notice, setNotice] = useState<ToastNotice | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clashPulse, setClashPulse] = useState(0);

  // Selected offer/slot passed into Session Booking module when inspecting
  const [inspectTarget, setInspectTarget] = useState<{
    offerId?: string;
    slotId?: string;
  }>({});

  // Dual theme (default dark Obsidian-Navy)
  const [isDark, setIsDark] = useState<boolean>(true);

  // Motion toggle & prefers-reduced-motion support
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const showNotice = (kind: 'success' | 'error', text: string) => {
    setNotice({ id: Date.now(), kind, text });
    setClashPulse((p) => p + 1);
  };

  const handleSwitchMember = (memberId: string) => {
    const res = switchMember(state, memberId);
    if (res.ok) {
      setState(res.state);
      showNotice('success', res.message);
    } else {
      showNotice('error', res.error);
    }
  };

  const handleResetDemo = () => {
    const freshNow = Date.now();
    setNowMs(freshNow);
    setState(resetState(freshNow));
    showNotice(
      'success',
      'Demo voyage reset! All 4 Straw Hat crewmates, 13 offers, and ledger balances restored cleanly.'
    );
  };

  const handleBookSlot = (offerId: string, slotId: string) => {
    const currentNow = Date.now();
    setNowMs(currentNow);
    const res = bookSession(
      state,
      { learnerId: state.activeMemberId, offerId, slotId },
      currentNow
    );
    if (res.ok) {
      setState(res.state);
      showNotice('success', res.message);
    } else {
      showNotice('error', res.error);
    }
  };

  const handleCancelBooking = (bookingId: string) => {
    const currentNow = Date.now();
    setNowMs(currentNow);
    const res = cancelBooking(
      state,
      { learnerId: state.activeMemberId, bookingId },
      currentNow
    );
    if (res.ok) {
      setState(res.state);
      showNotice('success', res.message);
    } else {
      showNotice('error', res.error);
    }
  };

  const handleRateSession = (bookingId: string, score: number) => {
    const currentNow = Date.now();
    setNowMs(currentNow);
    const res = rateSession(
      state,
      { learnerId: state.activeMemberId, bookingId, score },
      currentNow
    );
    if (res.ok) {
      setState(res.state);
      showNotice('success', res.message);
    } else {
      showNotice('error', res.error);
    }
  };

  const handleCreateOffer = (input: CreateOfferInput): boolean => {
    const currentNow = Date.now();
    setNowMs(currentNow);
    const res = createOffer(state, state.activeMemberId, input, currentNow);
    if (res.ok) {
      setState(res.state);
      showNotice('success', res.message);
      return true;
    }
    showNotice('error', res.error);
    return false;
  };

  const handleCompleteSession = (bookingId: string) => {
    const currentNow = Date.now();
    setNowMs(currentNow);
    const res = completeSession(
      state,
      { mentorId: state.activeMemberId, bookingId },
      currentNow
    );
    if (res.ok) {
      setState(res.state);
      showNotice('success', res.message);
    } else {
      showNotice('error', res.error);
    }
  };

  const handleInspectOfferInBooking = (offerId: string, slotId?: string) => {
    setInspectTarget({ offerId, slotId });
    setActiveModule('booking');
  };

  const activeMember = getMember(state, state.activeMemberId);
  const balance = getMemberBalance(state, state.activeMemberId);
  const activeBookings = getActiveBookings(state, state.activeMemberId);
  const memberLedger = getMemberLedger(state, state.activeMemberId);
  const learnerSessions = getLearnerBookings(state, state.activeMemberId);
  const mentorBookings = getMentorBookings(state, state.activeMemberId);

  const topRatedOffers = useMemo(
    () =>
      filterAndSortOffers(state, {
        search: '',
        category: 'All',
        level: 'All',
        sortBy: 'rating-desc',
      }),
    [state]
  );

  return (
    <div className="relative min-h-screen flex text-slate-900 dark:text-slate-100">
      {/* Live Dynamic Onigashima / Kaido Clash Canvas Backdrop & Haki Cursor FX */}
      <OnigashimaBackdrop
        reducedMotion={reducedMotion}
        isDark={isDark}
        activeMemberId={state.activeMemberId}
        clashPulse={clashPulse}
      />
      <HakiCursorFX disabled={reducedMotion} />

      {/* Left Command Sidebar Rail */}
      <SidebarRail
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        members={state.members}
        activeMember={activeMember}
        balance={balance}
        activeBookingsCount={activeBookings.length}
        offersCount={state.offers.length}
        ledgerCount={memberLedger.length}
        learnerSessionsCount={learnerSessions.length}
        mentorBookingsCount={mentorBookings.length}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        reducedMotion={reducedMotion}
        onToggleMotion={() => setReducedMotion((r) => !r)}
        onSwitchMember={handleSwitchMember}
        onResetDemo={handleResetDemo}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Right Workspace Column */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col">
        <TopBar
          activeModule={activeModule}
          members={state.members}
          activeMember={activeMember}
          balance={balance}
          activeBookingsCount={activeBookings.length}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          reducedMotion={reducedMotion}
          onToggleMotion={() => setReducedMotion((r) => !r)}
          onSwitchMember={handleSwitchMember}
          onResetDemo={handleResetDemo}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 space-y-6">
          {/* Action Feedback / Rule Alert Banner */}
          {notice && (
            <div
              role="status"
              aria-live="polite"
              className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
                notice.kind === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-900 dark:text-emerald-100'
                  : 'border-rose-500/45 bg-rose-500/15 text-rose-900 dark:text-rose-100'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {notice.kind === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <span className="font-medium leading-snug">{notice.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notification"
                className="p-0.5 opacity-70 hover:opacity-100 shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Hero Spotlight Framing (Shown on Marketplace to combine Screenshot 1 + Screenshot 2) */}
          {activeModule === 'marketplace' && (
            <HeroSpotlight
              topOffers={topRatedOffers}
              nowMs={nowMs}
              activeMemberId={state.activeMemberId}
              onNavigate={setActiveModule}
              onQuickInspectOffer={handleInspectOfferInBooking}
            />
          )}

          {/* Active Module View */}
          {activeModule === 'marketplace' && (
            <MarketplaceModule
              state={state}
              nowMs={nowMs}
              onBookSlot={handleBookSlot}
              onInspectInBooking={handleInspectOfferInBooking}
            />
          )}

          {activeModule === 'booking' && (
            <BookingModule
              state={state}
              nowMs={nowMs}
              initialOfferId={inspectTarget.offerId}
              initialSlotId={inspectTarget.slotId}
              onBookSlot={handleBookSlot}
            />
          )}

          {activeModule === 'wallet' && <WalletModule state={state} />}

          {activeModule === 'sessions' && (
            <SessionsModule
              state={state}
              nowMs={nowMs}
              onCancelBooking={handleCancelBooking}
              onRateSession={handleRateSession}
            />
          )}

          {activeModule === 'mentor' && (
            <MentorDeskModule
              state={state}
              nowMs={nowMs}
              onCreateOffer={handleCreateOffer}
              onCompleteSession={handleCompleteSession}
            />
          )}
        </main>
      </div>
    </div>
  );
}
