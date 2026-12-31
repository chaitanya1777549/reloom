import { AnimatePresence, motion } from 'framer-motion'
import { Scale, X } from 'lucide-react'
import {
  CO2_FACTOR_BY_MATERIAL,
  MATERIAL_META,
  STATUS_META,
  type RecyclableListing,
} from '../types/reloom'
import { formatShortDate } from '../lib/analytics'
import { MaterialBadge } from './MaterialIcon'

export function CompareModal({
  open,
  listings,
  onClose,
  onRemove,
}: {
  open: boolean
  listings: RecyclableListing[]
  onClose: () => void
  onRemove: (id: string) => void
}) {
  if (!open || listings.length === 0) return null

  const maxWeight = Math.max(...listings.map((l) => l.estimated_weight_kg), 1)
  const maxCo2 = Math.max(...listings.map((l) => l.co2_saved_kg), 1)

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[70] flex items-center justify-center bg-[#091B16]/82 p-4 backdrop-blur-md"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-modal-title"
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#102C24]/15 bg-[#F7F5EF] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#102C24]/10 bg-[#102C24] px-6 py-5 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B5F36B]/15 text-[#B5F36B]">
                <Scale className="h-5 w-5" />
              </span>
              <div>
                <h3 id="compare-modal-title" className="font-display text-lg font-bold">
                  Compare Recyclable Listings
                </h3>
                <p className="text-xs text-[#E9F0E7]/75">
                  Side-by-side weight, CO₂ diversion factor, and pickup slot comparison
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-white/65 transition hover:bg-white/10 hover:text-white"
              aria-label="Close comparison"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className={`grid gap-4 p-6 ${
              listings.length === 1
                ? 'mx-auto max-w-md md:grid-cols-1'
                : listings.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-3'
            }`}
          >
            {listings.map((item) => {
              const weightPct = Math.round((item.estimated_weight_kg / maxWeight) * 100)
              const co2Pct = Math.round((item.co2_saved_kg / maxCo2) * 100)
              const sMeta = STATUS_META[item.status]
              const mMeta = MATERIAL_META[item.material_type]
              return (
                <div
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-[#102C24]/10 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono-tabular text-xs font-bold text-[#174B37]">
                      {item.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      className="rounded-lg p-1 text-[#56645C] transition hover:bg-[#E9F0E7] hover:text-[#102C24]"
                      aria-label={`Remove ${item.id} from comparison`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <MaterialBadge material={item.material_type} />
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${sMeta.bg} ${sMeta.text} ${sMeta.border}`}
                    >
                      {item.status}
                    </span>
                  </div>

                  {/* Weight bar */}
                  <div className="mt-5">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-[#56645C]">Est. Weight</span>
                      <span className="font-mono-tabular font-bold text-[#102C24]">
                        {item.estimated_weight_kg.toFixed(1)} kg
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#E9F0E7]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${weightPct}%`, backgroundColor: mMeta.color }}
                      />
                    </div>
                  </div>

                  {/* CO2 bar */}
                  <div className="mt-4">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-[#56645C]">CO₂ Diverted</span>
                      <span className="font-mono-tabular font-bold text-[#174B37]">
                        {item.co2_saved_kg.toFixed(1)} kg
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#E9F0E7]">
                      <div
                        className="h-full rounded-full bg-[#174B37] transition-all duration-500"
                        style={{ width: `${co2Pct}%` }}
                      />
                    </div>
                    <p className="mt-1 font-mono-tabular text-[10px] text-[#56645C]">
                      Factor: {CO2_FACTOR_BY_MATERIAL[item.material_type]} kg CO₂e / kg
                    </p>
                  </div>

                  <dl className="mt-5 space-y-2 border-t border-[#102C24]/8 pt-4 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#56645C]">Locality</dt>
                      <dd className="font-semibold text-[#102C24]">{item.locality}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#56645C]">Pickup Date</dt>
                      <dd className="font-mono-tabular text-[#102C24]">
                        {formatShortDate(item.pickup_date)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#56645C]">Slot</dt>
                      <dd className="font-mono-tabular text-[#102C24]">{item.time_window}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-[#56645C]">Progress</dt>
                      <dd className="font-semibold text-[#174B37]">
                        Stage {sMeta.stepIndex + 1} / 4
                      </dd>
                    </div>
                  </dl>
                </div>
              )
            })}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
