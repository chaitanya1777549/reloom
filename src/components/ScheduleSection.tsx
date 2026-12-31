import { useMemo, useState, type FormEvent } from 'react'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Leaf,
  Loader2,
  MapPin,
  QrCode,
  Sparkles,
  Truck,
} from 'lucide-react'
import {
  CO2_FACTOR_BY_MATERIAL,
  MATERIAL_META,
  MATERIAL_TYPES,
  TIME_WINDOWS,
  type CreateListingInput,
  type MaterialType,
  type PickupRoute,
  type RecyclableListing,
  type TimeWindow,
} from '../types/reloom'
import { estimateCo2Kg, formatShortDate } from '../lib/analytics'
import { MaterialBadge, MaterialGlyph, ReloomLogo } from './MaterialIcon'
import { TiltCard } from './TiltCard'

function getTodayIso(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function ScheduleSection({
  routes,
  isMutating,
  onCreateListing,
  onOpenSlip,
  onJumpToTrack,
}: {
  routes: PickupRoute[]
  isMutating: boolean
  onCreateListing: (input: CreateListingInput) => Promise<RecyclableListing | null>
  onOpenSlip: (listing: RecyclableListing) => void
  onJumpToTrack: (id: string) => void
}) {
  const today = useMemo(() => getTodayIso(), [])
  const [userName, setUserName] = useState('')
  const [material, setMaterial] = useState<MaterialType>('Plastic')
  const [weight, setWeight] = useState('8.5')
  const [locality, setLocality] = useState(routes[0]?.locality || 'Sangivalasa')
  const [landmark, setLandmark] = useState('')
  const [pickupDate, setPickupDate] = useState(today)
  const [timeWindow, setTimeWindow] = useState<TimeWindow>(TIME_WINDOWS[0])
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [createdReceipt, setCreatedReceipt] = useState<RecyclableListing | null>(null)

  const effectiveLocality = routes.some((r) => r.locality === locality)
    ? locality
    : routes[0]?.locality || 'Sangivalasa'

  const activeRoute = routes.find((r) => r.locality === effectiveLocality)
  const numericWeight = Number.parseFloat(weight)
  const previewWeight = Number.isFinite(numericWeight) && numericWeight > 0 ? numericWeight : 0
  const previewCo2 = estimateCo2Kg(material, previewWeight)
  const matMeta = MATERIAL_META[material]

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {}
    if (userName.trim().length < 2) {
      nextErrors.userName = 'Please enter a resident or household name (min 2 characters).'
    }
    if (!Number.isFinite(numericWeight) || numericWeight <= 0) {
      nextErrors.weight = 'Enter a positive numeric weight in kilograms.'
    } else if (numericWeight > 1000) {
      nextErrors.weight = 'For batches above 1,000 kg, please split into separate pickups.'
    }
    if (!effectiveLocality) {
      nextErrors.locality = 'Select a Visakhapatnam neighborhood.'
    }
    if (!pickupDate) {
      nextErrors.pickupDate = 'Choose a preferred pickup date.'
    } else if (pickupDate < today) {
      nextErrors.pickupDate = 'Pickup date cannot be in the past.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    const created = await onCreateListing({
      user_name: userName.trim(),
      material_type: material,
      estimated_weight_kg: Math.round(numericWeight * 100) / 100,
      locality: effectiveLocality,
      landmark: landmark.trim(),
      pickup_date: pickupDate,
      time_window: timeWindow,
      condition_note: note.trim(),
    })

    if (created) {
      setCreatedReceipt(created)
      setUserName('')
      setLandmark('')
      setNote('')
      setErrors({})
    }
  }

  return (
    <section
      id="schedule"
      className="relative scroll-mt-20 overflow-hidden border-y border-[#102C24]/10 bg-[#E9F0E7]/65 py-20 sm:py-24"
    >
      {/* Subtle decorative glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#B5F36B]/22 blur-[100px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <p className="font-mono-tabular inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#174B37]">
            <CalendarClock className="h-3.5 w-3.5" />
            Schedule Collection Studio
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold tracking-[-0.025em] text-[#102C24] sm:text-4xl">
            Request a Doorstep EV Pickup
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#56645C] sm:text-base">
            Every entry validates live and previews your digital RELOOM pickup pass in 3D before
            persisting privately to Supabase Postgres with a unique tracking ID.
          </p>
        </motion.div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-3xl border border-[#102C24]/10 bg-white p-6 shadow-[0_24px_60px_-28px_rgba(16,44,36,0.28)] sm:p-8 lg:col-span-7"
          >
            {createdReceipt && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-6 rounded-2xl border border-[#B5F36B]/60 bg-[#102C24] p-5 text-white"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#B5F36B]" />
                    <div>
                      <p className="font-display text-base font-bold">
                        Collection Request Confirmed!
                      </p>
                      <p className="mt-0.5 text-xs text-[#E9F0E7]/80">
                        Saved to Supabase Postgres under tracking ID{' '}
                        <strong className="font-mono-tabular text-[#B5F36B]">
                          {createdReceipt.id}
                        </strong>
                        . Save this ID to track status privately (Est.{' '}
                        {createdReceipt.co2_saved_kg.toFixed(1)} kg CO₂ diverted).
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenSlip(createdReceipt)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      QR Slip
                    </button>
                    <button
                      type="button"
                      onClick={() => onJumpToTrack(createdReceipt.id)}
                      className="rounded-xl bg-[#B5F36B] px-3 py-1.5 text-xs font-bold text-[#102C24]"
                    >
                      Track Live
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 1. Material Stream Picker */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-[#174B37]">
                1. Material Stream *
              </label>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {MATERIAL_TYPES.map((mat) => {
                  const active = material === mat
                  const meta = MATERIAL_META[mat]
                  return (
                    <button
                      key={mat}
                      type="button"
                      onClick={() => setMaterial(mat)}
                      className={`group flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition-all ${
                        active
                          ? 'border-[#102C24] bg-[#102C24] text-white shadow-md -translate-y-0.5'
                          : 'border-[#102C24]/12 bg-[#F7F5EF]/75 text-[#202923] hover:border-[#174B37]/40 hover:bg-white'
                      }`}
                    >
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
                        style={{
                          backgroundColor: active ? '#B5F36B' : `${meta.color}1C`,
                          color: active ? '#102C24' : meta.color,
                        }}
                      >
                        <MaterialGlyph material={mat} className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-semibold">{mat}</span>
                      <span
                        className={`font-mono-tabular text-[10px] ${
                          active ? 'text-[#B5F36B]' : 'text-[#56645C]'
                        }`}
                      >
                        {CO2_FACTOR_BY_MATERIAL[mat]}× CO₂
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* 2. Name & Weight */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reloom-user-name"
                  className="text-xs font-bold uppercase tracking-wider text-[#174B37]"
                >
                  2. Resident / Household Name *
                </label>
                <input
                  id="reloom-user-name"
                  type="text"
                  value={userName}
                  onChange={(e) => {
                    setUserName(e.target.value)
                    if (errors.userName) setErrors((p) => ({ ...p, userName: '' }))
                  }}
                  placeholder="e.g., Block B Rep / S. Rao"
                  className={`mt-1.5 w-full rounded-2xl border px-4 py-2.5 text-sm text-[#102C24] transition focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/55 ${
                    errors.userName
                      ? 'border-rose-400 bg-rose-50/40'
                      : 'border-[#102C24]/14 bg-[#F7F5EF]/60 focus:border-[#174B37] focus:bg-white'
                  }`}
                />
                {errors.userName && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.userName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reloom-weight"
                  className="text-xs font-bold uppercase tracking-wider text-[#174B37]"
                >
                  3. Estimated Weight (kg) *
                </label>
                <input
                  id="reloom-weight"
                  type="number"
                  min="0.5"
                  max="1000"
                  step="0.5"
                  value={weight}
                  onChange={(e) => {
                    setWeight(e.target.value)
                    if (errors.weight) setErrors((p) => ({ ...p, weight: '' }))
                  }}
                  placeholder="e.g., 12.5"
                  className={`mt-1.5 w-full rounded-2xl border px-4 py-2.5 font-mono-tabular text-sm text-[#102C24] transition focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/55 ${
                    errors.weight
                      ? 'border-rose-400 bg-rose-50/40'
                      : 'border-[#102C24]/14 bg-[#F7F5EF]/60 focus:border-[#174B37] focus:bg-white'
                  }`}
                />
                <div className="mt-1.5 flex items-center gap-1.5">
                  {['2.5', '5', '10', '20'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setWeight(preset)
                        setErrors((p) => ({ ...p, weight: '' }))
                      }}
                      className="rounded-lg bg-[#E9F0E7] px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-[#174B37] transition hover:bg-[#102C24] hover:text-[#B5F36B]"
                    >
                      +{preset} kg
                    </button>
                  ))}
                </div>
                {errors.weight && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.weight}
                  </p>
                )}
              </div>
            </div>

            {/* 3. Locality & Landmark */}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="reloom-locality"
                  className="text-xs font-bold uppercase tracking-wider text-[#174B37]"
                >
                  4. Vizag Neighborhood *
                </label>
                <select
                  id="reloom-locality"
                  value={effectiveLocality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-[#102C24]/14 bg-[#F7F5EF]/60 px-4 py-2.5 text-sm font-medium text-[#102C24] transition focus:border-[#174B37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/55"
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.locality}>
                      {r.locality} ({r.zone})
                    </option>
                  ))}
                </select>
                {activeRoute && (
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[#56645C]">
                    <Truck className="h-3 w-3 text-[#174B37]" />
                    {activeRoute.hub_name} · {activeRoute.pickup_days}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="reloom-landmark"
                  className="text-xs font-bold uppercase tracking-wider text-[#174B37]"
                >
                  Landmark / Gate Note
                </label>
                <input
                  id="reloom-landmark"
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="e.g., Near ANITS Main Gate"
                  className="mt-1.5 w-full rounded-2xl border border-[#102C24]/14 bg-[#F7F5EF]/60 px-4 py-2.5 text-sm text-[#102C24] transition focus:border-[#174B37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/55"
                />
              </div>
            </div>

            {/* 4. Date & Time Window */}
            <div className="mt-5 grid gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <label
                  htmlFor="reloom-date"
                  className="text-xs font-bold uppercase tracking-wider text-[#174B37]"
                >
                  5. Preferred Date *
                </label>
                <input
                  id="reloom-date"
                  type="date"
                  min={today}
                  value={pickupDate}
                  onChange={(e) => {
                    setPickupDate(e.target.value)
                    if (errors.pickupDate) setErrors((p) => ({ ...p, pickupDate: '' }))
                  }}
                  className={`mt-1.5 w-full rounded-2xl border px-4 py-2.5 font-mono-tabular text-sm text-[#102C24] transition focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/55 ${
                    errors.pickupDate
                      ? 'border-rose-400 bg-rose-50/40'
                      : 'border-[#102C24]/14 bg-[#F7F5EF]/60 focus:border-[#174B37] focus:bg-white'
                  }`}
                />
                {errors.pickupDate && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.pickupDate}
                  </p>
                )}
              </div>

              <div className="sm:col-span-7">
                <span className="text-xs font-bold uppercase tracking-wider text-[#174B37]">
                  6. Time Window *
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {TIME_WINDOWS.map((slot) => {
                    const active = timeWindow === slot
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeWindow(slot)}
                        className={`rounded-xl border px-2.5 py-2 font-mono-tabular text-[11px] font-semibold transition ${
                          active
                            ? 'border-[#102C24] bg-[#102C24] text-[#B5F36B] shadow-sm'
                            : 'border-[#102C24]/12 bg-[#F7F5EF]/70 text-[#202923] hover:bg-[#E9F0E7]'
                        }`}
                      >
                        {slot}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Condition Note */}
            <div className="mt-5">
              <label
                htmlFor="reloom-note"
                className="text-xs font-bold uppercase tracking-wider text-[#174B37]"
              >
                Segregation / Condition Note
              </label>
              <textarea
                id="reloom-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={`Optional — e.g., ${matMeta.prepTip}`}
                className="mt-1.5 w-full resize-none rounded-2xl border border-[#102C24]/14 bg-[#F7F5EF]/60 px-4 py-2.5 text-sm text-[#102C24] transition focus:border-[#174B37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/55"
              />
            </div>

            <button
              type="submit"
              disabled={isMutating}
              className="btn-magnetic mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#102C24] px-6 py-3.5 text-sm font-bold text-[#B5F36B] shadow-[0_16px_38px_-14px_rgba(16,44,36,0.55)] hover:bg-[#174B37] disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
            >
              {isMutating ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  Saving to Supabase Postgres...
                </>
              ) : (
                <>
                  <Sparkles className="h-4.5 w-4.5" />
                  Submit Collection Request
                </>
              )}
            </button>
          </form>

          {/* Live 3D-Tilted Pickup Pass Preview */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <p className="mb-3 font-mono-tabular text-xs font-semibold uppercase tracking-[0.16em] text-[#174B37]">
              Live 3D Pass Preview · Tilt with cursor
            </p>
            <TiltCard
              maxTilt={8}
              glareColor="rgba(181, 243, 107, 0.25)"
              className="overflow-hidden rounded-[28px] border border-[#B5F36B]/25 bg-[#102C24] text-white shadow-[0_32px_70px_-24px_rgba(16,44,36,0.55)]"
            >
              <div
                className="h-2 w-full transition-colors duration-300"
                style={{ backgroundColor: matMeta.color }}
              />
              <div className="bg-forest-grid p-6 sm:p-7">
                <div className="flex items-center justify-between gap-2">
                  <ReloomLogo light />
                  <span className="rounded-full border border-[#B5F36B]/30 bg-[#B5F36B]/10 px-2.5 py-1 font-mono-tabular text-[11px] font-semibold text-[#B5F36B]">
                    DRAFT PASS
                  </span>
                </div>

                <div className="mt-6 flex items-end justify-between gap-4 border-b border-white/12 pb-6">
                  <div>
                    <MaterialBadge material={material} dark />
                    <p className="mt-3 font-display text-5xl font-bold tracking-tight text-white">
                      {previewWeight.toFixed(1)}
                      <span className="ml-1.5 text-xl font-medium text-[#E9F0E7]/65">kg</span>
                    </p>
                    <p className="mt-1 text-sm text-[#E9F0E7]/85">
                      {userName.trim() || 'Your Household Name'}
                    </p>
                  </div>

                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 shadow-lg transition-colors duration-300"
                    style={{ backgroundColor: `${matMeta.color}30`, color: '#B5F36B' }}
                  >
                    <MaterialGlyph material={material} className="h-8 w-8" />
                  </div>
                </div>

                {/* Live CO2 impact highlight */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-[#E9F0E7]/65">
                      <Leaf className="h-3.5 w-3.5 text-[#B5F36B]" />
                      CO₂ Saved
                    </p>
                    <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#B5F36B]">
                      {previewCo2.toFixed(1)}{' '}
                      <span className="text-xs font-medium text-[#E9F0E7]/70">kg</span>
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5">
                    <p className="text-[11px] uppercase tracking-wide text-[#E9F0E7]/65">
                      Phone Charges
                    </p>
                    <p className="mt-1 font-mono-tabular text-2xl font-bold text-white">
                      {Math.round(previewCo2 / 0.0082).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* Route info */}
                <div className="mt-5 space-y-2.5 rounded-2xl border border-white/10 bg-black/20 p-4 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[#E9F0E7]/70">
                      <MapPin className="h-3.5 w-3.5 text-[#B5F36B]" />
                      Locality
                    </span>
                    <span className="font-semibold text-white">{effectiveLocality}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#E9F0E7]/70">Pickup Date</span>
                    <span className="font-mono-tabular font-semibold text-white">
                      {pickupDate ? formatShortDate(pickupDate) : 'Select date'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#E9F0E7]/70">Window</span>
                    <span className="font-mono-tabular font-semibold text-[#B5F36B]">
                      {timeWindow}
                    </span>
                  </div>
                  {activeRoute && (
                    <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                      <span className="text-[#E9F0E7]/70">Assigned EV</span>
                      <span className="font-mono-tabular text-white">
                        {activeRoute.vehicle_code} · {activeRoute.hub_name}
                      </span>
                    </div>
                  )}
                </div>

                <p className="mt-4 text-[11px] leading-relaxed text-[#E9F0E7]/65">
                  <strong className="text-[#B5F36B]">Prep tip:</strong> {matMeta.prepTip}
                </p>
              </div>
            </TiltCard>
          </div>
        </div>
      </div>
    </section>
  )
}
