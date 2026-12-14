import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Coins, RotateCcw } from 'lucide-react';
import {
  CREW_LINES,
  formatDateTime,
  getMember,
  getMemberBalance,
  getMemberLedger,
  STARTING_CREDITS,
} from '../engine/skillswapEngine';
import type { SkillSwapState } from '../types/skillswap';

interface WalletModuleProps {
  state: SkillSwapState;
}

export const WalletModule: React.FC<WalletModuleProps> = ({ state }) => {
  const member = getMember(state, state.activeMemberId);
  const balance = getMemberBalance(state, state.activeMemberId);
  const entries = getMemberLedger(state, state.activeMemberId);

  const totalSpent = entries
    .filter((e) => e.type === 'booking')
    .reduce((sum, e) => sum + e.delta, 0);
  const totalRefunds = entries
    .filter((e) => e.type === 'refund')
    .reduce((sum, e) => sum + e.delta, 0);
  const totalEarnings = entries
    .filter((e) => e.type === 'earning')
    .reduce((sum, e) => sum + e.delta, 0);

  return (
    <section className="space-y-5" aria-label="Credit Wallet">
      {/* Wallet Hero Summary */}
      <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Coins className="h-5 w-5 text-amber-500" />
            <span>Credit Wallet & Ledger — {member?.name ?? 'Crewmate'}</span>
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {CREW_LINES.walletNote}
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-5 py-3 text-right">
          <div className="text-[11px] font-semibold tracking-wide text-amber-700 dark:text-amber-300">
            Live Reconciled Balance
          </div>
          <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {balance} <span className="text-sm text-amber-600 dark:text-amber-400">CR</span>
          </div>
        </div>
      </div>

      {/* Reconciliation Breakdown Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Starting Allocation
          </div>
          <div className="mt-1 font-mono-tabular text-xl font-bold text-slate-900 dark:text-white">
            +{STARTING_CREDITS}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Bookings Spent
          </div>
          <div className="mt-1 font-mono-tabular text-xl font-bold text-rose-600 dark:text-rose-400">
            {totalSpent}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Refunds Received
          </div>
          <div className="mt-1 font-mono-tabular text-xl font-bold text-amber-600 dark:text-amber-400">
            +{totalRefunds}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Mentor Earnings
          </div>
          <div className="mt-1 font-mono-tabular text-xl font-bold text-emerald-600 dark:text-emerald-400">
            +{totalEarnings}
          </div>
        </div>
      </div>

      {/* Transaction Ledger Table */}
      <div className="rounded-xl border border-slate-200 dark:border-white/12 bg-white/88 dark:bg-[#0D1424]/82 backdrop-blur-md overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-white/10 px-5 py-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Transaction Ledger
          </h3>
          <span className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
            Reconciliation: {STARTING_CREDITS} + sum({entries.length} entries) ={' '}
            <strong className="text-slate-900 dark:text-white">{balance} CR</strong>
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="p-10 text-center space-y-1.5">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              No Ledger Entries Yet
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {CREW_LINES.emptyState}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#080D19] text-[11px] font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Session / Offer</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-4 py-3 text-right">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                {entries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold capitalize ${
                          entry.type === 'booking'
                            ? 'text-rose-600 dark:text-rose-400'
                            : entry.type === 'refund'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {entry.type === 'booking' && <ArrowUpRight className="h-3.5 w-3.5" />}
                        {entry.type === 'refund' && <RotateCcw className="h-3.5 w-3.5" />}
                        {entry.type === 'earning' && <ArrowDownLeft className="h-3.5 w-3.5" />}
                        {entry.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono-tabular text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDateTime(entry.timestampMs)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {entry.offerTitle}
                      </div>
                      <div className="font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                        {entry.bookingId}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {entry.note}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-tabular font-bold whitespace-nowrap">
                      <span
                        className={
                          entry.delta > 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : entry.delta < 0
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-slate-500'
                        }
                      >
                        {entry.delta > 0 ? `+${entry.delta}` : entry.delta} CR
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
