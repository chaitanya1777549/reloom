import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { mapPublicImpactStats } from '../lib/analytics'
import type {
  CollectorProfile,
  CreateListingInput,
  PickupRoute,
  PickupStatus,
  PublicImpactStats,
  RecyclableListing,
  StatusEvent,
  ToastMessage,
  UserRole,
} from '../types/reloom'

const COLLECTOR_SESSION_KEY = 'reloom_collector_session'
const MY_LISTINGS_KEY = 'reloom_my_listing_ids'

function normalizeListing(raw: RecyclableListing): RecyclableListing {
  return {
    ...raw,
    estimated_weight_kg: Number(raw.estimated_weight_kg),
    co2_saved_kg: Number(raw.co2_saved_kg),
  }
}

function readStoredMyIds(): string[] {
  try {
    const raw = localStorage.getItem(MY_LISTINGS_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function saveStoredMyIds(ids: string[]) {
  try {
    localStorage.setItem(MY_LISTINGS_KEY, JSON.stringify(ids.slice(0, 12)))
  } catch {
    // ignore quota errors
  }
}

export function useReloomData() {
  const [routes, setRoutes] = useState<PickupRoute[]>([])
  const [publicStats, setPublicStats] = useState<PublicImpactStats | null>(null)
  const [collector, setCollector] = useState<CollectorProfile | null>(null)
  const [collectorListings, setCollectorListings] = useState<RecyclableListing[]>([])
  const [eventsByListing, setEventsByListing] = useState<Record<string, StatusEvent[]>>({})
  const [trackedListing, setTrackedListing] = useState<RecyclableListing | null>(null)
  const [trackedEvents, setTrackedEvents] = useState<StatusEvent[]>([])
  const [trackedError, setTrackedError] = useState<string | null>(null)
  const [trackingBusy, setTrackingBusy] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null)
  const [myListingIds, setMyListingIds] = useState<string[]>(() => readStoredMyIds())

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [isMutating, setIsMutating] = useState(false)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const toastTimers = useRef<Record<string, number>>({})

  const role: UserRole = collector ? 'Collector (Demo)' : 'Resident'

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }])
      const timer = window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
        delete toastTimers.current[id]
      }, 4200)
      toastTimers.current[id] = timer
    },
    []
  )

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
    if (toastTimers.current[id]) {
      window.clearTimeout(toastTimers.current[id])
      delete toastTimers.current[id]
    }
  }, [])

  useEffect(() => {
    const timers = toastTimers.current
    return () => {
      Object.values(timers).forEach((t) => window.clearTimeout(t))
    }
  }, [])

  const fetchPublicData = useCallback(async (silent = false) => {
    if (!isSupabaseConfigured || !supabase) {
      setError('Supabase environment variables are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.')
      setLoading(false)
      return
    }
    if (!silent) {
      setLoading(true)
      setError(null)
    }

    try {
      const [routesRes, statsRes] = await Promise.all([
        supabase.from('pickup_routes').select('*').order('locality', { ascending: true }),
        supabase.rpc('get_public_impact_stats'),
      ])

      if (routesRes.error) throw routesRes.error
      if (statsRes.error) throw statsRes.error

      setRoutes((routesRes.data ?? []) as PickupRoute[])
      setPublicStats((statsRes.data ?? null) as PublicImpactStats | null)
      setError(null)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Supabase Postgres database.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchCollectorListings = useCallback(async (collectorId: string, locality: string) => {
    if (!supabase) return false
    const { data, error: rpcError } = await supabase.rpc('get_collector_listings', {
      p_collector_id: collectorId,
      p_locality: locality,
    })

    if (rpcError || !data) {
      return false
    }

    const payload = data as {
      collector: CollectorProfile
      listings: RecyclableListing[]
      events: StatusEvent[]
    }

    setCollector(payload.collector)
    setCollectorListings((payload.listings ?? []).map(normalizeListing))
    const grouped: Record<string, StatusEvent[]> = {}
    for (const evt of payload.events ?? []) {
      if (!grouped[evt.listing_id]) grouped[evt.listing_id] = []
      grouped[evt.listing_id].push(evt)
    }
    setEventsByListing(grouped)
    return true
  }, [])

  useEffect(() => {
    void fetchPublicData().then(async () => {
      try {
        const saved = sessionStorage.getItem(COLLECTOR_SESSION_KEY)
        if (saved) {
          const parsed = JSON.parse(saved) as { id: string; locality: string }
          if (parsed?.id && parsed?.locality) {
            const ok = await fetchCollectorListings(parsed.id, parsed.locality)
            if (!ok) {
              sessionStorage.removeItem(COLLECTOR_SESSION_KEY)
            }
          }
        }
      } catch {
        sessionStorage.removeItem(COLLECTOR_SESSION_KEY)
      }
    })
  }, [fetchPublicData, fetchCollectorListings])

  const verifyCollector = useCallback(
    async (collectorId: string, locality: string): Promise<{ ok: boolean; error?: string }> => {
      if (!supabase) return { ok: false, error: 'Database is not connected.' }
      setVerifying(true)
      try {
        const { data, error: rpcError } = await supabase.rpc('verify_collector', {
          p_collector_id: collectorId,
          p_locality: locality,
        })
        if (rpcError) throw rpcError
        const res = data as { verified: boolean; collector?: CollectorProfile; error?: string }
        if (!res?.verified || !res.collector) {
          return { ok: false, error: res?.error || 'Invalid Collector ID or locality mismatch.' }
        }

        const loaded = await fetchCollectorListings(res.collector.id, res.collector.locality)
        if (!loaded) {
          return { ok: false, error: 'Unable to load assigned locality listings.' }
        }

        sessionStorage.setItem(
          COLLECTOR_SESSION_KEY,
          JSON.stringify({ id: res.collector.id, locality: res.collector.locality })
        )
        pushToast(
          `Verified · ${res.collector.locality}`,
          `${res.collector.full_name} (${res.collector.vehicle_code}) unlocked.`,
          'success'
        )
        return { ok: true }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Verification failed.'
        return { ok: false, error: msg }
      } finally {
        setVerifying(false)
      }
    },
    [fetchCollectorListings, pushToast]
  )

  const signOutCollector = useCallback(() => {
    setCollector(null)
    setCollectorListings([])
    setEventsByListing({})
    sessionStorage.removeItem(COLLECTOR_SESSION_KEY)
    pushToast('Collector session locked', 'Returned to private Resident View.', 'info')
  }, [pushToast])

  const trackListingById = useCallback(
    async (listingId: string, silent = false): Promise<RecyclableListing | null> => {
      if (!supabase) return null
      const clean = listingId.trim().toUpperCase()
      if (!clean) {
        if (!silent) setTrackedError('Enter your tracking ID (e.g., RLM-7F3K9Q).')
        return null
      }
      if (!silent) {
        setTrackingBusy(true)
        setTrackedError(null)
      }
      try {
        const { data, error: rpcError } = await supabase.rpc('track_listing_by_id', {
          p_listing_id: clean,
        })
        if (rpcError) throw rpcError
        const res = data as {
          found: boolean
          listing?: RecyclableListing
          events?: StatusEvent[]
          error?: string
        }
        if (!res?.found || !res.listing) {
          if (!silent) {
            setTrackedListing(null)
            setTrackedEvents([])
            setTrackedError(res?.error || `No request found for ID ${clean}.`)
          }
          return null
        }
        const norm = normalizeListing(res.listing)
        setTrackedListing(norm)
        setTrackedEvents(res.events ?? [])
        setTrackedError(null)
        setLastSyncedAt(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
        if (!silent) {
          setMyListingIds((prev) => {
            const next = [norm.id, ...prev.filter((id) => id !== norm.id)]
            saveStoredMyIds(next)
            return next
          })
        }
        return norm
      } catch (err) {
        if (!silent) setTrackedError(err instanceof Error ? err.message : 'Lookup failed.')
        return null
      } finally {
        if (!silent) setTrackingBusy(false)
      }
    },
    []
  )

  // Live auto-sync every 6 seconds for the single listing a resident is actively tracking
  useEffect(() => {
    if (collector || !trackedListing?.id) return
    const activeId = trackedListing.id
    const interval = window.setInterval(() => {
      void trackListingById(activeId, true)
    }, 6000)
    return () => window.clearInterval(interval)
  }, [collector, trackedListing?.id, trackListingById])

  const createListing = useCallback(
    async (input: CreateListingInput): Promise<RecyclableListing | null> => {
      if (!supabase) {
        pushToast('Database disconnected', 'Check Supabase environment configuration.', 'error')
        return null
      }
      setIsMutating(true)
      try {
        const { data, error: rpcError } = await supabase.rpc('create_resident_listing', {
          p_user_name: input.user_name.trim(),
          p_material_type: input.material_type,
          p_estimated_weight_kg: Number(input.estimated_weight_kg),
          p_locality: input.locality,
          p_landmark: input.landmark.trim(),
          p_pickup_date: input.pickup_date,
          p_time_window: input.time_window,
          p_condition_note: input.condition_note.trim(),
        })

        if (rpcError) throw rpcError

        const res = data as { listing: RecyclableListing; event: StatusEvent }
        const created = normalizeListing(res.listing)

        // Save ID locally for this resident's quick-access convenience
        setMyListingIds((prev) => {
          const next = [created.id, ...prev.filter((id) => id !== created.id)]
          saveStoredMyIds(next)
          return next
        })

        // Also show immediately in Tracker for this resident
        setTrackedListing(created)
        setTrackedEvents([res.event])
        setTrackedError(null)

        // Refresh public aggregates and (if verified for same locality) collector queue
        await fetchPublicData(true)
        if (collector && collector.locality === created.locality) {
          await fetchCollectorListings(collector.id, collector.locality)
        }

        pushToast(
          `Request ${created.id} saved`,
          `Save your ID to track your ${created.material_type} pickup in ${created.locality}.`,
          'success'
        )
        return created
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to save listing.'
        pushToast('Could not create listing', msg, 'error')
        return null
      } finally {
        setIsMutating(false)
      }
    },
    [collector, fetchCollectorListings, fetchPublicData, pushToast]
  )

  const updateListingStatus = useCallback(
    async (listingId: string, nextStatus: PickupStatus, customNote?: string): Promise<boolean> => {
      if (!supabase || !collector) {
        pushToast('Collector verification required', 'Verify your Collector ID first.', 'error')
        return false
      }
      setIsMutating(true)
      try {
        const { data, error: rpcError } = await supabase.rpc('update_listing_status_as_collector', {
          p_collector_id: collector.id,
          p_locality: collector.locality,
          p_listing_id: listingId,
          p_next_status: nextStatus,
          p_note: customNote ?? null,
        })

        if (rpcError) throw rpcError

        const res = data as { listing: RecyclableListing; event: StatusEvent }
        const updated = normalizeListing(res.listing)

        setCollectorListings((prev) => prev.map((l) => (l.id === listingId ? updated : l)))
        setEventsByListing((prev) => ({
          ...prev,
          [listingId]: [...(prev[listingId] ?? []), res.event],
        }))
        if (trackedListing?.id === listingId) {
          setTrackedListing(updated)
          setTrackedEvents((prev) => [...prev, res.event])
        }
        await fetchPublicData(true)

        pushToast(`${listingId} → ${nextStatus}`, `Updated by ${collector.id} in Postgres.`, 'success')
        return true
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Status update failed.'
        pushToast('Update failed', msg, 'error')
        return false
      } finally {
        setIsMutating(false)
      }
    },
    [collector, fetchPublicData, pushToast, trackedListing?.id]
  )

  const deleteListing = useCallback(
    async (listingId: string): Promise<boolean> => {
      if (!supabase || !collector) return false
      setIsMutating(true)
      try {
        const { error: rpcError } = await supabase.rpc('delete_listing_as_collector', {
          p_collector_id: collector.id,
          p_locality: collector.locality,
          p_listing_id: listingId,
        })
        if (rpcError) throw rpcError

        setCollectorListings((prev) => prev.filter((l) => l.id !== listingId))
        setEventsByListing((prev) => {
          const next = { ...prev }
          delete next[listingId]
          return next
        })
        if (trackedListing?.id === listingId) {
          setTrackedListing(null)
          setTrackedEvents([])
        }
        await fetchPublicData(true)
        pushToast(`Removed ${listingId}`, 'Deleted from Supabase Postgres.', 'info')
        return true
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Delete failed.'
        pushToast('Could not remove listing', msg, 'error')
        return false
      } finally {
        setIsMutating(false)
      }
    },
    [collector, fetchPublicData, pushToast, trackedListing?.id]
  )

  const impact = useMemo(() => mapPublicImpactStats(publicStats), [publicStats])

  return {
    routes,
    impact,
    collector,
    collectorListings,
    eventsByListing,
    trackedListing,
    trackedEvents,
    trackedError,
    trackingBusy,
    lastSyncedAt,
    myListingIds,
    loading,
    error,
    verifying,
    isMutating,
    role,
    toasts,
    dismissToast,
    pushToast,
    refetch: () => fetchPublicData(false),
    verifyCollector,
    signOutCollector,
    trackListingById,
    createListing,
    updateListingStatus,
    deleteListing,
  }
}
