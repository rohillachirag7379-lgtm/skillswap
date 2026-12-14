import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Filter,
  Search,
  Star,
  TicketCheck,
} from 'lucide-react';
import {
  CREW_LINES,
  filterAndSortOffers,
  formatDateTime,
  formatRelativeTime,
  formatTimeOnly,
  getMember,
  getOpenSlots,
  getSlotStatus,
  MINUTE_MS,
  SKILL_CATEGORIES,
  SKILL_LEVELS,
} from '../engine/skillswapEngine';
import type {
  MarketplaceFilters,
  SkillCategory,
  SkillLevel,
  SkillSwapState,
  SortOption,
} from '../types/skillswap';

interface MarketplaceModuleProps {
  state: SkillSwapState;
  nowMs: number;
  onBookSlot: (offerId: string, slotId: string) => void;
  onInspectInBooking: (offerId: string, slotId?: string) => void;
}

export const MarketplaceModule: React.FC<MarketplaceModuleProps> = ({
  state,
  nowMs,
  onBookSlot,
  onInspectInBooking,
}) => {
  const [filters, setFilters] = useState<MarketplaceFilters>({
    search: '',
    category: 'All',
    level: 'All',
    sortBy: 'rating-desc',
  });
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});

  const activeMember = getMember(state, state.activeMemberId);
  const filteredOffers = useMemo(
    () => filterAndSortOffers(state, filters),
    [state, filters]
  );

  const hasActiveFilters =
    filters.search.trim().length > 0 ||
    filters.category !== 'All' ||
    filters.level !== 'All';

  return (
    <section className="space-y-5" aria-label="Skill Marketplace">
      {/* Search / Category / Level / Sort Bar */}
      <div
        className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-4 space-y-3"
        role="region"
        aria-label="Filter offers"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          {/* Search Input */}
          <div className="lg:col-span-5 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, search: e.target.value }))
              }
              placeholder="Search by skill title or mentor (e.g. Nami, Swordsplay)..."
              aria-label="Search skill offers by title or mentor"
              className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
          </div>

          {/* Category Filter */}
          <div className="lg:col-span-3">
            <label className="sr-only" htmlFor="filter-category">
              Category
            </label>
            <div className="relative flex items-center">
              <Filter className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
              <select
                id="filter-category"
                value={filters.category}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    category: e.target.value as SkillCategory | 'All',
                  }))
                }
                aria-label="Filter by category"
                className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] pl-8 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
              >
                <option value="All">All Categories</option>
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Level Filter */}
          <div className="lg:col-span-2">
            <label className="sr-only" htmlFor="filter-level">
              Level
            </label>
            <select
              id="filter-level"
              value={filters.level}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  level: e.target.value as SkillLevel | 'All',
                }))
              }
              aria-label="Filter by level"
              className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              <option value="All">All Levels</option>
              {SKILL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="lg:col-span-2">
            <label className="sr-only" htmlFor="filter-sort">
              Sort
            </label>
            <select
              id="filter-sort"
              value={filters.sortBy}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  sortBy: e.target.value as SortOption,
                }))
              }
              aria-label="Sort offers"
              className="w-full rounded-lg border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            >
              <option value="rating-desc">Highest Rated</option>
              <option value="cost-asc">Credits: Low to High</option>
              <option value="cost-desc">Credits: High to Low</option>
            </select>
          </div>
        </div>

        {/* Clean Results Meta Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-600 dark:text-slate-400">
          <div className="font-mono-tabular">
            Showing <strong className="text-slate-900 dark:text-white">{filteredOffers.length}</strong> of{' '}
            <strong className="text-slate-900 dark:text-white">{state.offers.length}</strong> skill offers
            {activeMember ? ` · Viewing as ${activeMember.name}` : ''}
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  search: '',
                  category: 'All',
                  level: 'All',
                }))
              }
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Empty State or Offer Cards Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-10 text-center space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No Matching Offers
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {CREW_LINES.emptyState}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredOffers.map(({ offer, mentorName, averageRating, ratingCount }) => {
            const mentor = getMember(state, offer.mentorId);
            const isOwnOffer = offer.mentorId === state.activeMemberId;
            const sortedSlots = [...offer.slots].sort((a, b) => a.startMs - b.startMs);
            const openSlots = getOpenSlots(offer, nowMs);
            const fullyBooked = openSlots.length === 0;
            const chosenId = selectedSlots[offer.id];
            const activeSlot = openSlots.find((s) => s.id === chosenId) ?? openSlots[0];

            return (
              <article
                key={offer.id}
                className={`rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 flex flex-col justify-between gap-4 transition-colors hover:border-slate-300 dark:hover:border-white/20 ${
                  fullyBooked ? 'opacity-85' : ''
                }`}
              >
                {/* Top Metadata + Cost */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                      <span>{offer.category}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          offer.level === 'Advanced'
                            ? 'text-rose-600 dark:text-rose-400 font-medium'
                            : offer.level === 'Intermediate'
                              ? 'text-amber-600 dark:text-amber-400 font-medium'
                              : 'text-emerald-600 dark:text-emerald-400 font-medium'
                        }
                      >
                        {offer.level}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{offer.durationMinutes}m</span>
                    </div>

                    <div className="font-mono-tabular text-sm font-bold text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0">
                      {offer.creditCost} CR
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {offer.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {offer.description}
                    </p>
                  </div>

                  {/* Mentor & Rating Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300 pt-1">
                    <div className="flex items-center gap-2">
                      <span aria-hidden="true">{mentor?.avatarBadge ?? '⚓'}</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {mentorName}
                      </span>
                      {isOwnOffer && (
                        <span className="font-mono-tabular text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                          · Your Deck
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 font-mono-tabular">
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {ratingCount > 0 ? (
                          <span>
                            {averageRating.toFixed(1)} ({ratingCount})
                          </span>
                        ) : (
                          <span className="text-slate-400">New</span>
                        )}
                      </span>
                      <span
                        className={
                          fullyBooked
                            ? 'text-rose-600 dark:text-rose-400 font-semibold'
                            : 'text-emerald-600 dark:text-emerald-400 font-semibold'
                        }
                      >
                        {fullyBooked
                          ? 'Fully Booked'
                          : `${openSlots.length} open slot${openSlots.length === 1 ? '' : 's'}`}
                      </span>
                    </div>
                  </div>

                  {/* Next 7 Days Slots */}
                  <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      <span>Next 7 Days Time Slots (1 learner / slot)</span>
                      <button
                        type="button"
                        onClick={() => onInspectInBooking(offer.id, activeSlot?.id)}
                        className="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold"
                      >
                        Inspect Rules
                      </button>
                    </div>

                    {sortedSlots.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        No slots scheduled in the next 7 days.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {sortedSlots.map((slot) => {
                          const status = getSlotStatus(slot, nowMs);
                          const isSelected = activeSlot?.id === slot.id && status === 'open';
                          const endMs = slot.startMs + offer.durationMinutes * MINUTE_MS;

                          if (status === 'taken') {
                            return (
                              <button
                                key={slot.id}
                                type="button"
                                title="Already claimed — click to verify taken-slot guard"
                                onClick={() => onBookSlot(offer.id, slot.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-mono-tabular text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-colors"
                              >
                                <span className="line-through opacity-80">
                                  {formatDateTime(slot.startMs)}
                                </span>
                                <span className="text-[10px] font-bold uppercase">
                                  Claimed
                                </span>
                              </button>
                            );
                          }

                          if (status === 'past') {
                            return (
                              <button
                                key={slot.id}
                                type="button"
                                title="Started in the past — click to verify past-slot guard"
                                onClick={() => onBookSlot(offer.id, slot.id)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 px-2.5 py-1.5 text-xs font-mono-tabular text-slate-400 dark:text-slate-500"
                              >
                                <Clock className="h-3 w-3" />
                                <span>{formatDateTime(slot.startMs)} · Started</span>
                              </button>
                            );
                          }

                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() =>
                                setSelectedSlots((prev) => ({
                                  ...prev,
                                  [offer.id]: slot.id,
                                }))
                              }
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-mono-tabular transition-colors ${
                                isSelected
                                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold'
                                  : 'border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#080D19] text-slate-700 dark:text-slate-200 hover:border-emerald-500/50'
                              }`}
                            >
                              {isSelected && <Check className="h-3.5 w-3.5 text-emerald-500" />}
                              <span>
                                {formatDateTime(slot.startMs)} – {formatTimeOnly(endMs)}
                              </span>
                              <span className="text-[11px] opacity-70">
                                ({formatRelativeTime(slot.startMs, nowMs)})
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer CTA */}
                <div className="pt-2">
                  {fullyBooked ? (
                    <button
                      type="button"
                      disabled
                      className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-400 dark:text-slate-500 cursor-not-allowed"
                    >
                      Fully Booked
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => activeSlot && onBookSlot(offer.id, activeSlot.id)}
                      className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                        isOwnOffer
                          ? 'border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                      }`}
                    >
                      {isOwnOffer ? (
                        <>
                          <AlertTriangle className="h-4 w-4" />
                          <span>Your Offer (Cannot Self-Book)</span>
                        </>
                      ) : (
                        <>
                          <TicketCheck className="h-4 w-4" />
                          <span>Book Selected Slot ({offer.creditCost} CR)</span>
                        </>
                      )}
                    </button>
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
