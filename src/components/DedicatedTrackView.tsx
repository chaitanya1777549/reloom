import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Leaf,
  Loader2,
  MapPin,
  PackageCheck,
  QrCode,
  Recycle,
  RefreshCw,
  Truck,
} from 'lucide-react'
import {
  STATUS_META,
  STATUS_SEQUENCE,
  type PickupRoute,
  type RecyclableListing,
  type StatusEvent,
} from '../types/reloom'
import { formatDateTime, formatShortDate } from '../lib/analytics'
import { MaterialBadge, ReloomLogo } from './MaterialIcon'
import { buildTrackUrl } from './CertificateModal'

const STAGE_ICONS = [PackageCheck, Truck, CheckCircle2, Recycle]

export function DedicatedTrackView({
  requestedId,
  listing,
  events,
  route,
  error,
  busy,
  lastSyncedAt,
  onRefresh,
  onOpenSlip,
  onOpenCertificate,
  onExitToHome,
}: {
  requestedId: string
  listing: RecyclableListing | null
  events: StatusEvent[]
  route?: PickupRoute
  error: string | null
  busy: boolean
  lastSyncedAt: string | null
  onRefresh: () => void
  onOpenSlip: (listing: RecyclableListing) => void
  onOpenCertificate: (listing: RecyclableListing, events: StatusEvent[]) => void
  onExitToHome: () => void
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildTrackUrl(listing?.id ?? requestedId))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const activeStage = listing ? STATUS_META[listing.status].stepIndex : 0

  return (
    <div className="no-print eco-grain relative min-h-screen overflow-hidden bg-[#0B2019] px-4 py-8 text-white sm:px-6 sm:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(181, 243, 107, 0.14), transparent 65%), linear-gradient(180deg, #071611 0%, #102C24 100%)',
        }}
      />
      <div aria-hidden="true" className="bg-forest-grid pointer-events-none absolute inset-0 opacity-45" />

      <div className="no-print relative mx-auto max-w-3xl">
        {/* Compact standalone top bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExitToHome}
            className="group inline-flex items-center focus-visible:rounded-xl"
          >
            <ReloomLogo light />
          </button>

          <button
            type="button"
            onClick={onExitToHome}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-[#E9F0E7] transition hover:border-[#B5F36B]/50 hover:text-[#B5F36B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Open Full RELOOM Site
          </button>
        </div>

        {/* Loading State */}
        {busy && !listing && !error ? (
          <div className="rounded-3xl border border-[#B5F36B]/20 bg-[#0B211A]/90 p-10 text-center shadow-2xl backdrop-blur-xl">
            <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#B5F36B]" />
            <p className="font-display mt-4 text-xl font-bold text-white">
              Fetching live status for {requestedId}...
            </p>
            <p className="mt-1.5 text-xs text-[#E9F0E7]/68">
              Querying Supabase Postgres directly — no ID entry needed.
            </p>
          </div>
        ) : error && !listing ? (
          <div className="rounded-3xl border border-rose-400/35 bg-[#0B211A]/92 p-10 text-center shadow-2xl backdrop-blur-xl">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300">
              <AlertCircle className="h-7 w-7" />
            </span>
            <h1 className="font-display mt-4 text-2xl font-bold text-white">
              Tracking record unavailable
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-rose-200">{error}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onRefresh}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/18"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Lookup
              </button>
              <button
                type="button"
                onClick={onExitToHome}
                className="btn-magnetic rounded-xl bg-[#B5F36B] px-5 py-2.5 text-xs font-bold text-[#102C24]"
              >
                Return to RELOOM
              </button>
            </div>
          </div>
        ) : listing ? (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-3xl border border-[#B5F36B]/30 bg-[#0B211A]/92 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.75)] backdrop-blur-xl"
          >
            {/* Header Strip */}
            <div className="border-b border-white/10 bg-[#102C24]/90 px-6 py-6 sm:px-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B5F36B]/35 bg-[#B5F36B]/12 px-2.5 py-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-[#B5F36B]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B5F36B]" />
                    Direct QR Live Status
                  </span>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <h1 className="font-mono-tabular text-3xl font-bold tracking-tight text-white sm:text-4xl">
                      {listing.id}
                    </h1>
                    <MaterialBadge material={listing.material_type} dark />
                  </div>
                  <p className="mt-2 text-sm text-[#E9F0E7]/85">
                    {listing.user_name} ·{' '}
                    <strong className="text-white">{listing.estimated_weight_kg.toFixed(1)} kg</strong>{' '}
                    · {listing.locality}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#B5F36B]/25 bg-black/25 px-4 py-3 text-right">
                  <p className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#B5F36B]">
                    <Leaf className="h-3 w-3" />
                    CO₂e Diverted
                  </p>
                  <p className="font-mono-tabular mt-0.5 text-2xl font-bold text-[#B5F36B]">
                    {listing.co2_saved_kg.toFixed(1)} kg
                  </p>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onRefresh}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#B5F36B]/35 bg-[#B5F36B]/12 px-3 py-2 text-xs font-semibold text-[#B5F36B] transition hover:bg-[#B5F36B]/22 disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
                  {lastSyncedAt ? `Live · ${lastSyncedAt}` : 'Refresh'}
                </button>
                {listing.status === 'Recycled' && (
                  <button
                    type="button"
                    onClick={() => onOpenCertificate(listing, events)}
                    className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-[#B5F36B] px-3.5 py-2 text-xs font-bold text-[#102C24]"
                  >
                    <Award className="h-4 w-4" />
                    View Certificate
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenSlip(listing)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#B5F36B]/45"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#B5F36B]" />
                  QR Slip
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/8 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#B5F36B]/45"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#B5F36B]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy Link'}
                </button>
              </div>
            </div>

            {/* Progress Pipeline */}
            <div className="px-6 py-7 sm:px-8">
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
                          current ? 'text-[#B5F36B]' : done ? 'text-white' : 'text-[#E9F0E7]/45'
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

              {/* Pickup Details + Audit Log */}
              <div className="mt-7 grid gap-4 md:grid-cols-12">
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 md:col-span-5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#B5F36B]">
                    Pickup Schedule &amp; Hub
                  </p>
                  <div className="mt-3 space-y-2 text-xs">
                    <p className="flex items-center gap-2 text-white">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B5F36B]" />
                      <span>
                        <strong>{listing.locality}</strong>
                        {listing.landmark ? ` · ${listing.landmark}` : ''}
                      </span>
                    </p>
                    <p className="flex items-center gap-2 text-[#E9F0E7]/80">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#B5F36B]" />
                      {formatShortDate(listing.pickup_date)} · {listing.time_window}
                    </p>
                    {route && (
                      <p className="flex items-center gap-2 text-[#E9F0E7]/80">
                        <Truck className="h-3.5 w-3.5 shrink-0 text-[#B5F36B]" />
                        {route.hub_name} ({route.vehicle_code})
                      </p>
                    )}
                    {listing.condition_note && (
                      <p className="border-t border-white/10 pt-2 text-[11px] leading-relaxed text-[#E9F0E7]/68">
                        {listing.condition_note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 md:col-span-7">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#B5F36B]">
                    Live Status History ({events.length})
                  </p>
                  <div className="mt-3 max-h-48 space-y-2.5 overflow-y-auto pr-1">
                    {events.map((evt) => (
                      <div
                        key={evt.id}
                        className="border-l-2 border-[#B5F36B]/45 pl-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-white">{evt.status}</span>
                          <span className="font-mono-tabular text-[10px] text-[#E9F0E7]/55">
                            {formatDateTime(evt.created_at)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#E9F0E7]/72">
                          {evt.note} <span className="text-[#B5F36B]/80">({evt.actor_role})</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-[11px] text-[#E9F0E7]/50">
                Auto-syncs with Supabase Postgres every 6 seconds · RELOOM Privacy-First Tracking
              </p>
            </div>
          </motion.div>
        ) : null}
      </div>
    </div>
  )
}
