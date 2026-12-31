import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react'
import type { PickupRoute } from '../types/reloom'
import { validateCollectorId } from '../lib/validation'

export function CollectorAuthModal({
  open,
  routes,
  verifying,
  onClose,
  onVerify,
}: {
  open: boolean
  routes: PickupRoute[]
  verifying: boolean
  onClose: () => void
  onVerify: (collectorId: string, locality: string) => Promise<{ ok: boolean; error?: string }>
}) {
  const [locality, setLocality] = useState(routes[0]?.locality || 'Sangivalasa')
  const [collectorId, setCollectorId] = useState('')
  const [showId, setShowId] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  if (!open) return null

  const effectiveLocality = routes.some((r) => r.locality === locality)
    ? locality
    : routes[0]?.locality || 'Sangivalasa'

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const clean = collectorId.trim().toUpperCase()
    const formatErr = validateCollectorId(clean)
    if (formatErr) {
      setErrorMsg(formatErr)
      return
    }
    setErrorMsg(null)
    const res = await onVerify(clean, effectiveLocality)
    if (res.ok) {
      setCollectorId('')
      setErrorMsg(null)
      onClose()
    } else {
      setErrorMsg(res.error || 'Verification failed. Check your locality and Collector ID.')
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[75] flex items-center justify-center bg-[#091B16]/82 p-4 backdrop-blur-md"
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="collector-auth-title"
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#B5F36B]/25 bg-[#0B211A] text-white shadow-2xl"
        >
          <div className="bg-forest-grid px-6 pt-6 pb-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B5F36B] text-[#102C24] shadow-[0_0_24px_-6px_rgba(181,243,107,0.75)]">
                  <ShieldCheck className="h-5.5 w-5.5" />
                </span>
                <div>
                  <h3 id="collector-auth-title" className="font-display text-lg font-bold text-white">
                    Collector Verification
                  </h3>
                  <p className="text-xs text-[#E9F0E7]/72">
                    Locality-scoped access verified via Supabase
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
                aria-label="Close collector verification modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-white/10 bg-black/25 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#E9F0E7]/78">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B5F36B]" />
              <span>
                Household listings are locked by Postgres RLS. Only verified collectors can view
                and update requests assigned to their neighborhood.
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4 bg-white p-6 text-[#202923]">
            <div>
              <label
                htmlFor="collector-locality"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#174B37]"
              >
                <MapPin className="h-3.5 w-3.5" />
                Assigned Locality
              </label>
              <select
                id="collector-locality"
                value={effectiveLocality}
                onChange={(e) => {
                  setLocality(e.target.value)
                  if (errorMsg) setErrorMsg(null)
                }}
                className="mt-1.5 w-full rounded-2xl border border-[#102C24]/14 bg-[#F7F5EF] px-4 py-2.5 text-sm font-medium text-[#102C24] focus:border-[#174B37] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/55"
              >
                {routes.map((r) => (
                  <option key={r.id} value={r.locality}>
                    {r.locality} ({r.zone})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="collector-id-input"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#174B37]"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Collector ID
              </label>
              <div className="relative mt-1.5">
                <input
                  id="collector-id-input"
                  type={showId ? 'text' : 'password'}
                  autoComplete="off"
                  value={collectorId}
                  onChange={(e) => {
                    setCollectorId(e.target.value.toUpperCase())
                    if (errorMsg) setErrorMsg(null)
                  }}
                  onBlur={() => {
                    if (collectorId.trim() !== '') {
                      setErrorMsg(validateCollectorId(collectorId) ?? null)
                    }
                  }}
                  placeholder="COL-VZG-XXX"
                  className={`w-full rounded-2xl border px-4 py-2.5 pr-11 font-mono-tabular text-sm tracking-wider text-[#102C24] transition focus:outline-none focus:ring-2 focus:ring-[#B5F36B]/55 ${
                    errorMsg
                      ? 'border-rose-400 bg-rose-50/40'
                      : 'border-[#102C24]/14 bg-[#F7F5EF] focus:border-[#174B37] focus:bg-white'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowId((v) => !v)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-[#56645C] hover:bg-[#E9F0E7]"
                  aria-label={showId ? 'Hide Collector ID' : 'Show Collector ID'}
                >
                  {showId ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="mt-1 text-[11px] text-[#56645C]">
                Format: <span className="font-mono-tabular">COL-VZG-101</span> (must match your assigned hub)
              </p>
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={verifying}
                className="btn-magnetic flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#102C24] px-5 py-3 text-sm font-bold text-[#B5F36B] hover:bg-[#174B37] disabled:opacity-65"
              >
                {verifying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    Verify &amp; Unlock Route
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-2xl border border-[#102C24]/15 bg-[#F7F5EF] px-4 py-3 text-sm font-semibold text-[#202923] transition hover:bg-[#E9F0E7]"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
