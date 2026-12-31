import { Crown, Flame, Medal, TreePine, Trophy } from 'lucide-react'
import type { ComputedImpact } from '../lib/analytics'
import { TiltCard } from './TiltCard'

export const PRIORITY_DISPATCH_THRESHOLD_KG = 25

export function CorridorLeaderboard({
  impact,
}: {
  impact: ComputedImpact
}) {
  const ranked = [...impact.localityBreakdown].sort((a, b) => {
    if (b.co2Kg !== a.co2Kg) return b.co2Kg - a.co2Kg
    return b.completedWeightKg - a.completedWeightKg
  })

  const top3 = ranked.slice(0, 3)
  const rest = ranked.slice(3)
  const maxCo2 = Math.max(...ranked.map((r) => r.co2Kg), 1)
  const treeCount = Math.min(24, Math.max(1, Math.round(impact.treesEquivalent)))

  // Arrange podium visually as 2nd · 1st · 3rd
  const podiumOrder = [
    top3[1] ? { entry: top3[1], rank: 2 } : null,
    top3[0] ? { entry: top3[0], rank: 1 } : null,
    top3[2] ? { entry: top3[2], rank: 3 } : null,
  ].filter((x): x is { entry: (typeof ranked)[number]; rank: number } => Boolean(x))

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-12">
      {/* Trophy Podium & Full Corridor Rankings */}
      <div className="rounded-3xl border border-[#102C24]/10 bg-white p-6 shadow-sm lg:col-span-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono-tabular inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#174B37]">
              <Trophy className="h-3.5 w-3.5" />
              Vizag Corridor Leaderboard
            </p>
            <h3 className="font-display mt-1 text-xl font-bold text-[#102C24]">
              Top Performing Neighborhoods
            </h3>
            <p className="mt-0.5 text-xs text-[#56645C]">
              Ranked live by CO₂e prevented. Corridors reaching ≥ {PRIORITY_DISPATCH_THRESHOLD_KG} kg active load unlock{' '}
              <strong className="text-[#174B37]">Priority EV Dispatch</strong>.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800">
            <Flame className="h-3.5 w-3.5" />
            {(() => {
              const cnt = ranked.filter((r) => r.activeWeightKg >= PRIORITY_DISPATCH_THRESHOLD_KG).length
              return `${cnt} Priority ${cnt === 1 ? 'Hub' : 'Hubs'}`
            })()}
          </span>
        </div>

        {/* Gold / Silver / Bronze Podium */}
        <div className="mt-6 grid items-end gap-3 sm:grid-cols-3">
          {podiumOrder.map(({ entry, rank }) => {
            const isFirst = rank === 1
            const isPriority = entry.activeWeightKg >= PRIORITY_DISPATCH_THRESHOLD_KG
            return (
              <TiltCard
                key={entry.locality}
                maxTilt={5}
                glareColor={isFirst ? 'rgba(181, 243, 107, 0.25)' : 'rgba(23, 75, 55, 0.14)'}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition-transform ${
                  isFirst
                    ? 'order-first border-[#B5F36B]/50 bg-[#102C24] text-white shadow-[0_20px_45px_-20px_rgba(16,44,36,0.55)] sm:order-none sm:min-h-[188px]'
                    : rank === 2
                      ? 'border-[#174B37]/20 bg-[#E9F0E7]/75 text-[#102C24] sm:min-h-[158px]'
                      : 'border-amber-200/80 bg-amber-50/70 text-[#102C24] sm:min-h-[144px]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold ${
                      isFirst
                        ? 'bg-[#B5F36B] text-[#102C24]'
                        : rank === 2
                          ? 'bg-white text-[#174B37]'
                          : 'bg-amber-200/80 text-amber-900'
                    }`}
                  >
                    {isFirst ? <Crown className="h-3 w-3" /> : <Medal className="h-3 w-3" />}
                    #{rank}
                  </span>
                  {isPriority && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                      <Flame className="h-2.5 w-2.5" />
                      Priority
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <p className="font-display text-lg font-bold leading-tight">{entry.locality}</p>
                  <p className={`text-[11px] ${isFirst ? 'text-[#E9F0E7]/70' : 'text-[#56645C]'}`}>
                    {entry.zone}
                  </p>
                  <p
                    className={`font-mono-tabular mt-2.5 text-2xl font-bold ${
                      isFirst ? 'text-[#B5F36B]' : 'text-[#174B37]'
                    }`}
                  >
                    {entry.co2Kg.toFixed(1)}{' '}
                    <span className={`text-xs font-medium ${isFirst ? 'text-white/75' : 'text-[#56645C]'}`}>
                      kg CO₂e
                    </span>
                  </p>
                  <p className={`text-[11px] ${isFirst ? 'text-[#E9F0E7]/75' : 'text-[#56645C]'}`}>
                    {entry.totalWeightKg.toFixed(1)} kg listed · {entry.count} batches
                  </p>
                </div>
              </TiltCard>
            )
          })}
        </div>

        {/* Remaining Corridors List */}
        {rest.length > 0 && (
          <div className="mt-5 space-y-2.5 border-t border-[#102C24]/8 pt-4">
            {rest.map((entry, idx) => {
              const rank = idx + 4
              const pct = Math.round((entry.co2Kg / maxCo2) * 100)
              const isPriority = entry.activeWeightKg >= PRIORITY_DISPATCH_THRESHOLD_KG
              return (
                <div
                  key={entry.locality}
                  className="flex flex-wrap items-center gap-3 rounded-xl bg-[#F7F5EF]/80 px-3.5 py-2.5 text-xs"
                >
                  <span className="w-6 font-mono-tabular font-bold text-[#56645C]">#{rank}</span>
                  <div className="min-w-[140px] flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#102C24]">{entry.locality}</span>
                      {isPriority && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          <Flame className="h-2.5 w-2.5" />
                          Priority EV Dispatch
                        </span>
                      )}
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#E9F0E7]">
                      <div
                        className="h-full rounded-full bg-[#174B37] transition-all duration-500"
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right font-mono-tabular">
                    <p className="font-bold text-[#102C24]">{entry.co2Kg.toFixed(1)} kg CO₂e</p>
                    <p className="text-[10px] text-[#56645C]">
                      {entry.activeWeightKg.toFixed(1)} kg active
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Living Forest Grown Visualizer */}
      <div className="bg-forest-grid flex flex-col justify-between overflow-hidden rounded-3xl border border-[#B5F36B]/25 bg-[#102C24] p-6 text-white shadow-xl lg:col-span-4">
        <div>
          <p className="font-mono-tabular inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B5F36B]">
            <TreePine className="h-3.5 w-3.5" />
            Living Forest Offset
          </p>
          <h3 className="font-display mt-1.5 text-2xl font-bold text-white">
            {impact.treesEquivalent.toFixed(1)} Trees/Year
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#E9F0E7]/75">
            Every node below represents ~1 mature tree absorbing CO₂ for a full year (~21 kg CO₂e
            each) — driven strictly by live database totals.
          </p>
        </div>

        <div className="my-6 grid grid-cols-6 gap-2.5">
          {Array.from({ length: 24 }).map((_, idx) => {
            const active = idx < treeCount
            return (
              <div
                key={idx}
                className={`flex aspect-square items-center justify-center rounded-xl border transition-transform duration-300 hover:scale-110 ${
                  active
                    ? 'border-[#B5F36B]/55 bg-[#B5F36B]/22 text-[#B5F36B] shadow-[0_0_18px_-4px_rgba(181,243,107,0.75)]'
                    : 'border-white/10 bg-white/[0.04] text-white/25'
                }`}
              >
                <TreePine className="h-4.5 w-4.5" />
              </div>
            )
          })}
        </div>

        <div className="rounded-2xl border border-white/12 bg-black/25 px-4 py-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#E9F0E7]/72">Live Total CO₂e Diverted</span>
            <span className="font-mono-tabular font-bold text-[#B5F36B]">
              {impact.totalCo2SavedKg.toFixed(1)} kg
            </span>
          </div>
          <p className="mt-1 text-[10px] text-[#E9F0E7]/55">
            Add a request or mark a batch Recycled to watch the forest expand.
          </p>
        </div>
      </div>
    </div>
  )
}
