import { MATERIAL_TYPES, TIME_WINDOWS, type MaterialType, type TimeWindow } from '../types/reloom'

export const COLLECTOR_ID_REGEX = /^COL-VZG-[0-9]{3,}$/
export const TRACKING_ID_REGEX = /^RLM-[A-Z0-9]{4,8}$/

export function getTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function getMaxPickupDateIso(daysAhead = 90): string {
  const now = new Date()
  now.setDate(now.getDate() + daysAhead)
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export interface ScheduleValidationValues {
  userName: string
  material: MaterialType
  weight: string
  locality: string
  landmark: string
  pickupDate: string
  timeWindow: TimeWindow
  note: string
}

export type ScheduleFieldErrors = Partial<Record<keyof ScheduleValidationValues, string>>

export function validateScheduleField(
  field: keyof ScheduleValidationValues,
  values: ScheduleValidationValues,
  validLocalities: string[]
): string | undefined {
  const today = getTodayIso()
  const maxDate = getMaxPickupDateIso(90)

  switch (field) {
    case 'userName': {
      const name = values.userName.trim()
      if (!name) return 'Resident or household name is required.'
      if (name.length < 2) return 'Name must be at least 2 characters.'
      if (name.length > 80) return 'Name cannot exceed 80 characters.'
      if (!/[A-Za-z]/.test(name)) return 'Name must include letters (not numbers or symbols only).'
      return undefined
    }
    case 'material': {
      if (!MATERIAL_TYPES.includes(values.material)) return 'Select a valid material stream.'
      return undefined
    }
    case 'weight': {
      const raw = values.weight.trim()
      if (!raw) return 'Estimated weight is required.'
      if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
        return 'Enter a positive number with up to 2 decimal places (e.g., 8.5).'
      }
      const num = Number(raw)
      if (!Number.isFinite(num) || num < 0.5) {
        return 'Minimum pickup weight is 0.5 kg.'
      }
      if (num > 1000) {
        return 'Maximum single pickup is 1,000 kg. Please split larger loads.'
      }
      return undefined
    }
    case 'locality': {
      if (!values.locality.trim()) return 'Please select a Visakhapatnam neighborhood.'
      if (validLocalities.length > 0 && !validLocalities.includes(values.locality)) {
        return 'Selected neighborhood is not on an active EV route.'
      }
      return undefined
    }
    case 'landmark': {
      if (values.landmark.trim().length > 120) {
        return 'Landmark / gate note cannot exceed 120 characters.'
      }
      return undefined
    }
    case 'pickupDate': {
      if (!values.pickupDate) return 'Preferred pickup date is required.'
      if (!/^\d{4}-\d{2}-\d{2}$/.test(values.pickupDate)) {
        return 'Enter a valid calendar date.'
      }
      if (values.pickupDate < today) return 'Pickup date cannot be in the past.'
      if (values.pickupDate > maxDate) return 'Pick a date within the next 90 days.'
      return undefined
    }
    case 'timeWindow': {
      if (!TIME_WINDOWS.includes(values.timeWindow)) return 'Select a valid pickup time window.'
      return undefined
    }
    case 'note': {
      if (values.note.trim().length > 300) {
        return 'Condition note cannot exceed 300 characters.'
      }
      return undefined
    }
  }
}

export function validateScheduleForm(
  values: ScheduleValidationValues,
  validLocalities: string[]
): ScheduleFieldErrors {
  const fields: Array<keyof ScheduleValidationValues> = [
    'userName',
    'material',
    'weight',
    'locality',
    'landmark',
    'pickupDate',
    'timeWindow',
    'note',
  ]
  const errors: ScheduleFieldErrors = {}
  for (const field of fields) {
    const err = validateScheduleField(field, values, validLocalities)
    if (err) errors[field] = err
  }
  return errors
}

export function validateCollectorId(raw: string): string | undefined {
  const clean = raw.trim().toUpperCase()
  if (!clean) return 'Collector ID is required.'
  if (!COLLECTOR_ID_REGEX.test(clean)) {
    return 'Invalid format. Use COL-VZG-XXX (e.g., COL-VZG-101).'
  }
  return undefined
}

export function validateTrackingId(raw: string): string | undefined {
  const clean = raw.trim().toUpperCase()
  if (!clean) return 'Tracking ID is required.'
  if (!TRACKING_ID_REGEX.test(clean)) {
    return 'Invalid format. Enter a code like RLM-7F3K9Q or RLM-2401.'
  }
  return undefined
}
