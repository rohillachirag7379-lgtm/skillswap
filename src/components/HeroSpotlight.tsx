import React, { useState } from 'react';
import { ArrowRight, CalendarPlus, Clock, Compass, Star, TicketCheck } from 'lucide-react';
import {
  CREW_LINES,
  formatRelativeTime,
  getOpenSlots,
} from '../engine/skillswapEngine';
import type { ModuleId, OfferView } from '../types/skillswap';

interface HeroSpotlightProps {
  topOffers: OfferView[];
  nowMs: number;
  activeMemberId: string;
  onNavigate: (module: ModuleId) => void;
  onQuickInspectOffer: (offerId: string, slotId?: string) => void;
}

const HERO_IMG = '/src/assets/images/onigashima_clash_hero_1797243785692.jpg';

export const HeroSpotlight: React.FC<HeroSpotlightProps> = ({
  topOffers,
  nowMs,
  activeMemberId,
  onNavigate,
  onQuickInspectOffer,
}) => {
  const spotlightCandidates = topOffers.slice(0, 4);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = spotlightCandidates[selectedIdx] ?? spotlightCandidates[0];

  const openSlots = current ? getOpenSlots(current.offer, nowMs) : [];
  const nextSlot = openSlots[0];
  const isOwnOffer = current?.offer.mentorId === activeMemberId;

  return (
    <section
      className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch"
      aria-label="Grand Line Spotlight"
    >
      {/* Left Hero Framing (Screenshot 2 Editorial Presence + Kaido Clash) */}
      <div className="xl:col-span-7 relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/12 bg-slate-900 text-white flex flex-col justify-between p-6 sm:p-8 min-h-[290px]">
        <img
          src={HERO_IMG}
          alt="Onigashima storm sky above dark Grand Line waves"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-75"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070B14] via-[#070B14]/88 to-[#070B14]/35"
          aria-hidden="true"
        />

        <div className="relative z-10 space-y-4 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-amber-300/95">
            <Compass className="h-3.5 w-3.5 shrink-0" />
            <span>Onigashima Storm Deck</span>
            <span aria-hidden="true">·</span>
            <span>Time-Credit Peer Barter</span>
          </div>

          <h1
            className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            Grand Line Peer Skill Exchange.
          </h1>

          <p className="text-sm sm:text-[15px] leading-relaxed text-slate-200/95 max-w-xl">
            {CREW_LINES.heroTagline}
          </p>
        </div>

        {/* Action CTAs + Compact Rule Anchors */}
        <div className="relative z-10 mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              <TicketCheck className="h-4 w-4" />
              <span>Open Session Booking</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('mentor')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/15 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
            >
              <CalendarPlus className="h-4 w-4 text-amber-300" />
              <span>List a Skill Offer</span>
            </button>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-300 font-mono-tabular whitespace-nowrap">
            <span>10 CR Start</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>2h Floor Refund</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>3 Active Cap</span>
          </div>
        </div>
      </div>

      {/* Right Live Visual Strip & Spotlight Card (Screenshot 1 Recommended + Screenshot 2 Strip) */}
      <div className="xl:col-span-5 rounded-2xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Featured Crew Spotlight
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Inspect top-rated offers or jump straight into booking
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap">
            Top {spotlightCandidates.length} Rated
          </span>
        </div>

        {/* Active Spotlight Detail */}
        {current && (
          <div className="rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090F1D] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="truncate">
                {current.offer.category} · {current.offer.level}
              </span>
              <span className="font-mono-tabular font-bold text-amber-600 dark:text-amber-400 shrink-0">
                {current.offer.creditCost} CR
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                {current.offer.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                {current.offer.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                <span className="font-semibold">{current.mentorName}</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {current.offer.durationMinutes}m
                </span>
                <span className="inline-flex items-center gap-1 font-mono-tabular text-amber-600 dark:text-amber-400">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {current.ratingCount > 0 ? current.averageRating.toFixed(1) : 'New'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onQuickInspectOffer(current.offer.id, nextSlot?.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-emerald-500 hover:bg-slate-800 dark:hover:bg-emerald-400 px-3 py-1.5 text-xs font-bold text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0"
              >
                <span>
                  {isOwnOffer
                    ? 'Inspect Deck'
                    : nextSlot
                      ? `Book (${formatRelativeTime(nextSlot.startMs, nowMs)})`
                      : 'View Offer'}
                </span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        {/* Interactive Visual Strip Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-2 gap-2">
          {spotlightCandidates.map((item, idx) => {
            const isSelected = idx === selectedIdx;
            const openCount = getOpenSlots(item.offer, nowMs).length;
            return (
              <button
                key={item.offer.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`text-left rounded-lg border px-2.5 py-2 transition-colors ${
                  isSelected
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-white/[0.02] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-mono-tabular">
                  <span className="truncate font-semibold text-amber-600 dark:text-amber-400">
                    {item.offer.creditCost} CR
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {openCount} open
                  </span>
                </div>
                <div className="mt-0.5 text-xs font-semibold truncate">
                  {item.offer.title}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
