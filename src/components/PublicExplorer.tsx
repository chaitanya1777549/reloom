import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Check,
  Clock,
  Flame,
  MapPin,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Truck,
} from 'lucide-react'
import {
  CO2_FACTOR_BY_MATERIAL,
  MATERIAL_META,
  type MaterialType,
  type PickupRoute,
} from '../types/reloom'
import type { ComputedImpact } from '../lib/analytics'
import { TiltCard } from './TiltCard'
import { MaterialGlyph } from './MaterialIcon'
import { PublicCompareModal, type LocalityCompareItem } from './PublicCompareModal'
import { PRIORITY_DISPATCH_THRESHOLD_KG } from './CorridorLeaderboard'

type ExplorerTab = 'neighborhoods' | 'materials'
type LocSort = 'weight_desc' | 'co2_desc' | 'load_desc' | 'alpha'
type MatSort = 'weight_desc' | 'factor_desc' | 'batches_desc'

export function PublicExplorer({
  routes,
  impact,
  onLimitToast,
}: {
  routes: PickupRoute[]
  impact: ComputedImpact
  onLimitToast: (msg: string) => void
}) {
  const [tab, setTab] = useState<ExplorerTab>('neighborhoods')

  // Neighborhood filters
  const [locQuery, setLocQuery] = useState('')
  const [zoneFilter, setZoneFilter] = useState<'All' | string>('All')
  const [routeStatusFilter, setRouteStatusFilter] = useState<'All' | PickupRoute['active_status']>('All')
  const [locSort, setLocSort] = useState<LocSort>('weight_desc')
  const [compareLocs, setCompareLocs] = useState<string[]>([])

  // Material filters
  const [matQuery, setMatQuery] = useState('')
  const [matSort, setMatSort] = useState<MatSort>('weight_desc')
  const [compareMats, setCompareMats] = useState<MaterialType[]>([])

  const [compareOpen, setCompareOpen] = useState(false)

  const zones = useMemo(
    () => Array.from(new Set(routes.map((r) => r.zone))).sort(),
    [routes]
  )

  const mergedLocalities = useMemo<LocalityCompareItem[]>(() => {
    return routes.map((route) => {
      const agg = impact.localityBreakdown.find((l) => l.locality === route.locality) ?? {
        locality: route.locality,
        zone: route.zone,
        totalWeightKg: 0,
        completedWeightKg: 0,
        activeWeightKg: 0,
        co2Kg: 0,
        count: 0,
        activeStatus: route.active_status,
        capacityPct: 0,
      }
      return { route, agg }
    })
  }, [routes, impact.localityBreakdown])

  const filteredLocalities = useMemo(() => {
    const q = locQuery.trim().toLowerCase()
    const base = mergedLocalities.filter(({ route }) => {
      if (zoneFilter !== 'All' && route.zone !== zoneFilter) return false
      if (routeStatusFilter !== 'All' && route.active_status !== routeStatusFilter) return false
      if (!q) return true
      return (
        route.locality.toLowerCase().includes(q) ||
        route.hub_name.toLowerCase().includes(q) ||
        route.zone.toLowerCase().includes(q) ||
        route.vehicle_code.toLowerCase().includes(q)
      )
    })

    return [...base].sort((a, b) => {
      if (locSort === 'co2_desc') return b.agg.co2Kg - a.agg.co2Kg
      if (locSort === 'load_desc') return b.agg.activeWeightKg - a.agg.activeWeightKg
      if (locSort === 'alpha') return a.route.locality.localeCompare(b.route.locality)
      return b.agg.totalWeightKg - a.agg.totalWeightKg
    })
  }, [mergedLocalities, locQuery, zoneFilter, routeStatusFilter, locSort])

  const filteredMaterials = useMemo(() => {
    const q = matQuery.trim().toLowerCase()
    const base = impact.materialBreakdown.filter((m) => {
      if (!q) return true
      const meta = MATERIAL_META[m.material]
      return (
        m.material.toLowerCase().includes(q) ||
        meta.description.toLowerCase().includes(q) ||
        meta.unitLabel.toLowerCase().includes(q)
      )
    })

    return [...base].sort((a, b) => {
      if (matSort === 'factor_desc') {
        return CO2_FACTOR_BY_MATERIAL[b.material] - CO2_FACTOR_BY_MATERIAL[a.material]
      }
      if (matSort === 'batches_desc') return b.count - a.count
      return b.weightKg - a.weightKg
    })
  }, [impact.materialBreakdown, matQuery, matSort])

  const hasLocFilters =
    locQuery.trim() !== '' || zoneFilter !== 'All' || routeStatusFilter !== 'All'
  const hasMatFilters = matQuery.trim() !== ''

  const toggleLocCompare = (locality: string) => {
    setCompareLocs((prev) => {
      if (prev.includes(locality)) return prev.filter((x) => x !== locality)
      if (prev.length >= 3) {
        onLimitToast('You can compare up to 3 neighborhoods at once.')
        return prev
      }
      return [...prev, locality]
    })
  }

  const toggleMatCompare = (material: MaterialType) => {
    setCompareMats((prev) => {
      if (prev.includes(material)) return prev.filter((x) => x !== material)
      if (prev.length >= 3) {
        onLimitToast('You can compare up to 3 material streams at once.')
        return prev
      }
      return [...prev, material]
    })
  }

  const selectedLocItems = useMemo(
    () =>
      compareLocs
        .map((loc) => mergedLocalities.find((i) => i.route.locality === loc))
        .filter((x): x is LocalityCompareItem => Boolean(x)),
    [compareLocs, mergedLocalities]
  )

  const selectedMatItems = useMemo(
    () =>
      compareMats
        .map((mat) => impact.materialBreakdown.find((m) => m.material === mat))
        .filter((x): x is ComputedImpact['materialBreakdown'][number] => Boolean(x)),
    [compareMats, impact.materialBreakdown]
  )

  const activeCompareIds = tab === 'neighborhoods' ? compareLocs : compareMats

  return (
    <div className="space-y-4">
      {/* Header + Tab Switch */}
      <div className="flex flex-wrap items-end justify-between gap-3 pt-2">
        <div>
          <p className="font-mono-tabular inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#174B37]">
            <Sparkles className="h-3.5 w-3.5" />
            Public Community Explorer · Non-PII Aggregates
          </p>
          <p className="mt-0.5 text-xs text-[#56645C]">
            Search, filter, sort, and compare Vizag corridors or recyclable streams — zero private household rows exposed.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-[#102C24]/12 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setTab('neighborhoods')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              tab === 'neighborhoods'
                ? 'bg-[#102C24] text-[#B5F36B]'
                : 'text-[#56645C] hover:text-[#102C24]'
            }`}
          >
            Neighborhoods ({routes.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('materials')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              tab === 'materials'
                ? 'bg-[#102C24] text-[#B5F36B]'
                : 'text-[#56645C] hover:text-[#102C24]'
            }`}
          >
            Material Streams (5)
          </button>
        </div>
      </div>

      {/* Search / Filter / Sort Bar */}
      <div className="rounded-3xl border border-[#102C24]/10 bg-white/95 p-4 shadow-[0_14px_38px_-24px_rgba(16,44,36,0.2)]">
        {tab === 'neighborhoods' ? (
          <div className="grid gap-3 md:grid-cols-12">
            <label className="relative md:col-span-5">
              <span className="sr-only">Search Vizag neighborhoods</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#56645C]" />
              <input
                type="text"
                value={locQuery}
                onChange={(e) => setLocQuery(e.target.value)}
                placeholder="Search locality, hub, zone, or EV code..."
                className="w-full rounded-2xl border border-[#102C24]/12 bg-[#F7F5EF]/75 py-2.5 pr-4 pl-10 text-sm text-[#102C24] placeholder:text-[#56645C]/75 focus:border-[#174B37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/50"
              />
            </label>

            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              aria-label="Filter by zone"
              className="rounded-2xl border border-[#102C24]/12 bg-[#F7F5EF]/75 px-3.5 py-2.5 text-sm font-medium text-[#102C24] focus:border-[#174B37] focus:bg-white focus:outline-none md:col-span-3"
            >
              <option value="All">All Zones</option>
              {zones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>

            <select
              value={routeStatusFilter}
              onChange={(e) =>
                setRouteStatusFilter(e.target.value as 'All' | PickupRoute['active_status'])
              }
              aria-label="Filter by route status"
              className="rounded-2xl border border-[#102C24]/12 bg-[#F7F5EF]/75 px-3.5 py-2.5 text-sm font-medium text-[#102C24] focus:border-[#174B37] focus:bg-white focus:outline-none md:col-span-2"
            >
              <option value="All">All Statuses</option>
              <option value="En Route">En Route</option>
              <option value="On Schedule">On Schedule</option>
              <option value="High Demand">High Demand</option>
            </select>

            <select
              value={locSort}
              onChange={(e) => setLocSort(e.target.value as LocSort)}
              aria-label="Sort neighborhoods"
              className="rounded-2xl border border-[#102C24]/12 bg-[#F7F5EF]/75 px-3.5 py-2.5 text-sm font-medium text-[#102C24] focus:border-[#174B37] focus:bg-white focus:outline-none md:col-span-2"
            >
              <option value="weight_desc">Sort: Weight</option>
              <option value="co2_desc">Sort: CO₂ Saved</option>
              <option value="load_desc">Sort: Active Load</option>
              <option value="alpha">Sort: A–Z</option>
            </select>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-12">
            <label className="relative md:col-span-8">
              <span className="sr-only">Search material streams</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#56645C]" />
              <input
                type="text"
                value={matQuery}
                onChange={(e) => setMatQuery(e.target.value)}
                placeholder="Search stream (e.g., Plastic, PET, chargers, cardboard, glass)..."
                className="w-full rounded-2xl border border-[#102C24]/12 bg-[#F7F5EF]/75 py-2.5 pr-4 pl-10 text-sm text-[#102C24] placeholder:text-[#56645C]/75 focus:border-[#174B37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/50"
              />
            </label>
            <select
              value={matSort}
              onChange={(e) => setMatSort(e.target.value as MatSort)}
              aria-label="Sort material streams"
              className="rounded-2xl border border-[#102C24]/12 bg-[#F7F5EF]/75 px-3.5 py-2.5 text-sm font-medium text-[#102C24] focus:border-[#174B37] focus:bg-white focus:outline-none md:col-span-4"
            >
              <option value="weight_desc">Sort: Total Weight</option>
              <option value="factor_desc">Sort: Highest CO₂e Factor</option>
              <option value="batches_desc">Sort: Batch Count</option>
            </select>
          </div>
        )}

        {/* Active Filter Reset & Count Row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#102C24]/8 pt-3 text-xs">
          <span className="font-mono-tabular text-[#56645C]">
            {tab === 'neighborhoods'
              ? `Showing ${filteredLocalities.length} / ${routes.length} corridors`
              : `Showing ${filteredMaterials.length} / 5 material streams`}
          </span>
          {(tab === 'neighborhoods' ? hasLocFilters : hasMatFilters) && (
            <button
              type="button"
              onClick={() => {
                if (tab === 'neighborhoods') {
                  setLocQuery('')
                  setZoneFilter('All')
                  setRouteStatusFilter('All')
                  setLocSort('weight_desc')
                } else {
                  setMatQuery('')
                  setMatSort('weight_desc')
                }
              }}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold text-[#174B37] hover:bg-[#E9F0E7]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Compare Tray */}
      {activeCompareIds.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B5F36B]/40 bg-[#102C24] px-5 py-3 text-white shadow-lg"
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <Scale className="h-4 w-4 text-[#B5F36B]" />
            <span>
              <strong className="font-mono-tabular text-[#B5F36B]">
                {activeCompareIds.length} / 3
              </strong>{' '}
              selected ({activeCompareIds.join(', ')})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                tab === 'neighborhoods' ? setCompareLocs([]) : setCompareMats([])
              }
              className="rounded-xl px-3 py-1.5 text-xs font-medium text-[#E9F0E7]/80 hover:bg-white/10"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={activeCompareIds.length < 2}
              onClick={() => setCompareOpen(true)}
              className="btn-magnetic rounded-xl bg-[#B5F36B] px-4 py-1.5 text-xs font-bold text-[#102C24] disabled:opacity-50"
            >
              Compare Now
            </button>
          </div>
        </motion.div>
      )}

      {/* Results Grid */}
      {tab === 'neighborhoods' ? (
        filteredLocalities.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#102C24]/20 bg-white/80 p-10 text-center">
            <p className="font-display text-lg font-bold text-[#102C24]">
              No Vizag corridors match your filters
            </p>
            <button
              type="button"
              onClick={() => {
                setLocQuery('')
                setZoneFilter('All')
                setRouteStatusFilter('All')
              }}
              className="mt-3 rounded-xl bg-[#102C24] px-4 py-2 text-xs font-semibold text-[#B5F36B]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {filteredLocalities.map(({ route, agg }) => {
              const selected = compareLocs.includes(route.locality)
              const statusClass =
                route.active_status === 'En Route'
                  ? 'bg-[#102C24] text-[#B5F36B] border-[#102C24]'
                  : route.active_status === 'High Demand'
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : 'bg-[#E9F0E7] text-[#174B37] border-[#174B37]/20'
              return (
                <TiltCard
                  key={route.id}
                  maxTilt={4}
                  glareColor="rgba(23, 75, 55, 0.12)"
                  className={`flex flex-col rounded-2xl border bg-white p-4 shadow-sm transition-colors ${
                    selected
                      ? 'border-[#174B37] ring-2 ring-[#B5F36B]'
                      : 'border-[#102C24]/10 hover:border-[#174B37]/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] font-bold text-[#174B37]">
                      {route.vehicle_code}
                    </span>
                    <div className="flex flex-wrap justify-end gap-1">
                      {agg.activeWeightKg >= PRIORITY_DISPATCH_THRESHOLD_KG && (
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-300 bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-900">
                          <Flame className="h-2.5 w-2.5" />
                          Priority
                        </span>
                      )}
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusClass}`}>
                        {route.active_status}
                      </span>
                    </div>
                  </div>

                  <h4 className="font-display mt-2.5 flex items-center gap-1.5 text-base font-bold text-[#102C24]">
                    <MapPin className="h-3.5 w-3.5 text-[#174B37]" />
                    {route.locality}
                  </h4>
                  <p className="text-[11px] text-[#56645C]">
                    {route.hub_name} · {route.zone}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#F7F5EF] p-2.5 text-xs">
                    <div>
                      <p className="text-[10px] text-[#56645C]">Listed</p>
                      <p className="font-mono-tabular font-bold text-[#102C24]">
                        {agg.totalWeightKg.toFixed(1)} kg
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#56645C]">CO₂ Saved</p>
                      <p className="font-mono-tabular font-bold text-[#174B37]">
                        {agg.co2Kg.toFixed(0)} kg
                      </p>
                    </div>
                  </div>

                  <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#56645C]">
                    <Clock className="h-3 w-3 shrink-0 text-[#174B37]" />
                    {route.primary_window}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#56645C]">
                    <Truck className="h-3 w-3 shrink-0 text-[#174B37]" />
                    {agg.count} batches · {agg.activeWeightKg.toFixed(1)} kg active
                  </p>

                  <button
                    type="button"
                    onClick={() => toggleLocCompare(route.locality)}
                    className={`mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? 'bg-[#102C24] text-[#B5F36B]'
                        : 'bg-[#E9F0E7]/80 text-[#174B37] hover:bg-[#102C24] hover:text-[#B5F36B]'
                    }`}
                  >
                    {selected ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
                    {selected ? 'Selected' : 'Compare'}
                  </button>
                </TiltCard>
              )
            })}
          </div>
        )
      ) : filteredMaterials.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#102C24]/20 bg-white/80 p-10 text-center">
          <p className="font-display text-lg font-bold text-[#102C24]">
            No material streams match &ldquo;{matQuery}&rdquo;
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {filteredMaterials.map((m) => {
            const meta = MATERIAL_META[m.material]
            const selected = compareMats.includes(m.material)
            return (
              <TiltCard
                key={m.material}
                maxTilt={4.5}
                glareColor={`${meta.color}24`}
                className={`flex flex-col rounded-2xl border bg-white p-4 shadow-sm transition-colors ${
                  selected
                    ? 'border-[#174B37] ring-2 ring-[#B5F36B]'
                    : 'border-[#102C24]/10 hover:border-[#174B37]/35'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${meta.color}1C`, color: meta.color }}
                  >
                    <MaterialGlyph material={m.material} className="h-4.5 w-4.5" />
                  </span>
                  <span className="font-mono-tabular text-[11px] font-semibold text-[#56645C]">
                    {CO2_FACTOR_BY_MATERIAL[m.material]}× CO₂
                  </span>
                </div>
                <p className="mt-3 font-display text-base font-bold text-[#102C24]">
                  {m.material}
                </p>
                <p className="font-mono-tabular mt-0.5 text-xl font-bold text-[#174B37]">
                  {m.weightKg.toFixed(1)}{' '}
                  <span className="text-xs font-normal text-[#56645C]">kg ({m.sharePct}%)</span>
                </p>
                <p className="mt-1 line-clamp-2 text-[11px] text-[#56645C]">{meta.description}</p>
                <p className="mt-2 font-mono-tabular text-[11px] font-medium text-[#102C24]">
                  {m.count} batches · {m.co2Kg.toFixed(0)} kg CO₂e
                </p>

                <button
                  type="button"
                  onClick={() => toggleMatCompare(m.material)}
                  className={`mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    selected
                      ? 'bg-[#102C24] text-[#B5F36B]'
                      : 'bg-[#E9F0E7]/80 text-[#174B37] hover:bg-[#102C24] hover:text-[#B5F36B]'
                  }`}
                >
                  {selected ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
                  {selected ? 'Selected' : 'Compare'}
                </button>
              </TiltCard>
            )
          })}
        </div>
      )}

      <PublicCompareModal
        open={compareOpen}
        mode={tab}
        localities={selectedLocItems}
        materials={selectedMatItems}
        onClose={() => setCompareOpen(false)}
        onRemoveLocality={(loc) => {
          setCompareLocs((prev) => {
            const next = prev.filter((x) => x !== loc)
            if (next.length === 0) setCompareOpen(false)
            return next
          })
        }}
        onRemoveMaterial={(mat) => {
          setCompareMats((prev) => {
            const next = prev.filter((x) => x !== mat)
            if (next.length === 0) setCompareOpen(false)
            return next
          })
        }}
      />
    </div>
  )
}
