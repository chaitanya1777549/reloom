export type MaterialType = 'Plastic' | 'Paper' | 'E-waste' | 'Glass' | 'Metal'

export type PickupStatus = 'Listed' | 'Pickup Scheduled' | 'Collected' | 'Recycled'

export type UserRole = 'Resident' | 'Collector (Demo)'

export const TIME_WINDOWS = [
  '07:00 – 09:30 AM',
  '10:00 – 12:30 PM',
  '02:00 – 04:30 PM',
  '05:00 – 07:30 PM',
] as const

export type TimeWindow = (typeof TIME_WINDOWS)[number]

export const MATERIAL_TYPES: MaterialType[] = [
  'Plastic',
  'Paper',
  'E-waste',
  'Glass',
  'Metal',
]

export const STATUS_SEQUENCE: PickupStatus[] = [
  'Listed',
  'Pickup Scheduled',
  'Collected',
  'Recycled',
]

export interface PickupRoute {
  id: string
  locality: string
  zone: string
  hub_name: string
  collector_team: string
  vehicle_code: string
  primary_window: string
  backup_window: string
  pickup_days: string
  lat: number
  lng: number
  daily_capacity_kg: number
  active_status: 'On Schedule' | 'En Route' | 'High Demand'
  created_at: string
}

export interface RecyclableListing {
  id: string
  user_name: string
  material_type: MaterialType
  estimated_weight_kg: number
  locality: string
  landmark: string
  pickup_date: string
  time_window: TimeWindow
  condition_note: string
  status: PickupStatus
  co2_saved_kg: number
  created_at: string
  updated_at: string
}

export interface StatusEvent {
  id: number
  listing_id: string
  status: PickupStatus
  actor_role: 'Resident' | 'Verified Collector' | 'System'
  note: string
  created_at: string
}

export interface CreateListingInput {
  user_name: string
  material_type: MaterialType
  estimated_weight_kg: number
  locality: string
  landmark: string
  pickup_date: string
  time_window: TimeWindow
  condition_note: string
}

export interface CollectorProfile {
  id: string
  full_name: string
  team_name: string
  vehicle_code: string
  locality: string
  zone: string
}

export interface PublicImpactStats {
  total_listings: number
  total_listed_kg: number
  total_collected_kg: number
  total_recycled_kg: number
  completed_count: number
  active_count: number
  total_co2_kg: number
  materials: Array<{
    material_type: MaterialType
    count: number
    weight_kg: number
    co2_kg: number
  }>
  localities: Array<{
    locality: string
    zone: string
    active_status: PickupRoute['active_status']
    daily_capacity_kg: number
    count: number
    total_weight_kg: number
    completed_weight_kg: number
    active_weight_kg: number
    co2_kg: number
  }>
  statuses: Array<{
    status: PickupStatus
    count: number
    weight_kg: number
  }>
}

export interface ToastMessage {
  id: string
  title: string
  description?: string
  variant: 'success' | 'info' | 'error'
}

export const CO2_FACTOR_BY_MATERIAL: Record<MaterialType, number> = {
  Plastic: 2.5,
  Paper: 1.3,
  'E-waste': 4.8,
  Glass: 0.6,
  Metal: 3.9,
}

export const MATERIAL_META: Record<
  MaterialType,
  {
    color: string
    softBg: string
    border: string
    text: string
    darkChip: string
    description: string
    prepTip: string
    unitLabel: string
  }
> = {
  Plastic: {
    color: '#0D9488',
    softBg: 'bg-teal-50',
    border: 'border-teal-200/80',
    text: 'text-teal-800',
    darkChip: 'bg-teal-500/15 text-teal-200 border-teal-400/30',
    description: 'PET bottles, HDPE jugs, clean rigid tubs',
    prepTip: 'Rinse dry & crush flat to save van volume.',
    unitLabel: 'Polymer Stream',
  },
  Paper: {
    color: '#C27803',
    softBg: 'bg-amber-50',
    border: 'border-amber-200/80',
    text: 'text-amber-800',
    darkChip: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
    description: 'Cartons, notebooks, newspapers, dry sheets',
    prepTip: 'Tie flat with twine and keep away from moisture.',
    unitLabel: 'Fiber Stream',
  },
  'E-waste': {
    color: '#E05A2B',
    softBg: 'bg-orange-50',
    border: 'border-orange-200/80',
    text: 'text-orange-800',
    darkChip: 'bg-orange-500/15 text-orange-200 border-orange-400/30',
    description: 'Chargers, routers, peripherals, small batteries',
    prepTip: 'Tape battery terminals and pack loose cables in a box.',
    unitLabel: 'Circuit Stream',
  },
  Glass: {
    color: '#0369A1',
    softBg: 'bg-sky-50',
    border: 'border-sky-200/80',
    text: 'text-sky-800',
    darkChip: 'bg-sky-500/15 text-sky-200 border-sky-400/30',
    description: 'Clear, green & amber bottles, mason jars',
    prepTip: 'Group intact jars upright inside padded crates.',
    unitLabel: 'Silica Stream',
  },
  Metal: {
    color: '#475569',
    softBg: 'bg-slate-100',
    border: 'border-slate-300/80',
    text: 'text-slate-800',
    darkChip: 'bg-slate-400/15 text-slate-200 border-slate-400/30',
    description: 'Aluminium cans, steel tins, brass & scrap cookware',
    prepTip: 'Remove food residue and separate sharp edges.',
    unitLabel: 'Alloy Stream',
  },
}

export const STATUS_META: Record<
  PickupStatus,
  {
    bg: string
    text: string
    dot: string
    border: string
    stepIndex: number
    summary: string
    actionLabel?: string
    nextStatus?: PickupStatus
  }
> = {
  Listed: {
    bg: 'bg-[#E9F0E7]',
    text: 'text-[#174B37]',
    dot: 'bg-[#64748B]',
    border: 'border-[#174B37]/15',
    stepIndex: 0,
    summary: 'Awaiting neighborhood EV route slot confirmation',
    actionLabel: 'Confirm Pickup',
    nextStatus: 'Pickup Scheduled',
  },
  'Pickup Scheduled': {
    bg: 'bg-amber-50',
    text: 'text-amber-900',
    dot: 'bg-amber-500',
    border: 'border-amber-200',
    stepIndex: 1,
    summary: 'Assigned to local Vizag collector time window',
    actionLabel: 'Mark Collected',
    nextStatus: 'Collected',
  },
  Collected: {
    bg: 'bg-sky-50',
    text: 'text-sky-900',
    dot: 'bg-sky-500',
    border: 'border-sky-200',
    stepIndex: 2,
    summary: 'Weighed at doorstep & en route to MRF facility',
    actionLabel: 'Confirm Recycled',
    nextStatus: 'Recycled',
  },
  Recycled: {
    bg: 'bg-[#102C24]',
    text: 'text-[#B5F36B]',
    dot: 'bg-[#B5F36B]',
    border: 'border-[#B5F36B]/40',
    stepIndex: 3,
    summary: 'Processed at Material Recovery Facility & diverted',
  },
}
