import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  TicketCheck,
} from 'lucide-react';
import {
  formatDateTime,
  formatRelativeTime,
  formatTimeOnly,
  getActiveBookings,
  getMember,
  getMemberBalance,
  getSlotStatus,
  inspectBookingPreflight,
  MAX_ACTIVE_BOOKINGS,
  MINUTE_MS,
} from '../engine/skillswapEngine';
import type { SkillSwapState } from '../types/skillswap';

interface BookingModuleProps {
  state: SkillSwapState;
  nowMs: number;
  initialOfferId?: string;
  initialSlotId?: string;
  onBookSlot: (offerId: string, slotId: string) => void;
}

export const BookingModule: React.FC<BookingModuleProps> = ({
  state,
  nowMs,
  initialOfferId,
  initialSlotId,
  onBookSlot,
}) => {
  const [selectedOfferId, setSelectedOfferId] = useState<string>(
    initialOfferId || state.offers[0]?.id || ''
  );

  const selectedOffer = useMemo(
    () => state.offers.find((o) => o.id === selectedOfferId) ?? state.offers[0],
    [state.offers, selectedOfferId]
  );

  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    initialSlotId || selectedOffer?.slots[0]?.id || ''
  );

  useEffect(() => {
    if (initialOfferId) {
      setSelectedOfferId(initialOfferId);
    }
  }, [initialOfferId]);

  useEffect(() => {
    if (initialSlotId) {
      setSelectedSlotId(initialSlotId);
      return;
    }
    if (selectedOffer) {
      const hasCurrent = selectedOffer.slots.some((s) => s.id === selectedSlotId);
      if (!hasCurrent) {
        const firstOpen = selectedOffer.slots.find(
          (s) => getSlotStatus(s, nowMs) === 'open'
        );
        setSelectedSlotId(firstOpen?.id ?? selectedOffer.slots[0]?.id ?? '');
      }
    }
  }, [initialSlotId, selectedOffer, selectedSlotId, nowMs]);

  const activeMember = getMember(state, state.activeMemberId);
  const balance = getMemberBalance(state, state.activeMemberId);
  const activeBookings = getActiveBookings(state, state.activeMemberId);
  const mentor = selectedOffer ? getMember(state, selectedOffer.mentorId) : undefined;
  const activeSlot = selectedOffer?.slots.find((s) => s.id === selectedSlotId);

  const preflight = useMemo(() => {
    if (!selectedOffer || !activeSlot) {
      return null;
    }
    return inspectBookingPreflight(
      state,
      state.activeMemberId,
      selectedOffer.id,
      activeSlot.id,
      nowMs
    );
  }, [state, selectedOffer, activeSlot, nowMs]);

  const guardItems = preflight
    ? [
        {
          label: 'Block 1: Non-Self Booking',
          detail: preflight.checks.notSelfBooking
            ? 'Mentor is a different crewmate'
            : 'Blocked — cannot book your own offer',
          passed: preflight.checks.notSelfBooking,
        },
        {
          label: 'Block 2: Open Slot Availability',
          detail: preflight.checks.slotOpen
            ? '1-learner slot is unclaimed'
            : 'Blocked — slot is already taken',
          passed: preflight.checks.slotOpen,
        },
        {
          label: 'Block 3: Future Departure Check',
          detail: preflight.checks.slotInFuture
            ? 'Scheduled after current clock'
            : 'Blocked — start time is in the past',
          passed: preflight.checks.slotInFuture,
        },
        {
          label: 'Block 4: Credit Balance Check',
          detail: preflight.checks.sufficientCredits
            ? `${balance} CR available (${selectedOffer?.creditCost ?? 0} CR required)`
            : `Blocked — need ${selectedOffer?.creditCost ?? 0} CR, have ${balance} CR`,
          passed: preflight.checks.sufficientCredits,
        },
        {
          label: 'Block 5: Active Cap & Overlap Guard',
          detail:
            preflight.checks.underActiveLimit && preflight.checks.noScheduleOverlap
              ? `${activeBookings.length}/${MAX_ACTIVE_BOOKINGS} active · zero schedule overlap`
              : !preflight.checks.underActiveLimit
                ? `Blocked — ${activeBookings.length}/${MAX_ACTIVE_BOOKINGS} active bookings cap reached`
                : 'Blocked — overlaps an existing active booking interval',
          passed:
            preflight.checks.underActiveLimit && preflight.checks.noScheduleOverlap,
        },
      ]
    : [];

  return (
    <section className="space-y-5" aria-label="Session Booking">
      {/* Header Summary */}
      <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <TicketCheck className="h-5 w-5 text-emerald-500" />
            <span>Session Booking Console</span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Select any offer and slot to inspect all 5 SkillSwap booking guards and schedule overlap checks before locking credits.
          </p>
        </div>
        <div className="flex items-center gap-4 font-mono-tabular text-xs">
          <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#080D19] px-3 py-2">
            <span className="text-slate-500 dark:text-slate-400">Learner: </span>
            <strong className="text-slate-900 dark:text-white">
              {activeMember?.name ?? 'Crewmate'}
            </strong>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#080D19] px-3 py-2">
            <strong className="text-amber-600 dark:text-amber-400">{balance} CR</strong>
            <span className="mx-1.5 text-slate-400">·</span>
            <strong className="text-slate-900 dark:text-white">
              {activeBookings.length}/{MAX_ACTIVE_BOOKINGS} Active
            </strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Offer & Slot Picker */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 space-y-5">
          <div className="space-y-1.5">
            <label
              htmlFor="booking-offer-select"
              className="block text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-300"
            >
              1. Select Skill Offer
            </label>
            <select
              id="booking-offer-select"
              value={selectedOffer?.id ?? ''}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedOfferId(nextId);
                const nextOffer = state.offers.find((o) => o.id === nextId);
                const firstOpen = nextOffer?.slots.find(
                  (s) => getSlotStatus(s, nowMs) === 'open'
                );
                setSelectedSlotId(firstOpen?.id ?? nextOffer?.slots[0]?.id ?? '');
              }}
              className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-3 py-2.5 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              {state.offers.map((offer) => {
                const m = getMember(state, offer.mentorId);
                return (
                  <option key={offer.id} value={offer.id}>
                    {offer.title} — {m?.name ?? 'Mentor'} ({offer.creditCost} CR ·{' '}
                    {offer.durationMinutes}m)
                  </option>
                );
              })}
            </select>
          </div>

          {selectedOffer && (
            <div className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#080D19] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {selectedOffer.category} · {selectedOffer.level} · Mentor:{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {mentor?.name}
                  </strong>
                </span>
                <span className="font-mono-tabular font-bold text-amber-600 dark:text-amber-400">
                  {selectedOffer.creditCost} CR · {selectedOffer.durationMinutes}m
                </span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {selectedOffer.description}
              </p>
            </div>
          )}

          {/* Slot Picker */}
          <div className="space-y-2">
            <div className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-300">
              2. Select Time Slot (including claimed/past slots to test rules)
            </div>
            <div className="space-y-2">
              {selectedOffer?.slots
                .slice()
                .sort((a, b) => a.startMs - b.startMs)
                .map((slot) => {
                  const status = getSlotStatus(slot, nowMs);
                  const endMs = slot.startMs + selectedOffer.durationMinutes * MINUTE_MS;
                  const isChosen = activeSlot?.id === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`w-full flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-left text-xs font-mono-tabular transition-colors ${
                        isChosen
                          ? 'border-emerald-500 bg-emerald-500/12 text-slate-900 dark:text-white'
                          : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#080D19] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-white/20'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span className="font-semibold">
                          {formatDateTime(slot.startMs)} – {formatTimeOnly(endMs)}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          ({formatRelativeTime(slot.startMs, nowMs)})
                        </span>
                      </span>
                      <span
                        className={`font-semibold uppercase text-[11px] ${
                          status === 'open'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : status === 'taken'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-400'
                        }`}
                      >
                        {status === 'open'
                          ? 'Open'
                          : status === 'taken'
                            ? 'Claimed'
                            : 'Past'}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>

          <button
            type="button"
            disabled={!selectedOffer || !activeSlot}
            onClick={() =>
              selectedOffer &&
              activeSlot &&
              onBookSlot(selectedOffer.id, activeSlot.id)
            }
            className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-bold transition-colors ${
              preflight?.canBook
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                : 'border border-rose-500/40 bg-rose-500/15 hover:bg-rose-500/25 text-rose-700 dark:text-rose-200'
            }`}
          >
            <TicketCheck className="h-4 w-4" />
            <span>
              {preflight?.canBook
                ? `Confirm Booking (${selectedOffer?.creditCost ?? 0} CR)`
                : 'Attempt Booking (Triggers Exact Rule Error)'}
            </span>
          </button>
        </div>

        {/* Right: 5-Block Preflight & Schedule Overlap Inspector */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                <span>5-Block Booking Guard Inspector</span>
              </h3>
              <span
                className={`font-mono-tabular text-xs font-bold ${
                  preflight?.canBook
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {preflight?.canBook ? 'READY' : 'BLOCKED'}
              </span>
            </div>

            <div className="space-y-2">
              {guardItems.map((item) => (
                <div
                  key={item.label}
                  className={`rounded-lg border px-3 py-2.5 text-xs ${
                    item.passed
                      ? 'border-emerald-500/25 bg-emerald-500/5 text-slate-700 dark:text-slate-200'
                      : 'border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-semibold">
                    <span>{item.label}</span>
                    {item.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-85">{item.detail}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Schedule Comparison */}
          <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Active Learner Schedule ({activeBookings.length}/{MAX_ACTIVE_BOOKINGS})
            </h3>
            {activeBookings.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No active booked intervals — schedule is wide open.
              </p>
            ) : (
              <div className="space-y-2">
                {activeBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#080D19] px-3 py-2 text-xs"
                  >
                    <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {b.offerTitle}
                    </div>
                    <div className="mt-0.5 font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                      {formatDateTime(b.startMs)} – {formatTimeOnly(b.endMs)} ({b.id})
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
