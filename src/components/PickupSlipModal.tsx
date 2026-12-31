import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowRight, Calendar, Check, Clock, Copy, Leaf, MapPin, Printer, X } from 'lucide-react'
import type { PickupRoute, RecyclableListing } from '../types/reloom'
import { MATERIAL_META, STATUS_META } from '../types/reloom'
import { formatShortDate } from '../lib/analytics'
import { MaterialBadge, ReloomLogo } from './MaterialIcon'
import { buildTrackUrl } from './CertificateModal'

export function PickupSlipModal({
  listing,
  route,
  onClose,
  onTrackLive,
}: {
  listing: RecyclableListing | null
  route?: PickupRoute
  onClose: () => void
  onTrackLive?: (id: string) => void
}) {
  const [copied, setCopied] = useState(false)
  if (!listing) return null

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(listing.id)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // clipboard fallback ignored
    }
  }

  const qrValue = buildTrackUrl(listing.id)

  const statusMeta = STATUS_META[listing.status]
  const matMeta = MATERIAL_META[listing.material_type]

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="print-slip-overlay fixed inset-0 z-[70] flex items-center justify-center bg-[#091B16]/82 p-4 backdrop-blur-md"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="slip-modal-title"
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 16 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          id="printable-pickup-slip"
          className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#102C24]/15 bg-white shadow-2xl"
        >
          {/* Header strip */}
          <div className="bg-[#102C24] px-6 py-5 text-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <ReloomLogo light />
                <p id="slip-modal-title" className="mt-1.5 text-xs text-[#E9F0E7]/75">
                  Verified Community Recycling Pickup Slip
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="no-print rounded-xl p-1.5 text-white/65 transition hover:bg-white/10 hover:text-white"
                aria-label="Close pickup slip"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/12 pt-3">
              <div className="flex items-center gap-2">
                <span className="font-mono-tabular text-lg font-bold tracking-wide text-[#B5F36B]">
                  {listing.id}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyId()}
                  className="no-print inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-[11px] font-semibold text-white transition hover:border-[#B5F36B]/50 hover:text-[#B5F36B]"
                  aria-label="Copy tracking ID"
                >
                  {copied ? <Check className="h-3 w-3 text-[#B5F36B]" /> : <Copy className="h-3 w-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.bg} ${statusMeta.text} ${statusMeta.border}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                {listing.status}
              </span>
            </div>
          </div>

          {/* Ticket body */}
          <div className="space-y-4 px-6 py-5">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <MaterialBadge material={listing.material_type} />
                <p className="font-display text-3xl font-bold text-[#102C24]">
                  {listing.estimated_weight_kg.toFixed(1)}{' '}
                  <span className="text-base font-medium text-[#56645C]">kg</span>
                </p>
                <p className="text-sm font-medium text-[#202923]">{listing.user_name}</p>
              </div>
              <div className="rounded-2xl border border-[#102C24]/10 bg-[#F7F5EF] p-2.5 text-center">
                <QRCodeSVG
                  value={qrValue}
                  size={104}
                  fgColor="#102C24"
                  bgColor="#F7F5EF"
                  level="M"
                />
                <p className="mt-1 font-mono-tabular text-[9px] font-semibold uppercase tracking-wider text-[#174B37]">
                  Scan to track
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#102C24]/8 bg-[#E9F0E7]/55 p-3.5 text-xs">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#174B37]" />
                <div>
                  <p className="font-semibold text-[#102C24]">{listing.locality}</p>
                  <p className="text-[#56645C]">{listing.landmark || route?.hub_name || 'Visakhapatnam'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#174B37]" />
                <div>
                  <p className="font-semibold text-[#102C24]">{formatShortDate(listing.pickup_date)}</p>
                  <p className="flex items-center gap-1 text-[#56645C]">
                    <Clock className="h-3 w-3" /> {listing.time_window}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-[#174B37]/15 bg-[#102C24]/[0.04] px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#174B37]">
                <Leaf className="h-4 w-4 text-[#174B37]" />
                Estimated CO₂ Saved
              </div>
              <span className="font-mono-tabular text-sm font-bold text-[#102C24]">
                {listing.co2_saved_kg.toFixed(2)} kg CO₂e
              </span>
            </div>

            {route && (
              <div className="flex items-center justify-between text-xs text-[#56645C]">
                <span>Assigned Vehicle: <strong className="text-[#102C24]">{route.vehicle_code}</strong></span>
                <span>{route.hub_name}</span>
              </div>
            )}

            <p className="rounded-xl border border-dashed border-[#102C24]/20 bg-[#F7F5EF] px-3 py-2 text-[11px] leading-relaxed text-[#56645C]">
              <strong className="text-[#102C24]">Prep tip:</strong> {matMeta.prepTip}
            </p>
          </div>

          {/* Actions */}
          <div className="no-print flex flex-wrap items-center gap-2 border-t border-[#102C24]/8 bg-[#F7F5EF] px-6 py-4">
            {onTrackLive && (
              <button
                type="button"
                onClick={() => {
                  const id = listing.id
                  onClose()
                  onTrackLive(id)
                }}
                className="btn-magnetic flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#B5F36B] px-4 py-2.5 text-sm font-bold text-[#102C24] hover:bg-[#c5fa82]"
              >
                Track Live
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className={`btn-magnetic flex items-center justify-center gap-2 rounded-xl bg-[#102C24] px-4 py-2.5 text-sm font-semibold text-[#B5F36B] hover:bg-[#174B37] ${
                onTrackLive ? '' : 'flex-1'
              }`}
            >
              <Printer className="h-4 w-4" />
              Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#102C24]/15 bg-white px-3.5 py-2.5 text-sm font-medium text-[#202923] transition hover:bg-[#E9F0E7]"
            >
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
