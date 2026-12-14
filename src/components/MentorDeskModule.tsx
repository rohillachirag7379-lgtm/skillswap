import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  CREW_LINES,
  formatDateTime,
  formatRelativeTime,
  formatTimeOnly,
  getMember,
  getMentorBookings,
  HOUR_MS,
  MINUTE_MS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  toDatetimeLocalValue,
} from '../engine/skillswapEngine';
import type {
  CreateOfferInput,
  SkillCategory,
  SkillLevel,
  SkillSwapState,
} from '../types/skillswap';

interface MentorDeskModuleProps {
  state: SkillSwapState;
  nowMs: number;
  onCreateOffer: (input: CreateOfferInput) => boolean;
  onCompleteSession: (bookingId: string) => void;
}

export const MentorDeskModule: React.FC<MentorDeskModuleProps> = ({
  state,
  nowMs,
  onCreateOffer,
  onCompleteSession,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>(SKILL_CATEGORIES[0]);
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [durationMinutes, setDurationMinutes] = useState<30 | 60>(30);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [slotInput, setSlotInput] = useState<string>(() =>
    toDatetimeLocalValue(Date.now() + 4 * HOUR_MS)
  );
  const [slotTimes, setSlotTimes] = useState<number[]>([]);
  const [slotError, setSlotError] = useState<string | null>(null);

  const member = getMember(state, state.activeMemberId);
  const mentorBookings = getMentorBookings(state, state.activeMemberId);
  const listedOffers = state.offers.filter(
    (o) => o.mentorId === state.activeMemberId
  );

  const addSlotTimestamp = (ms: number) => {
    if (!Number.isFinite(ms) || ms <= Date.now()) {
      setSlotError('Slot time must be in the future.');
      return;
    }
    if (slotTimes.includes(ms)) {
      setSlotError('That exact slot time is already added.');
      return;
    }
    setSlotError(null);
    setSlotTimes((prev) => [...prev, ms].sort((a, b) => a - b));
  };

  const handleAddPickerSlot = () => {
    const ms = new Date(slotInput).getTime();
    if (!slotInput || Number.isNaN(ms)) {
      setSlotError('Choose a valid date and time before adding a slot.');
      return;
    }
    addSlotTimestamp(ms);
  };

  const handleQuickAddHours = (hours: number) => {
    const snapped =
      Math.round((Date.now() + hours * HOUR_MS) / (5 * MINUTE_MS)) *
      (5 * MINUTE_MS);
    addSlotTimestamp(snapped);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSlotError(null);
    const created = onCreateOffer({
      title,
      description,
      category,
      level,
      durationMinutes,
      creditCost,
      slotStartTimesMs: slotTimes,
    });
    if (created) {
      setTitle('');
      setDescription('');
      setSlotTimes([]);
    }
  };

  return (
    <section className="space-y-5" aria-label="Mentor Desk">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-amber-500" />
            <span>Mentor Desk — {member?.name ?? 'Crewmate'}</span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Publish new skill offers with future time slots, review learner bookings sorted by start time, and mark started sessions Completed to collect credits.
          </p>
        </div>
        <div className="font-mono-tabular text-xs text-slate-600 dark:text-slate-300 flex items-center gap-3">
          <span>
            <strong>{listedOffers.length}</strong> listed offers
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong>{mentorBookings.length}</strong> deck bookings
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Publish New Offer Form */}
        <div className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            List a New Skill Offer
          </h3>

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            <div className="space-y-1">
              <label
                htmlFor="offer-title"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Conqueror Haki Footwork"
                className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="offer-desc"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Description
              </label>
              <textarea
                id="offer-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will your crewmate learn in this session?"
                className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-slate-100"
                >
                  {SKILL_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="offer-duration"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={durationMinutes}
                  onChange={(e) =>
                    setDurationMinutes(Number(e.target.value) === 60 ? 60 : 30)
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-2.5 py-2 text-xs font-mono-tabular text-slate-900 dark:text-slate-100"
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="offer-cost"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Credit Cost (1–5 CR)
                </label>
                <input
                  id="offer-cost"
                  type="number"
                  min={1}
                  max={5}
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-3 py-2 text-xs font-mono-tabular text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {/* Future Slots Adder */}
            <div className="space-y-2 pt-1">
              <label
                htmlFor="offer-slot-picker"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Future Time Slots *
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="offer-slot-picker"
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-2.5 py-2 text-xs font-mono-tabular text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={handleAddPickerSlot}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Slot</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Quick add:
                </span>
                {[2, 6, 24].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleQuickAddHours(h)}
                    className="rounded border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-2 py-1 text-[11px] font-mono-tabular text-slate-700 dark:text-slate-300 hover:border-emerald-500/50"
                  >
                    +{h}h
                  </button>
                ))}
              </div>

              {slotError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {slotError}
                </p>
              )}

              {slotTimes.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {slotTimes.map((ms) => (
                    <div
                      key={ms}
                      className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#080D19] px-3 py-1.5 text-xs font-mono-tabular"
                    >
                      <span className="text-slate-700 dark:text-slate-200">
                        {formatDateTime(ms)} ({formatRelativeTime(ms, nowMs)})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSlotTimes((prev) => prev.filter((t) => t !== ms))
                        }
                        aria-label="Remove slot"
                        className="text-rose-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors"
            >
              Publish Skill Offer
            </button>
          </form>
        </div>

        {/* Right: Mentor Bookings & Post-Start Completion Payout */}
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Incoming Learner Bookings (Sorted by Start Time)
              </h3>
              <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                Payout at/after startMs
              </span>
            </div>

            {mentorBookings.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                {CREW_LINES.emptyState}
              </p>
            ) : (
              <div className="space-y-3">
                {mentorBookings.map((booking) => {
                  const learner = getMember(state, booking.learnerId);
                  const hasStarted = nowMs >= booking.startMs;

                  return (
                    <div
                      key={booking.id}
                      className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#080D19] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular">
                          <span className="text-slate-500 dark:text-slate-400">
                            {booking.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-bold ${
                              booking.status === 'Booked'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : booking.status === 'Completed'
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {booking.status}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-600 dark:text-amber-400 font-bold">
                            +{booking.creditCost} CR payout
                          </span>
                        </div>
                        <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                          {booking.offerTitle}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                          <span>
                            Learner: <strong>{learner?.name ?? booking.learnerId}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-500 dark:text-slate-400">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDateTime(booking.startMs)} –{' '}
                            {formatTimeOnly(booking.endMs)} (
                            {formatRelativeTime(booking.startMs, nowMs)})
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        {booking.status === 'Booked' ? (
                          <button
                            type="button"
                            onClick={() => onCompleteSession(booking.id)}
                            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                              hasStarted
                                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                                : 'border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>
                              {hasStarted
                                ? `Mark Completed (+${booking.creditCost} CR)`
                                : 'Not Started Yet'}
                            </span>
                          </button>
                        ) : booking.status === 'Completed' ? (
                          <span className="font-mono-tabular text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                            Paid +{booking.creditCost} CR
                          </span>
                        ) : (
                          <span className="font-mono-tabular text-xs font-semibold text-rose-500">
                            Cancelled
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
