import {
  CO2_FACTOR_BY_MATERIAL,
  MATERIAL_META,
  MATERIAL_TYPES,
  STATUS_SEQUENCE,
  type MaterialType,
  type PickupRoute,
  type PickupStatus,
  type PublicImpactStats,
} from '../types/reloom'

export interface ComputedImpact {
  totalListings: number
  totalListedWeightKg: number
  totalCollectedWeightKg: number
  totalRecycledWeightKg: number
  completedCount: number
  activeCount: number
  totalCo2SavedKg: number
  treesEquivalent: number
  smartphonesCharged: number
  materialBreakdown: Array<{
    material: MaterialType
    weightKg: number
    co2Kg: number
    count: number
    color: string
    sharePct: number
  }>
  localityBreakdown: Array<{
    locality: string
    zone: string
    totalWeightKg: number
    completedWeightKg: number
    activeWeightKg: number
    co2Kg: number
    count: number
    activeStatus: PickupRoute['active_status']
    capacityPct: number
  }>
  statusFunnel: Array<{
    status: PickupStatus
    count: number
    weightKg: number
  }>
}

export function estimateCo2Kg(material: MaterialType, weightKg: number): number {
  const safeWeight = Number.isFinite(weightKg) && weightKg > 0 ? weightKg : 0
  return Math.round(safeWeight * CO2_FACTOR_BY_MATERIAL[material] * 100) / 100
}

export function mapPublicImpactStats(stats: PublicImpactStats | null): ComputedImpact {
  if (!stats) {
    return {
      totalListings: 0,
      totalListedWeightKg: 0,
      totalCollectedWeightKg: 0,
      totalRecycledWeightKg: 0,
      completedCount: 0,
      activeCount: 0,
      totalCo2SavedKg: 0,
      treesEquivalent: 0,
      smartphonesCharged: 0,
      materialBreakdown: MATERIAL_TYPES.map((material) => ({
        material,
        weightKg: 0,
        co2Kg: 0,
        count: 0,
        color: MATERIAL_META[material].color,
        sharePct: 0,
      })),
      localityBreakdown: [],
      statusFunnel: STATUS_SEQUENCE.map((status) => ({
        status,
        count: 0,
        weightKg: 0,
      })),
    }
  }

  const totalListedWeightKg = Number(stats.total_listed_kg) || 0
  const totalCo2SavedKg = Number(stats.total_co2_kg) || 0

  const materialBreakdown = MATERIAL_TYPES.map((material) => {
    const found = stats.materials.find((m) => m.material_type === material)
    const weightKg = Number(found?.weight_kg ?? 0)
    const co2Kg = Number(found?.co2_kg ?? 0)
    return {
      material,
      weightKg: Math.round(weightKg * 10) / 10,
      co2Kg: Math.round(co2Kg * 10) / 10,
      count: Number(found?.count ?? 0),
      color: MATERIAL_META[material].color,
      sharePct: totalListedWeightKg > 0 ? Math.round((weightKg / totalListedWeightKg) * 100) : 0,
    }
  }).sort((a, b) => b.weightKg - a.weightKg)

  const localityBreakdown = stats.localities
    .map((loc) => {
      const totalWeightKg = Number(loc.total_weight_kg ?? 0)
      const cap = Math.max(Number(loc.daily_capacity_kg ?? 250) * 0.25, 1)
      return {
        locality: loc.locality,
        zone: loc.zone,
        totalWeightKg: Math.round(totalWeightKg * 10) / 10,
        completedWeightKg: Math.round(Number(loc.completed_weight_kg ?? 0) * 10) / 10,
        activeWeightKg: Math.round(Number(loc.active_weight_kg ?? 0) * 10) / 10,
        co2Kg: Math.round(Number(loc.co2_kg ?? 0) * 10) / 10,
        count: Number(loc.count ?? 0),
        activeStatus: loc.active_status,
        capacityPct: Math.min(100, Math.round((Number(loc.active_weight_kg ?? 0) / cap) * 100)),
      }
    })
    .sort((a, b) => b.totalWeightKg - a.totalWeightKg)

  const statusFunnel = STATUS_SEQUENCE.map((status) => {
    const found = stats.statuses.find((s) => s.status === status)
    return {
      status,
      count: Number(found?.count ?? 0),
      weightKg: Math.round(Number(found?.weight_kg ?? 0) * 10) / 10,
    }
  })

  return {
    totalListings: Number(stats.total_listings ?? 0),
    totalListedWeightKg: Math.round(totalListedWeightKg * 10) / 10,
    totalCollectedWeightKg: Math.round(Number(stats.total_collected_kg ?? 0) * 10) / 10,
    totalRecycledWeightKg: Math.round(Number(stats.total_recycled_kg ?? 0) * 10) / 10,
    completedCount: Number(stats.completed_count ?? 0),
    activeCount: Number(stats.active_count ?? 0),
    totalCo2SavedKg: Math.round(totalCo2SavedKg * 10) / 10,
    treesEquivalent: totalCo2SavedKg > 0 ? Math.max(0.1, Math.round((totalCo2SavedKg / 21) * 10) / 10) : 0,
    smartphonesCharged: Math.round(totalCo2SavedKg / 0.0082),
    materialBreakdown,
    localityBreakdown,
    statusFunnel,
  }
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate)
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}
