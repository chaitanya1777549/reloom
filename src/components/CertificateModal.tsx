import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { Award, Check, Copy, Leaf, Printer, ShieldCheck, X } from 'lucide-react'
import type { PickupRoute, RecyclableListing, StatusEvent } from '../types/reloom'
import { formatDateTime } from '../lib/analytics'
import { ReloomLogo } from './MaterialIcon'

export function buildTrackUrl(listingId: string): string {
  const base =
    typeof window !== 'undefined' ? window.location.origin : 'https://reloom.vercel.app'
  return `${base}/?track=${encodeURIComponent(listingId)}`
}

export function CertificateModal({
  listing,
  route,
  events,
  onClose,
}: {
  listing: RecyclableListing | null
  route?: PickupRoute
  events: StatusEvent[]
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)

  if (!listing || listing.status !== 'Recycled') return null

  const verifyUrl = buildTrackUrl(listing.id)
  const recycledEvent = [...events].reverse().find((e) => e.status === 'Recycled')
  const verifiedDate = recycledEvent
    ? formatDateTime(recycledEvent.created_at)
    : formatDateTime(listing.updated_at)

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="print-certificate-overlay fixed inset-0 z-[76] flex items-center justify-center bg-[#071611]/86 p-4 backdrop-blur-md"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-title"
          initial={{ opacity: 0, scale: 0.93, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 18 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          id="printable-certificate"
          className="relative w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-[#B5F36B]/50 bg-[#F7F5EF] text-[#102C24] shadow-[0_36px_90px_-20px_rgba(0,0,0,0.75)]"
        >
          {/* Decorative Forest Certificate Frame */}
          <div className="bg-forest-grid relative overflow-hidden bg-[#102C24] px-7 py-6 text-white sm:px-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <ReloomLogo light />
                <p className="mt-2 font-mono-tabular text-[11px] uppercase tracking-[0.24em] text-[#B5F36B]">
                  Verified Green Impact Certificate
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#B5F36B]/40 bg-[#B5F36B]/15 text-[#B5F36B]">
                  <Award className="h-6 w-6" />
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  className="no-print rounded-xl p-1.5 text-white/65 transition hover:bg-white/10 hover:text-white"
                  aria-label="Close certificate"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Certificate Body */}
          <div className="relative p-7 sm:p-9">
            <div className="pointer-events-none absolute inset-4 rounded-2xl border border-dashed border-[#174B37]/25" />

            <div className="relative text-center">
              <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.22em] text-[#174B37]">
                This certifies that
              </p>
              <h3
                id="certificate-title"
                className="font-display mt-2 text-3xl font-bold tracking-tight text-[#102C24] sm:text-4xl"
              >
                {listing.user_name}
              </h3>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#56645C]">
                successfully segregated and diverted{' '}
                <strong className="text-[#102C24]">
                  {listing.estimated_weight_kg.toFixed(1)} kg of {listing.material_type}
                </strong>{' '}
                from landfill in <strong className="text-[#102C24]">{listing.locality}</strong>,
                Visakhapatnam — verified processed at an authorized Material Recovery Facility.
              </p>
            </div>

            {/* Verified Metrics Trio */}
            <div className="relative mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#102C24]/10 bg-white p-4 text-center shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#56645C]">
                  Material Diverted
                </p>
                <p className="font-display mt-1 text-2xl font-bold text-[#102C24]">
                  {listing.estimated_weight_kg.toFixed(1)} kg
                </p>
                <p className="text-[11px] text-[#174B37]">{listing.material_type}</p>
              </div>
              <div className="rounded-2xl border border-[#174B37]/25 bg-[#102C24] p-4 text-center text-white shadow-sm">
                <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#B5F36B]">
                  <Leaf className="h-3 w-3" />
                  CO₂e Prevented
                </p>
                <p className="font-display mt-1 text-2xl font-bold text-[#B5F36B]">
                  {listing.co2_saved_kg.toFixed(1)} kg
                </p>
                <p className="text-[11px] text-[#E9F0E7]/75">
                  ~{Math.round(listing.co2_saved_kg / 0.0082).toLocaleString('en-IN')} phone charges
                </p>
              </div>
              <div className="rounded-2xl border border-[#102C24]/10 bg-white p-4 text-center shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#56645C]">
                  Certificate ID
                </p>
                <p className="font-mono-tabular mt-1.5 text-lg font-bold text-[#102C24]">
                  {listing.id}
                </p>
                <p className="text-[11px] text-[#56645C]">{route?.vehicle_code || 'MRF Hub'}</p>
              </div>
            </div>

            {/* Verification Footer with Deep-Link QR */}
            <div className="relative mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#102C24]/10 bg-[#E9F0E7]/70 p-4 sm:flex-row">
              <div className="flex items-start gap-3 text-left text-xs">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#174B37]" />
                <div>
                  <p className="font-bold text-[#102C24]">
                    Verified on Supabase Postgres · {verifiedDate}
                  </p>
                  <p className="mt-0.5 text-[#56645C]">
                    Hub: {route?.hub_name || listing.locality} ({route?.zone || 'Visakhapatnam'})
                  </p>
                  <p className="mt-1 font-mono-tabular text-[10px] text-[#174B37]">
                    Scan QR to verify live record online
                  </p>
                </div>
              </div>
              <div className="shrink-0 rounded-xl border border-[#102C24]/12 bg-white p-2">
                <QRCodeSVG
                  value={verifyUrl}
                  size={78}
                  fgColor="#102C24"
                  bgColor="#FFFFFF"
                  level="M"
                />
              </div>
            </div>

            <p className="relative mt-4 text-center text-[10px] text-[#56645C]">
              Issued by RELOOM Community Recycling Exchange · SPIRIT 2027 (PS064) · Team VC016 FORCE
            </p>
          </div>

          {/* Actions */}
          <div className="no-print flex flex-wrap items-center gap-2 border-t border-[#102C24]/10 bg-white px-7 py-4">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-magnetic flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#102C24] px-4 py-2.5 text-sm font-bold text-[#B5F36B] hover:bg-[#174B37]"
            >
              <Printer className="h-4 w-4" />
              Print Certificate
            </button>
            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#102C24]/15 bg-[#F7F5EF] px-4 py-2.5 text-sm font-semibold text-[#102C24] transition hover:bg-[#E9F0E7]"
            >
              {copied ? <Check className="h-4 w-4 text-[#174B37]" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Link Copied' : 'Copy Verify Link'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#102C24]/15 px-4 py-2.5 text-sm font-medium text-[#56645C] transition hover:bg-[#F7F5EF]"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
