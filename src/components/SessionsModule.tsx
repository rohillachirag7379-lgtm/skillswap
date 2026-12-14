import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Star,
  XCircle,
} from 'lucide-react';
import {
  calculateRefund,
  CREW_LINES,
  formatDateTime,
  formatRelativeTime,
  formatTimeOnly,
  getBookingRating,
  getLearnerBookings,
  getMember,
} from '../engine/skillswapEngine';
import type { SkillSwapState } from '../types/skillswap';

interface SessionsModuleProps {
  state: SkillSwapState;
  nowMs: number;
  onCancelBooking: (bookingId: string) => void;
  onRateSession: (bookingId: string, score: number) => void;
}

export const SessionsModule: React.FC<SessionsModuleProps> = ({
  state,
  nowMs,
  onCancelBooking,
  onRateSession,
}) => {
  const [draftScores, setDraftScores] = useState<Record<string, number>>({});
  const member = getMember(state, state.activeMemberId);
  const bookings = getLearnerBookings(state, state.activeMemberId);

  return (
    <section className="space-y-5" aria-label="My Sessions">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-emerald-500" />
            <span>My Sessions — {member?.name ?? 'Crewmate'}</span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Cancel booked sessions (100% refund with 2+ hours notice; 50% floor refund inside 2 hours, slot reopened) or submit a one-time 1–5 star rating after completion.
          </p>
        </div>
        <div className="font-mono-tabular text-xs font-semibold text-slate-600 dark:text-slate-300">
          {bookings.length} total session{bookings.length === 1 ? '' : 's'}
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-10 text-center space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No Sessions Booked Yet
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {CREW_LINES.emptyState}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => {
            const mentor = getMember(state, booking.mentorId);
            const existingRating = getBookingRating(state, booking.id);
            const { refundCredits, isFullRefund } = calculateRefund(
              booking.creditCost,
              booking.startMs,
              nowMs
            );
            const selectedScore = draftScores[booking.id] ?? 5;

            return (
              <article
                key={booking.id}
                className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular">
                    <span className="text-slate-500 dark:text-slate-400">
                      {booking.id}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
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
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">
                      {booking.creditCost} CR ({booking.durationMinutes}m)
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {booking.offerTitle}
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
                    <span>
                      Mentor:{' '}
                      <strong className="text-slate-900 dark:text-white">
                        {mentor?.name ?? booking.mentorId}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono-tabular text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDateTime(booking.startMs)} – {formatTimeOnly(booking.endMs)} (
                      {formatRelativeTime(booking.startMs, nowMs)})
                    </span>
                  </div>
                </div>

                {/* Right Action Zone */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                  {booking.status === 'Booked' && (
                    <div className="flex flex-col sm:items-end gap-2">
                      <div className="text-xs font-mono-tabular text-slate-600 dark:text-slate-300">
                        Cancel now:{' '}
                        <strong
                          className={
                            isFullRefund
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }
                        >
                          {isFullRefund
                            ? `100% refund (+${refundCredits} CR)`
                            : `50% floor refund (+${refundCredits} CR)`}
                        </strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => onCancelBooking(booking.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 px-3.5 py-2 text-xs font-bold text-rose-700 dark:text-rose-300 transition-colors whitespace-nowrap"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Cancel Session & Reopen Slot</span>
                      </button>
                    </div>
                  )}

                  {booking.status === 'Cancelled' && (
                    <div className="rounded-lg border border-rose-500/25 bg-rose-500/5 px-3.5 py-2 text-xs font-mono-tabular text-rose-700 dark:text-rose-300">
                      Cancelled · Refunded {booking.refundCredits ?? 0} CR
                    </div>
                  )}

                  {booking.status === 'Completed' && (
                    <div>
                      {existingRating ? (
                        <div className="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <span>Rated {existingRating.score}/5 Stars (Locked)</span>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <div
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-2 py-1"
                            role="group"
                            aria-label={`Select rating for ${booking.offerTitle}`}
                          >
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  setDraftScores((prev) => ({
                                    ...prev,
                                    [booking.id]: star,
                                  }))
                                }
                                aria-label={`${star} star${star === 1 ? '' : 's'}`}
                                className={`p-1 rounded transition-colors ${
                                  star <= selectedScore
                                    ? 'text-amber-400'
                                    : 'text-slate-300 dark:text-slate-600 hover:text-amber-300'
                                }`}
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    star <= selectedScore ? 'fill-current' : ''
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRateSession(booking.id, selectedScore)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 transition-colors whitespace-nowrap"
                          >
                            <span>Submit {selectedScore}/5</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
