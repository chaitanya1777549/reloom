import { AnimatePresence, motion } from 'framer-motion'
import { MapPin, Scale, X } from 'lucide-react'
import {
  CO2_FACTOR_BY_MATERIAL,
  MATERIAL_META,
  type MaterialType,
  type PickupRoute,
} from '../types/reloom'
import type { ComputedImpact } from '../lib/analytics'
import { MaterialGlyph } from './MaterialIcon'

export interface LocalityCompareItem {
  route: PickupRoute
  agg: ComputedImpact['localityBreakdown'][number]
}

export function PublicCompareModal({
  open,
  mode,
  localities,
  materials,
  onClose,
  onRemoveLocality,
  onRemoveMaterial,
}: {
  open: boolean
  mode: 'neighborhoods' | 'materials'
  localities: LocalityCompareItem[]
  materials: ComputedImpact['materialBreakdown']
  onClose: () => void
  onRemoveLocality: (locality: string) => void
  onRemoveMaterial: (material: MaterialType) => void
}) {
  if (!open) return null
  if (mode === 'neighborhoods' && localities.length === 0) return null
  if (mode === 'materials' && materials.length === 0) return null

  const maxLocWeight = Math.max(...localities.map((i) => i.agg.totalWeightKg), 1)
  const maxLocCo2 = Math.max(...localities.map((i) => i.agg.co2Kg), 1)
  const maxMatWeight = Math.max(...materials.map((m) => m.weightKg), 1)
  const maxMatFactor = Math.max(...materials.map((m) => CO2_FACTOR_BY_MATERIAL[m.material]), 1)

  const count = mode === 'neighborhoods' ? localities.length : materials.length
  const gridCols =
    count === 1
      ? 'mx-auto max-w-md md:grid-cols-1'
      : count === 2
        ? 'md:grid-cols-2'
        : 'md:grid-cols-3'

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[72] flex items-center justify-center bg-[#091B16]/82 p-4 backdrop-blur-md"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="public-compare-title"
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
                <h3 id="public-compare-title" className="font-display text-lg font-bold">
                  {mode === 'neighborhoods'
                    ? 'Compare Vizag Neighborhood Corridors'
                    : 'Compare Material Streams'}
                </h3>
                <p className="text-xs text-[#E9F0E7]/75">
                  Public non-PII aggregate metrics pulled live from Supabase Postgres
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-white/65 transition hover:bg-white/10 hover:text-white"
              aria-label="Close public comparison"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className={`grid gap-4 p-6 ${gridCols}`}>
            {mode === 'neighborhoods'
              ? localities.map(({ route, agg }) => {
                  const weightPct = Math.round((agg.totalWeightKg / maxLocWeight) * 100)
                  const co2Pct = Math.round((agg.co2Kg / maxLocCo2) * 100)
                  return (
                    <div
                      key={route.id}
                      className="flex flex-col rounded-2xl border border-[#102C24]/10 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-mono-tabular text-xs font-bold text-[#174B37]">
                          {route.vehicle_code}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveLocality(route.locality)}
                          className="rounded-lg p-1 text-[#56645C] hover:bg-[#E9F0E7] hover:text-[#102C24]"
                          aria-label={`Remove ${route.locality}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <h4 className="font-display mt-2 flex items-center gap-1.5 text-lg font-bold text-[#102C24]">
                        <MapPin className="h-4 w-4 text-[#174B37]" />
                        {route.locality}
                      </h4>
                      <p className="text-xs text-[#56645C]">
                        {route.hub_name} · {route.zone}
                      </p>

                      <div className="mt-5">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="text-[#56645C]">Total Listed</span>
                          <span className="font-mono-tabular font-bold text-[#102C24]">
                            {agg.totalWeightKg.toFixed(1)} kg
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#E9F0E7]">
                          <div
                            className="h-full rounded-full bg-[#174B37] transition-all duration-500"
                            style={{ width: `${weightPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="text-[#56645C]">CO₂ Diverted</span>
                          <span className="font-mono-tabular font-bold text-[#174B37]">
                            {agg.co2Kg.toFixed(1)} kg
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#E9F0E7]">
                          <div
                            className="h-full rounded-full bg-[#B5F36B] transition-all duration-500"
                            style={{ width: `${co2Pct}%` }}
                          />
                        </div>
                      </div>

                      <dl className="mt-5 space-y-2 border-t border-[#102C24]/8 pt-4 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#56645C]">Status</dt>
                          <dd className="font-semibold text-[#102C24]">{route.active_status}</dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#56645C]">Collected / Recycled</dt>
                          <dd className="font-mono-tabular text-[#174B37]">
                            {agg.completedWeightKg.toFixed(1)} kg
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#56645C]">Active Load</dt>
                          <dd className="font-mono-tabular text-[#102C24]">
                            {agg.activeWeightKg.toFixed(1)} kg ({agg.capacityPct}%)
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#56645C]">Pickup Days</dt>
                          <dd className="text-right font-medium text-[#102C24]">
                            {route.pickup_days}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  )
                })
              : materials.map((m) => {
                  const meta = MATERIAL_META[m.material]
                  const factor = CO2_FACTOR_BY_MATERIAL[m.material]
                  const weightPct = Math.round((m.weightKg / maxMatWeight) * 100)
                  const factorPct = Math.round((factor / maxMatFactor) * 100)
                  return (
                    <div
                      key={m.material}
                      className="flex flex-col rounded-2xl border border-[#102C24]/10 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="flex h-10 w-10 items-center justify-center rounded-xl"
                          style={{ backgroundColor: `${meta.color}1C`, color: meta.color }}
                        >
                          <MaterialGlyph material={m.material} className="h-5 w-5" />
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveMaterial(m.material)}
                          className="rounded-lg p-1 text-[#56645C] hover:bg-[#E9F0E7] hover:text-[#102C24]"
                          aria-label={`Remove ${m.material}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <h4 className="font-display mt-3 text-lg font-bold text-[#102C24]">
                        {m.material}
                      </h4>
                      <p className="text-xs text-[#56645C]">{meta.unitLabel}</p>

                      <div className="mt-5">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="text-[#56645C]">CO₂e Factor / kg</span>
                          <span className="font-mono-tabular font-bold text-[#102C24]">
                            {factor.toFixed(1)}×
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#E9F0E7]">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${factorPct}%`, backgroundColor: meta.color }}
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-baseline justify-between text-xs">
                          <span className="text-[#56645C]">Community Total</span>
                          <span className="font-mono-tabular font-bold text-[#174B37]">
                            {m.weightKg.toFixed(1)} kg ({m.sharePct}%)
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#E9F0E7]">
                          <div
                            className="h-full rounded-full bg-[#174B37] transition-all duration-500"
                            style={{ width: `${weightPct}%` }}
                          />
                        </div>
                      </div>

                      <dl className="mt-5 space-y-2 border-t border-[#102C24]/8 pt-4 text-xs">
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#56645C]">Batches</dt>
                          <dd className="font-mono-tabular font-semibold text-[#102C24]">
                            {m.count}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-2">
                          <dt className="text-[#56645C]">CO₂ Diverted</dt>
                          <dd className="font-mono-tabular font-semibold text-[#174B37]">
                            {m.co2Kg.toFixed(1)} kg
                          </dd>
                        </div>
                        <div className="pt-1">
                          <dt className="font-semibold text-[#102C24]">Prep Tip</dt>
                          <dd className="mt-0.5 text-[11px] leading-relaxed text-[#56645C]">
                            {meta.prepTip}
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
