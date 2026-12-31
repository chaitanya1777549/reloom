import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Loader2,
  Lock,
  MapPin,
  PackageCheck,
  QrCode,
  Recycle,
  RefreshCw,
  Route,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import {
  STATUS_META,
  STATUS_SEQUENCE,
  type CollectorProfile,
  type PickupRoute,
  type PickupStatus,
  type RecyclableListing,
  type StatusEvent,
} from '../types/reloom'
import { formatDateTime, formatShortDate, type ComputedImpact } from '../lib/analytics'
import { validateTrackingId } from '../lib/validation'
import { MaterialBadge } from './MaterialIcon'
import { TiltCard } from './TiltCard'
import { PRIORITY_DISPATCH_THRESHOLD_KG } from './CorridorLeaderboard'

const STAGE_ICONS = [PackageCheck, Truck, CheckCircle2, Recycle]

export function TrackerSection({
  collector,
  collectorListings,
  eventsByListing,
  trackedListing,
  trackedEvents,
  trackedError,
  trackingBusy,
  lastSyncedAt,
  myListingIds,
  routes,
  impact,
  selectedId,
  onSelectId,
  onLookupById,
  onOpenCollectorAuth,
  isMutating,
  onUpdateStatus,
  onOpenSlip,
  onOpenCertificate,
}: {
  collector: CollectorProfile | null
  collectorListings: RecyclableListing[]
  eventsByListing: Record<string, StatusEvent[]>
  trackedListing: RecyclableListing | null
  trackedEvents: StatusEvent[]
  trackedError: string | null
  trackingBusy: boolean
  lastSyncedAt: string | null
  myListingIds: string[]
  routes: PickupRoute[]
  impact: ComputedImpact
  selectedId: string | null
  onSelectId: (id: string) => void
  onLookupById: (id: string) => Promise<RecyclableListing | null>
  onOpenCollectorAuth: () => void
  isMutating: boolean
  onUpdateStatus: (id: string, nextStatus: PickupStatus) => Promise<boolean>
  onOpenSlip: (listing: RecyclableListing) => void
  onOpenCertificate: (listing: RecyclableListing, events: StatusEvent[]) => void
}) {
  const [tab, setTab] = useState<'tracker' | 'routes'>('tracker')
  const [queueFilter, setQueueFilter] = useState('')
  const [residentInput, setResidentInput] = useState('')
  const [lookupFormatError, setLookupFormatError] = useState<string | null>(null)

  useEffect(() => {
    if (selectedId) setTab('tracker')
  }, [selectedId])

  const filteredQueue = useMemo(() => {
    const q = queueFilter.trim().toLowerCase()
    if (!q) return collectorListings
    return collectorListings.filter(
      (l) =>
        l.id.toLowerCase().includes(q) ||
        l.material_type.toLowerCase().includes(q) ||
        l.user_name.toLowerCase().includes(q) ||
        l.landmark.toLowerCase().includes(q)
    )
  }, [collectorListings, queueFilter])

  const activeListing = useMemo(() => {
    if (collector) {
      if (selectedId) {
        const match = collectorListings.find((l) => l.id === selectedId)
        if (match) return match
      }
      return filteredQueue[0] ?? collectorListings[0] ?? null
    }
    return trackedListing
  }, [collector, selectedId, collectorListings, filteredQueue, trackedListing])

  const activeEvents = activeListing
    ? collector
      ? eventsByListing[activeListing.id] ?? []
      : trackedEvents
    : []

  const activeRoute = activeListing
    ? routes.find((r) => r.locality === activeListing.locality)
    : undefined
  const activeStage = activeListing ? STATUS_META[activeListing.status].stepIndex : 0
  const nextStatus = activeListing ? STATUS_META[activeListing.status].nextStatus : undefined

  const handleResidentLookup = async (e: FormEvent) => {
    e.preventDefault()
    const formatErr = validateTrackingId(residentInput)
    if (formatErr) {
      setLookupFormatError(formatErr)
      return
    }
    setLookupFormatError(null)
    await onLookupById(residentInput)
  }

  return (
    <section
      id="tracker"
      className="eco-grain relative scroll-mt-20 bg-[#102C24] py-20 text-white sm:py-24"
    >
      <div aria-hidden="true" className="bg-forest-grid pointer-events-none absolute inset-0 opacity-45" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64"
        style={{
          background:
            'radial-gradient(ellipse 65% 100% at 50% 0%, rgba(181, 243, 107, 0.1), transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Heading + tab switch */}
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tabular inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#B5F36B]">
              <Route className="h-3.5 w-3.5" />
              {collector ? `Collector Dispatch · ${collector.locality}` : 'Private Tracking & EV Routes'}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-[-0.025em] text-white sm:text-4xl">
              {collector ? `${collector.locality} Collection Queue` : 'Pickup Status Tracker & Vizag Routes'}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#E9F0E7]/78 sm:text-base">
              {collector
                ? `Track assigned listings, mark pickups collected, and confirm recycling at the MRF hub.`
                : 'Residents can track their own request using their exact RLM-7F3K9Q tracking ID without exposing anyone else’s data.'}
            </p>
          </div>

          <div className="inline-flex rounded-2xl border border-white/15 bg-white/5 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setTab('tracker')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                tab === 'tracker'
                  ? 'bg-[#B5F36B] text-[#102C24] shadow-sm'
                  : 'text-[#E9F0E7]/80 hover:text-white'
              }`}
            >
              Status Tracker
            </button>
            <button
              type="button"
              onClick={() => setTab('routes')}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                tab === 'routes'
                  ? 'bg-[#B5F36B] text-[#102C24] shadow-sm'
                  : 'text-[#E9F0E7]/80 hover:text-white'
              }`}
            >
              EV Routes ({routes.length})
            </button>
          </div>
        </div>

        {tab === 'tracker' ? (
          <div className="mt-10 grid gap-6 lg:grid-cols-12">
            {/* Left Panel: Collector Queue OR Resident Exact-ID Lookup */}
            <div className="flex flex-col rounded-3xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-md lg:col-span-4">
              {collector ? (
                <>
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#B5F36B]">
                      <ShieldCheck className="h-4 w-4" />
                      {collector.locality} Queue
                    </span>
                    <span className="font-mono-tabular text-[#E9F0E7]/65">
                      {collectorListings.length} total
                    </span>
                  </div>
                  <label className="relative">
                    <span className="sr-only">Search pickup queue</span>
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#E9F0E7]/50" />
                    <input
                      type="text"
                      value={queueFilter}
                      onChange={(e) => setQueueFilter(e.target.value)}
                      placeholder="Filter ID, material, landmark..."
                      className="w-full rounded-2xl border border-white/12 bg-black/25 py-2.5 pr-3 pl-9 font-mono-tabular text-xs text-white placeholder:text-[#E9F0E7]/45 focus:border-[#B5F36B]/55 focus:outline-none"
                    />
                  </label>

                  <div className="mt-3 max-h-[440px] space-y-2 overflow-y-auto pr-1">
                    {filteredQueue.length === 0 ? (
                      <p className="py-10 text-center text-xs text-[#E9F0E7]/60">
                        No requests in {collector.locality} match.
                      </p>
                    ) : (
                      filteredQueue.map((item) => {
                        const isSelected = activeListing?.id === item.id
                        const stMeta = STATUS_META[item.status]
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onSelectId(item.id)}
                            className={`w-full rounded-2xl border p-3.5 text-left transition-all ${
                              isSelected
                                ? 'border-[#B5F36B]/60 bg-[#B5F36B]/12 shadow-[0_0_24px_-12px_rgba(181,243,107,0.65)]'
                                : 'border-white/8 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.06]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono-tabular text-xs font-bold text-[#B5F36B]">
                                {item.id}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${stMeta.bg} ${stMeta.text} ${stMeta.border}`}
                              >
                                {item.status}
                              </span>
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-white">
                                {item.material_type} · {item.estimated_weight_kg.toFixed(1)} kg
                              </span>
                              <span className="truncate text-[#E9F0E7]/65">{item.user_name}</span>
                            </div>
                          </button>
                        )
                      })
                    )}
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col justify-between gap-5">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#B5F36B]/30 bg-[#B5F36B]/10 px-2.5 py-1 text-[11px] font-semibold text-[#B5F36B]">
                      <Lock className="h-3 w-3" />
                      Resident Private Lookup
                    </div>
                    <h3 className="font-display mt-3 text-lg font-bold text-white">
                      Track Your Request by ID
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#E9F0E7]/72">
                      Enter the unique tracking ID issued on your RELOOM confirmation receipt or
                      QR slip. Other residents&apos; listings remain hidden.
                    </p>

                    <form onSubmit={handleResidentLookup} noValidate className="mt-4 space-y-2.5">
                      <div className="relative">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#E9F0E7]/50" />
                        <input
                          type="text"
                          aria-invalid={Boolean(lookupFormatError || trackedError)}
                          value={residentInput}
                          onChange={(e) => {
                            setResidentInput(e.target.value.toUpperCase())
                            if (lookupFormatError) setLookupFormatError(null)
                          }}
                          placeholder="Enter ID (e.g. RLM-7F3K9Q)"
                          className={`w-full rounded-2xl border bg-black/30 py-2.5 pr-3 pl-9 font-mono-tabular text-xs tracking-wider text-white placeholder:text-[#E9F0E7]/45 focus:outline-none ${
                            lookupFormatError || trackedError
                              ? 'border-rose-400 focus:border-rose-400'
                              : 'border-white/15 focus:border-[#B5F36B]'
                          }`}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={trackingBusy}
                        className="btn-magnetic flex w-full items-center justify-center gap-2 rounded-xl bg-[#B5F36B] px-4 py-2.5 text-xs font-bold text-[#102C24] disabled:opacity-60"
                      >
                        {trackingBusy ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            Checking Postgres...
                          </>
                        ) : (
                          'Check Live Status'
                        )}
                      </button>
                    </form>

                    {(lookupFormatError || trackedError) && (
                      <div role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{lookupFormatError || trackedError}</span>
                      </div>
                    )}

                    {myListingIds.length > 0 && (
                      <div className="mt-4 border-t border-white/10 pt-4">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E9F0E7]/60">
                          Saved IDs on This Device
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {myListingIds.map((id) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => {
                                setResidentInput(id)
                                void onLookupById(id)
                              }}
                              className={`rounded-lg border px-2.5 py-1 font-mono-tabular text-[11px] font-semibold transition ${
                                activeListing?.id === id
                                  ? 'border-[#B5F36B] bg-[#B5F36B]/20 text-[#B5F36B]'
                                  : 'border-white/15 bg-white/5 text-white hover:border-[#B5F36B]/45'
                              }`}
                            >
                              {id}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-black/20 p-3.5 text-xs">
                    <p className="font-semibold text-white">Are you a Vizag collector?</p>
                    <p className="mt-1 text-[11px] text-[#E9F0E7]/68">
                      Verify your assigned locality &amp; Collector ID to view your neighborhood
                      queue and update pickup statuses.
                    </p>
                    <button
                      type="button"
                      onClick={onOpenCollectorAuth}
                      className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[#B5F36B] hover:underline"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Collector Sign In →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Right Active Tracking Stage */}
            <div className="lg:col-span-8">
              {!activeListing ? (
                <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-[#0B211A]/55 p-10 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B5F36B]/12 text-[#B5F36B]">
                    <PackageCheck className="h-7 w-7" />
                  </span>
                  <h3 className="font-display mt-4 text-xl font-bold text-white">
                    {collector
                      ? `No requests yet in ${collector.locality}`
                      : 'Enter your Request ID to view live progress'}
                  </h3>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-[#E9F0E7]/68">
                    {collector
                      ? 'Once households in your assigned neighborhood submit pickups, they will appear here automatically.'
                      : 'Schedule a collection above to receive a unique tracking code (e.g., RLM-7F3K9Q) and scannable QR receipt, or sign in as a collector to view your neighborhood queue.'}
                  </p>
                </div>
              ) : (
                <motion.div
                  key={activeListing.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-3xl border border-[#B5F36B]/20 bg-[#0B211A]/90 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono-tabular text-2xl font-bold text-[#B5F36B]">
                          {activeListing.id}
                        </span>
                        <MaterialBadge material={activeListing.material_type} dark />
                      </div>
                      <p className="mt-2 text-sm text-[#E9F0E7]/85">
                        {activeListing.user_name} ·{' '}
                        <strong className="text-white">
                          {activeListing.estimated_weight_kg.toFixed(1)} kg
                        </strong>{' '}
                        · {activeListing.locality} ({formatShortDate(activeListing.pickup_date)},{' '}
                        {activeListing.time_window})
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!collector && (
                        <button
                          type="button"
                          onClick={() => void onLookupById(activeListing.id)}
                          disabled={trackingBusy}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#B5F36B]/30 bg-[#B5F36B]/10 px-3 py-2 text-xs font-semibold text-[#B5F36B] transition hover:bg-[#B5F36B]/20 disabled:opacity-60"
                          title={lastSyncedAt ? `Auto-syncing live · Last checked ${lastSyncedAt}` : 'Refresh live status from Postgres'}
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${trackingBusy ? 'animate-spin' : ''}`} />
                          {lastSyncedAt ? `Synced ${lastSyncedAt}` : 'Refresh'}
                        </button>
                      )}
                      {activeListing.status === 'Recycled' && (
                        <button
                          type="button"
                          onClick={() => onOpenCertificate(activeListing, activeEvents)}
                          className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-[#B5F36B] px-3.5 py-2 text-xs font-bold text-[#102C24] hover:bg-[#c5fa82]"
                        >
                          <Award className="h-4 w-4" />
                          Certificate
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenSlip(activeListing)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#B5F36B]/50 hover:bg-white/12"
                      >
                        <QrCode className="h-4 w-4 text-[#B5F36B]" />
                        QR Slip
                      </button>
                    </div>
                  </div>

                  {/* 4-Stage Progress Pipeline */}
                  <div className="mt-7">
                    <div className="relative grid grid-cols-2 gap-4 sm:grid-cols-4">
                      <div
                        aria-hidden="true"
                        className="absolute top-6 right-[12%] left-[12%] hidden h-1 rounded-full bg-white/12 sm:block"
                      >
                        <motion.div
                          initial={false}
                          animate={{ width: `${(activeStage / 3) * 100}%` }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full rounded-full bg-[#B5F36B] shadow-[0_0_16px_rgba(181,243,107,0.85)]"
                        />
                      </div>

                      {STATUS_SEQUENCE.map((stage, idx) => {
                        const done = idx < activeStage
                        const current = idx === activeStage
                        const Icon = STAGE_ICONS[idx]
                        return (
                          <div key={stage} className="relative flex flex-col items-center text-center">
                            <div
                              className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl border transition-all duration-300 ${
                                current
                                  ? 'border-[#B5F36B] bg-[#B5F36B] text-[#102C24] shadow-[0_0_30px_-4px_rgba(181,243,107,0.85)]'
                                  : done
                                    ? 'border-[#B5F36B]/60 bg-[#174B37] text-[#B5F36B]'
                                    : 'border-white/15 bg-white/5 text-white/40'
                              }`}
                            >
                              {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                            </div>
                            <p
                              className={`mt-2.5 text-xs font-bold ${
                                current
                                  ? 'text-[#B5F36B]'
                                  : done
                                    ? 'text-white'
                                    : 'text-[#E9F0E7]/45'
                              }`}
                            >
                              {stage}
                            </p>
                            <p className="mt-0.5 text-[10px] text-[#E9F0E7]/55">
                              {current ? 'Current Stage' : done ? 'Verified' : 'Upcoming'}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Verified Collector Status Controls OR Read-Only Notice */}
                  {collector ? (
                    <div className="mt-7 rounded-2xl border border-[#B5F36B]/30 bg-[#174B37]/42 p-4 sm:p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-start gap-2.5">
                          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#B5F36B]" />
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-[#B5F36B]">
                              Verified Collector · {collector.id} ({collector.locality})
                            </p>
                            <p className="mt-0.5 text-xs text-[#E9F0E7]/80">
                              Status updates verify your Collector ID and locality inside Postgres.
                            </p>
                          </div>
                        </div>

                        {nextStatus ? (
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => onUpdateStatus(activeListing.id, nextStatus)}
                            className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-[#B5F36B] px-4 py-2 text-xs font-bold text-[#102C24] disabled:opacity-60"
                          >
                            {isMutating ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <ArrowRight className="h-3.5 w-3.5" />
                            )}
                            Advance → {nextStatus}
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#B5F36B]/40 bg-[#B5F36B]/15 px-3 py-1.5 text-xs font-bold text-[#B5F36B]">
                            <CheckCircle2 className="h-4 w-4" />
                            Completed Lifecycle
                          </span>
                        )}
                      </div>

                      <div className="mt-3.5 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                        <span className="self-center text-[11px] text-[#E9F0E7]/60">Set stage:</span>
                        {STATUS_SEQUENCE.map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={isMutating || st === activeListing.status}
                            onClick={() => onUpdateStatus(activeListing.id, st)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                              st === activeListing.status
                                ? 'border-[#B5F36B] bg-[#B5F36B]/20 text-[#B5F36B]'
                                : 'border-white/15 bg-white/5 text-[#E9F0E7]/85 hover:border-[#B5F36B]/40'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3.5 text-xs">
                      <span className="flex items-center gap-2 text-[#E9F0E7]/78">
                        <Lock className="h-4 w-4 shrink-0 text-[#B5F36B]" />
                        Read-only Resident View. Only the verified {activeListing.locality} collector can update status.
                      </span>
                      <button
                        type="button"
                        onClick={onOpenCollectorAuth}
                        className="font-semibold text-[#B5F36B] hover:underline"
                      >
                        Verify Collector →
                      </button>
                    </div>
                  )}

                  {/* Hub & Status History */}
                  <div className="mt-6 grid gap-4 md:grid-cols-12">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:col-span-5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#B5F36B]">
                        Assigned Hub &amp; Route
                      </p>
                      {activeRoute ? (
                        <div className="mt-2.5 space-y-2 text-xs">
                          <p className="font-display text-base font-bold text-white">
                            {activeRoute.hub_name}
                          </p>
                          <p className="flex items-center gap-1.5 text-[#E9F0E7]/78">
                            <Truck className="h-3.5 w-3.5 text-[#B5F36B]" />
                            {activeRoute.collector_team} ({activeRoute.vehicle_code})
                          </p>
                          <p className="flex items-center gap-1.5 text-[#E9F0E7]/78">
                            <Clock className="h-3.5 w-3.5 text-[#B5F36B]" />
                            {activeRoute.primary_window} · {activeRoute.pickup_days}
                          </p>
                          <p className="flex items-center gap-1.5 text-[#E9F0E7]/65">
                            <MapPin className="h-3.5 w-3.5" />
                            {activeRoute.zone} · {activeRoute.lat.toFixed(3)}°N,{' '}
                            {activeRoute.lng.toFixed(3)}°E
                          </p>
                        </div>
                      ) : (
                        <p className="mt-2 text-xs text-[#E9F0E7]/60">Route pending assignment.</p>
                      )}
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 md:col-span-7">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#B5F36B]">
                        Database Status History ({activeEvents.length})
                      </p>
                      <div className="mt-3 max-h-40 space-y-2.5 overflow-y-auto pr-1">
                        {activeEvents.map((evt) => (
                          <div
                            key={evt.id}
                            className="flex items-start gap-2.5 border-l-2 border-[#B5F36B]/40 pl-3 text-xs"
                          >
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-white">{evt.status}</span>
                                <span className="font-mono-tabular text-[10px] text-[#E9F0E7]/55">
                                  {formatDateTime(evt.created_at)}
                                </span>
                              </div>
                              <p className="mt-0.5 text-[11px] text-[#E9F0E7]/72">
                                {evt.note}{' '}
                                <span className="text-[#B5F36B]/75">({evt.actor_role})</span>
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        ) : (
          /* Public Vizag EV Route Schedule (aggregate load only — no private listings) */
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {routes.map((route) => {
              const agg = impact.localityBreakdown.find((l) => l.locality === route.locality)
              const activeLoad = agg?.activeWeightKg ?? 0
              const count = agg?.count ?? 0
              const loadPct = agg?.capacityPct ?? 0
              const badgeColor =
                route.active_status === 'En Route'
                  ? 'bg-[#B5F36B]/18 text-[#B5F36B] border-[#B5F36B]/40'
                  : route.active_status === 'High Demand'
                    ? 'bg-amber-400/18 text-amber-200 border-amber-300/40'
                    : 'bg-teal-400/18 text-teal-200 border-teal-300/35'

              return (
                <TiltCard
                  key={route.id}
                  maxTilt={5}
                  glareColor="rgba(181, 243, 107, 0.16)"
                  className="flex flex-col rounded-3xl border border-white/12 bg-[#0B211A]/85 p-5 shadow-xl backdrop-blur-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] font-bold text-[#B5F36B]">
                      {route.vehicle_code}
                    </span>
                    <div className="flex flex-wrap justify-end gap-1">
                      {activeLoad >= PRIORITY_DISPATCH_THRESHOLD_KG && (
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-300/60 bg-amber-400/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-200">
                          <Flame className="h-2.5 w-2.5" />
                          Priority
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badgeColor}`}
                      >
                        {route.active_status}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-display mt-3 text-lg font-bold text-white">
                    {route.locality}
                  </h3>
                  <p className="text-xs text-[#E9F0E7]/65">
                    {route.hub_name} · {route.zone}
                  </p>

                  <div className="mt-4 space-y-1.5 rounded-2xl bg-black/25 p-3 text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#E9F0E7]/60">Primary</span>
                      <span className="font-mono-tabular text-white">{route.primary_window}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-[#E9F0E7]/60">Backup</span>
                      <span className="font-mono-tabular text-[#E9F0E7]/85">
                        {route.backup_window}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2 border-t border-white/10 pt-1.5">
                      <span className="text-[#E9F0E7]/60">Days</span>
                      <span className="text-[#B5F36B]">{route.pickup_days}</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#E9F0E7]/70">
                        Active load ({count} batches)
                      </span>
                      <span className="font-mono-tabular font-semibold text-white">
                        {activeLoad.toFixed(1)} kg
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-[#B5F36B] transition-all duration-500"
                        style={{ width: `${Math.max(8, loadPct)}%` }}
                      />
                    </div>
                  </div>

                  {!collector && (
                    <a
                      href="#schedule"
                      className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/6 px-3 py-2 text-xs font-semibold text-white transition hover:border-[#B5F36B]/50 hover:bg-[#B5F36B] hover:text-[#102C24]"
                    >
                      Book This Slot
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </TiltCard>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
