import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Download,
  Leaf,
  Lock,
  LogOut,
  MapPin,
  QrCode,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react'
import {
  MATERIAL_META,
  MATERIAL_TYPES,
  STATUS_META,
  STATUS_SEQUENCE,
  type CollectorProfile,
  type MaterialType,
  type PickupStatus,
  type RecyclableListing,
} from '../types/reloom'
import { formatShortDate, type ComputedImpact } from '../lib/analytics'
import { TiltCard } from './TiltCard'
import { MaterialBadge } from './MaterialIcon'
import { PublicExplorer } from './PublicExplorer'
import type { PickupRoute } from '../types/reloom'

type SortKey = 'newest' | 'weight_desc' | 'co2_desc'

function csvEscape(val: string | number): string {
  const s = String(val ?? '')
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function downloadCollectorCsv(locality: string, rows: RecyclableListing[]) {
  const headers = [
    'ID',
    'Resident',
    'Material',
    'Weight (kg)',
    'CO2 Saved (kg)',
    'Locality',
    'Landmark',
    'Pickup Date',
    'Time Window',
    'Status',
    'Condition Note',
  ]
  const lines = [
    headers.map(csvEscape).join(','),
    ...rows.map((r) =>
      [
        r.id,
        r.user_name,
        r.material_type,
        r.estimated_weight_kg.toFixed(2),
        r.co2_saved_kg.toFixed(2),
        r.locality,
        r.landmark,
        r.pickup_date,
        r.time_window,
        r.status,
        r.condition_note,
      ]
        .map(csvEscape)
        .join(',')
    ),
  ]
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `reloom-${locality.toLowerCase().replace(/\s+/g, '-')}-manifest.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function MarketplaceSection({
  collector,
  routes,
  listings,
  impact,
  loading,
  error,
  isMutating,
  compareIds,
  onOpenCollectorAuth,
  onSignOutCollector,
  onToggleCompare,
  onOpenCompare,
  onClearCompare,
  onOpenSlip,
  onJumpToTrack,
  onUpdateStatus,
  onDeleteListing,
  onLimitToast,
  onRetry,
}: {
  collector: CollectorProfile | null
  routes: PickupRoute[]
  listings: RecyclableListing[]
  impact: ComputedImpact
  loading: boolean
  error: string | null
  isMutating: boolean
  compareIds: string[]
  onOpenCollectorAuth: () => void
  onSignOutCollector: () => void
  onToggleCompare: (id: string) => void
  onOpenCompare: () => void
  onClearCompare: () => void
  onOpenSlip: (listing: RecyclableListing) => void
  onJumpToTrack: (id: string) => void
  onUpdateStatus: (id: string, nextStatus: PickupStatus) => Promise<boolean>
  onDeleteListing: (id: string) => void
  onLimitToast: (msg: string) => void
  onRetry: () => void
}) {
  const [query, setQuery] = useState('')
  const [materialFilter, setMaterialFilter] = useState<'All' | MaterialType>('All')
  const [statusFilter, setStatusFilter] = useState<'All' | PickupStatus>('All')
  const [sortBy, setSortBy] = useState<SortKey>('newest')

  const hasFilters =
    query.trim() !== '' || materialFilter !== 'All' || statusFilter !== 'All'

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = listings.filter((item) => {
      if (materialFilter !== 'All' && item.material_type !== materialFilter) return false
      if (statusFilter !== 'All' && item.status !== statusFilter) return false
      if (!q) return true
      return (
        item.id.toLowerCase().includes(q) ||
        item.material_type.toLowerCase().includes(q) ||
        item.user_name.toLowerCase().includes(q) ||
        item.landmark.toLowerCase().includes(q) ||
        item.condition_note.toLowerCase().includes(q)
      )
    })

    return [...base].sort((a, b) => {
      if (sortBy === 'weight_desc') return b.estimated_weight_kg - a.estimated_weight_kg
      if (sortBy === 'co2_desc') return b.co2_saved_kg - a.co2_saved_kg
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })
  }, [listings, query, materialFilter, statusFilter, sortBy])

  const resetFilters = () => {
    setQuery('')
    setMaterialFilter('All')
    setStatusFilter('All')
    setSortBy('newest')
  }

  return (
    <section
      id="explore"
      className="bg-eco-grid relative scroll-mt-20 bg-[#F7F5EF] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-5 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono-tabular inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#174B37]">
              <Sparkles className="h-3.5 w-3.5" />
              {collector ? `Collector Feed · ${collector.locality}` : 'Protected Listings Vault'}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-[-0.025em] text-[#102C24] sm:text-4xl">
              {collector ? `${collector.locality} Pickup Listings` : 'Privacy-First Recyclables Feed'}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#56645C] sm:text-base">
              {collector
                ? `Verified as ${collector.full_name} (${collector.id}). Showing only requests assigned to your neighborhood hub.`
                : 'Individual household addresses and pickup notes are never exposed publicly. Verify with your Collector ID and assigned locality to inspect listings.'}
            </p>
          </div>

          {collector ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#174B37]/20 bg-[#E9F0E7] px-3.5 py-2 font-mono-tabular text-xs font-semibold text-[#102C24]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#174B37]" />
                {filtered.length} / {listings.length} in {collector.locality}
              </span>
              <button
                type="button"
                disabled={filtered.length === 0}
                onClick={() => downloadCollectorCsv(collector.locality, filtered)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#174B37]/25 bg-[#102C24] px-3.5 py-2 text-xs font-semibold text-[#B5F36B] transition hover:bg-[#174B37] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
              <button
                type="button"
                onClick={onSignOutCollector}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#102C24]/15 bg-white px-3 py-2 text-xs font-semibold text-[#202923] transition hover:bg-[#E9F0E7]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Lock Feed
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenCollectorAuth}
              className="btn-magnetic inline-flex items-center gap-2 rounded-2xl bg-[#102C24] px-5 py-3 text-sm font-bold text-[#B5F36B] shadow-lg hover:bg-[#174B37]"
            >
              <Lock className="h-4 w-4" />
              Collector Sign In
            </button>
          )}
        </motion.div>

        {/* Unverified Visitor View: Locked Access Vault + Public Aggregate Streams */}
        {!collector ? (
          <div className="mt-8 space-y-6">
            <TiltCard
              maxTilt={3}
              glareColor="rgba(181, 243, 107, 0.14)"
              className="overflow-hidden rounded-[28px] border border-[#B5F36B]/25 bg-[#102C24] text-white shadow-[0_28px_65px_-28px_rgba(16,44,36,0.52)]"
            >
              <div className="bg-forest-grid grid items-center gap-8 p-7 sm:p-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#B5F36B]/35 bg-[#B5F36B]/12 px-3 py-1 font-mono-tabular text-[11px] font-semibold text-[#B5F36B]">
                    <Lock className="h-3.5 w-3.5" />
                    RLS ENFORCED · COLLECTOR ID REQUIRED
                  </span>
                  <h3 className="font-display mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    Listings are restricted to verified neighborhood collectors.
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#E9F0E7]/78">
                    Every pickup request contains household landmarks and collection notes. To
                    protect resident privacy, Postgres blocks public reads on the listings table.
                    Only collectors who verify both their <strong>assigned locality</strong> and{' '}
                    <strong>Collector ID</strong> can access requests in their zone.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onOpenCollectorAuth}
                      className="btn-magnetic inline-flex items-center gap-2 rounded-2xl bg-[#B5F36B] px-5 py-3 text-sm font-bold text-[#102C24] hover:bg-[#c5fa82]"
                    >
                      <ShieldCheck className="h-4.5 w-4.5" />
                      Verify Collector ID
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <a
                      href="#tracker"
                      className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/8 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#B5F36B]/45 hover:bg-white/14"
                    >
                      Track My Request ID
                    </a>
                    <a
                      href="#schedule"
                      className="inline-flex items-center gap-1.5 px-2 py-2 text-sm font-medium text-[#B5F36B] hover:underline"
                    >
                      Schedule a Pickup →
                    </a>
                  </div>
                </div>

                {/* Live non-PII aggregate summary */}
                <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                  <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-4">
                    <p className="text-[11px] uppercase tracking-wide text-[#E9F0E7]/65">
                      Protected Batches
                    </p>
                    <p className="font-mono-tabular mt-1 text-3xl font-bold text-[#B5F36B]">
                      {loading ? '—' : impact.totalListings}
                    </p>
                    <p className="mt-1 text-[11px] text-[#E9F0E7]/60">Across 8 Vizag hubs</p>
                  </div>
                  <div className="rounded-2xl border border-white/12 bg-white/[0.05] p-4">
                    <p className="text-[11px] uppercase tracking-wide text-[#E9F0E7]/65">
                      Active Pickups
                    </p>
                    <p className="font-mono-tabular mt-1 text-3xl font-bold text-white">
                      {loading ? '—' : impact.activeCount}
                    </p>
                    <p className="mt-1 text-[11px] text-[#E9F0E7]/60">Awaiting collector action</p>
                  </div>
                  <div className="col-span-2 rounded-2xl border border-white/12 bg-black/25 p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#E9F0E7]/75">Public Aggregate Weight</span>
                      <span className="font-mono-tabular font-bold text-[#B5F36B]">
                        {loading ? '—' : `${impact.totalListedWeightKg.toFixed(1)} kg`}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#E9F0E7]/60">
                      Zero household names, landmarks, or request notes exposed to unverified visitors.
                    </p>
                  </div>
                </div>
              </div>
            </TiltCard>

            {/* Public Aggregate Stream Cards (no individual rows!) */}
            {error ? (
              <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center">
                <p className="font-semibold text-rose-900">{error}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-3 rounded-xl bg-[#102C24] px-4 py-2 text-xs font-semibold text-[#B5F36B]"
                >
                  Retry
                </button>
              </div>
            ) : (
              <PublicExplorer
                routes={routes}
                impact={impact}
                onLimitToast={onLimitToast}
              />
            )}
          </div>
        ) : (
          /* Verified Collector View: Full Scoped Marketplace */
          <>
            {/* Search & Filter Command Bar */}
            <div className="mt-8 rounded-3xl border border-[#102C24]/10 bg-white/90 p-4 shadow-[0_14px_40px_-24px_rgba(16,44,36,0.22)] backdrop-blur-md sm:p-5">
              <div className="grid gap-3 md:grid-cols-12">
                <label className="relative md:col-span-6">
                  <span className="sr-only">Search assigned locality listings</span>
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-[#56645C]" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Search ID, resident, landmark in ${collector.locality}...`}
                    className="w-full rounded-2xl border border-[#102C24]/12 bg-[#F7F5EF]/70 py-2.5 pr-4 pl-10 text-sm text-[#102C24] placeholder:text-[#56645C]/75 transition focus:border-[#174B37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/50"
                  />
                </label>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'All' | PickupStatus)}
                  aria-label="Filter by pickup status"
                  className="rounded-2xl border border-[#102C24]/12 bg-[#F7F5EF]/70 px-3.5 py-2.5 text-sm font-medium text-[#102C24] transition focus:border-[#174B37] focus:bg-white focus:outline-none md:col-span-3"
                >
                  <option value="All">All Statuses</option>
                  {STATUS_SEQUENCE.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  aria-label="Sort listings"
                  className="rounded-2xl border border-[#102C24]/12 bg-[#F7F5EF]/70 px-3.5 py-2.5 text-sm font-medium text-[#102C24] transition focus:border-[#174B37] focus:bg-white focus:outline-none md:col-span-3"
                >
                  <option value="newest">Sort: Newest</option>
                  <option value="weight_desc">Sort: Heaviest</option>
                  <option value="co2_desc">Sort: CO₂ Impact</option>
                </select>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#102C24]/8 pt-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMaterialFilter('All')}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      materialFilter === 'All'
                        ? 'border-[#102C24] bg-[#102C24] text-[#B5F36B]'
                        : 'border-[#102C24]/12 bg-[#F7F5EF] text-[#202923] hover:border-[#174B37]/40'
                    }`}
                  >
                    All Streams
                  </button>
                  {MATERIAL_TYPES.map((mat) => {
                    const active = materialFilter === mat
                    const meta = MATERIAL_META[mat]
                    return (
                      <button
                        key={mat}
                        type="button"
                        onClick={() => setMaterialFilter(active ? 'All' : mat)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'border-[#102C24] bg-[#102C24] text-white shadow-sm'
                            : 'border-[#102C24]/12 bg-white text-[#202923] hover:bg-[#E9F0E7]/65'
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: meta.color }}
                        />
                        {mat}
                      </button>
                    )
                  })}
                </div>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-[#174B37] transition hover:bg-[#E9F0E7]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            {compareIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B5F36B]/40 bg-[#102C24] px-5 py-3.5 text-white shadow-xl"
              >
                <div className="flex items-center gap-3 text-sm">
                  <Scale className="h-4.5 w-4.5 text-[#B5F36B]" />
                  <span>
                    <strong className="font-mono-tabular text-[#B5F36B]">
                      {compareIds.length} / 3
                    </strong>{' '}
                    selected ({compareIds.join(', ')})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClearCompare}
                    className="rounded-xl px-3 py-1.5 text-xs font-medium text-[#E9F0E7]/80 hover:bg-white/10"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCompare}
                    disabled={compareIds.length < 2}
                    className="btn-magnetic rounded-xl bg-[#B5F36B] px-4 py-1.5 text-xs font-bold text-[#102C24] disabled:opacity-50"
                  >
                    Compare Now
                  </button>
                </div>
              </motion.div>
            )}

            {filtered.length === 0 ? (
              <div className="mt-8 rounded-3xl border border-dashed border-[#102C24]/20 bg-white/80 p-12 text-center">
                <p className="font-display text-xl font-bold text-[#102C24]">
                  No listings match in {collector.locality}
                </p>
                <p className="mt-2 text-sm text-[#56645C]">
                  Try clearing filters or wait for residents in this neighborhood to submit requests.
                </p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 rounded-xl bg-[#102C24] px-4 py-2 text-sm font-semibold text-[#B5F36B]"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((item, idx) => {
                  const sMeta = STATUS_META[item.status]
                  const mMeta = MATERIAL_META[item.material_type]
                  const isSelected = compareIds.includes(item.id)
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        duration: 0.32,
                        delay: Math.min((idx % 3) * 0.04, 0.12),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <TiltCard
                        maxTilt={4.5}
                        glareColor={`${mMeta.color}26`}
                        className={`group flex h-full flex-col overflow-hidden rounded-3xl border bg-white shadow-[0_14px_38px_-22px_rgba(16,44,36,0.22)] transition-colors ${
                          isSelected
                            ? 'border-[#174B37] ring-2 ring-[#B5F36B]'
                            : 'border-[#102C24]/10 hover:border-[#174B37]/35'
                        }`}
                      >
                        <div className="h-1.5 w-full" style={{ backgroundColor: mMeta.color }} />

                        <div className="flex flex-1 flex-col p-5 sm:p-6">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono-tabular rounded-lg bg-[#F7F5EF] px-2.5 py-1 text-xs font-bold text-[#102C24]">
                              {item.id}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${sMeta.bg} ${sMeta.text} ${sMeta.border}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${sMeta.dot}`} />
                              {item.status}
                            </span>
                          </div>

                          <div className="mt-4 flex items-end justify-between gap-3">
                            <div>
                              <MaterialBadge material={item.material_type} />
                              <p className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[#102C24]">
                                {item.estimated_weight_kg.toFixed(1)}{' '}
                                <span className="text-base font-medium text-[#56645C]">kg</span>
                              </p>
                              <p className="text-xs font-medium text-[#202923]">{item.user_name}</p>
                            </div>
                            <div className="rounded-2xl bg-[#E9F0E7]/75 px-3 py-2 text-right">
                              <p className="flex items-center justify-end gap-1 text-[10px] font-semibold uppercase tracking-wide text-[#174B37]">
                                <Leaf className="h-3 w-3" />
                                CO₂ Saved
                              </p>
                              <p className="font-mono-tabular text-sm font-bold text-[#102C24]">
                                {item.co2_saved_kg.toFixed(1)} kg
                              </p>
                            </div>
                          </div>

                          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#56645C]">
                            {item.condition_note || mMeta.description}
                          </p>

                          <div className="mt-4 space-y-1.5 rounded-2xl border border-[#102C24]/6 bg-[#F7F5EF]/80 p-3 text-xs text-[#202923]">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#174B37]" />
                              <span className="font-semibold">{item.locality}</span>
                              {item.landmark && (
                                <span className="truncate text-[#56645C]">· {item.landmark}</span>
                              )}
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[#56645C]">
                              <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5 text-[#174B37]" />
                                {formatShortDate(item.pickup_date)}
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px]">
                                <Clock className="h-3 w-3" />
                                {item.time_window}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 flex items-center gap-1.5">
                            {STATUS_SEQUENCE.map((st, stepIdx) => (
                              <span
                                key={st}
                                className={`h-1.5 flex-1 rounded-full ${
                                  stepIdx <= sMeta.stepIndex
                                    ? sMeta.stepIndex === 3
                                      ? 'bg-[#B5F36B]'
                                      : 'bg-[#174B37]'
                                    : 'bg-[#E9F0E7]'
                                }`}
                              />
                            ))}
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#102C24]/8 pt-3.5">
                            <button
                              type="button"
                              onClick={() => onToggleCompare(item.id)}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition ${
                                isSelected
                                  ? 'bg-[#102C24] text-[#B5F36B]'
                                  : 'bg-[#F7F5EF] text-[#202923] hover:bg-[#E9F0E7]'
                              }`}
                            >
                              {isSelected ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Scale className="h-3.5 w-3.5" />
                              )}
                              {isSelected ? 'Added' : 'Compare'}
                            </button>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onOpenSlip(item)}
                                className="inline-flex items-center justify-center rounded-xl border border-[#102C24]/12 p-1.5 text-[#174B37] transition hover:bg-[#E9F0E7]"
                                title="View QR Pickup Slip"
                                aria-label={`View QR pickup slip for ${item.id}`}
                              >
                                <QrCode className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteListing(item.id)}
                                className="inline-flex items-center justify-center rounded-xl border border-rose-200 p-1.5 text-rose-600 transition hover:bg-rose-50"
                                title="Remove listing"
                                aria-label={`Delete ${item.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                              {sMeta.nextStatus ? (
                                <button
                                  type="button"
                                  disabled={isMutating}
                                  onClick={() => void onUpdateStatus(item.id, sMeta.nextStatus!)}
                                  className="inline-flex items-center gap-1 rounded-xl bg-[#102C24] px-3 py-1.5 text-xs font-semibold text-[#B5F36B] transition hover:bg-[#174B37] disabled:opacity-55"
                                >
                                  {sMeta.actionLabel}
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onJumpToTrack(item.id)}
                                  className="inline-flex items-center gap-1 rounded-xl bg-[#E9F0E7] px-3 py-1.5 text-xs font-semibold text-[#174B37] transition hover:bg-[#d8e6d5]"
                                >
                                  History
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </TiltCard>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
