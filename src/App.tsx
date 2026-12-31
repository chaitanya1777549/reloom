import { useEffect, useMemo, useRef, useState } from 'react'
import { useReloomData } from './hooks/useReloomData'
import { Navbar } from './components/Navbar'
import { ScrollProgressBar } from './components/ScrollProgressBar'
import { KineticTicker } from './components/KineticTicker'
import { EcoSparkBurst } from './components/EcoSparkBurst'
import { HeroSection } from './components/HeroSection'
import { MarketplaceSection } from './components/MarketplaceSection'
import { ScheduleSection } from './components/ScheduleSection'
import { TrackerSection } from './components/TrackerSection'
import { ImpactDashboard } from './components/ImpactDashboard'
import { Footer } from './components/Footer'
import { PickupSlipModal } from './components/PickupSlipModal'
import { CertificateModal } from './components/CertificateModal'
import { CompareModal } from './components/CompareModal'
import { CollectorAuthModal } from './components/CollectorAuthModal'
import { DedicatedTrackView } from './components/DedicatedTrackView'
import { ToastContainer } from './components/ToastContainer'
import type { PickupStatus, RecyclableListing, StatusEvent } from './types/reloom'

function readTrackParam(): string | null {
  if (typeof window === 'undefined') return null
  const val = new URLSearchParams(window.location.search).get('track')?.trim().toUpperCase()
  return val || null
}

export default function App() {
  const {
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
    toasts,
    dismissToast,
    pushToast,
    refetch,
    verifyCollector,
    signOutCollector,
    trackListingById,
    createListing,
    updateListingStatus,
    deleteListing,
  } = useReloomData()

  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [directTrackId, setDirectTrackId] = useState<string | null>(() => readTrackParam())
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(() => readTrackParam())
  const [slipListing, setSlipListing] = useState<RecyclableListing | null>(null)
  const [certState, setCertState] = useState<{
    listing: RecyclableListing
    events: StatusEvent[]
  } | null>(null)
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [compareOpen, setCompareOpen] = useState(false)
  const [sparkKey, setSparkKey] = useState(0)
  const deepLinkHandled = useRef(false)

  // Instant QR Scan-to-Track: immediately fetch the listing from Postgres without waiting for full page
  useEffect(() => {
    if (!directTrackId || deepLinkHandled.current) return
    deepLinkHandled.current = true
    void trackListingById(directTrackId)
  }, [directTrackId, trackListingById])

  const handleExitDirectTrack = () => {
    setDirectTrackId(null)
    if (window.location.search.includes('track=')) {
      const url = new URL(window.location.href)
      url.searchParams.delete('track')
      window.history.replaceState({}, '', url.pathname + url.search + url.hash)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const compareListings = useMemo(
    () =>
      compareIds
        .map((id) => collectorListings.find((l) => l.id === id))
        .filter((l): l is RecyclableListing => Boolean(l)),
    [compareIds, collectorListings]
  )

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id)
      if (prev.length >= 3) {
        pushToast('Compare limit reached', 'You can compare up to 3 listings at once.', 'info')
        return prev
      }
      return [...prev, id]
    })
  }

  const handleJumpToTrack = (id: string) => {
    setSelectedTrackId(id)
    if (!collector) {
      void trackListingById(id)
    }
    const el = document.getElementById('tracker')
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSignOut = () => {
    setCompareIds([])
    setCompareOpen(false)
    setSelectedTrackId(null)
    signOutCollector()
  }

  const handleUpdateStatus = async (id: string, nextStatus: PickupStatus): Promise<boolean> => {
    const ok = await updateListingStatus(id, nextStatus)
    if (ok && nextStatus === 'Recycled') {
      setSparkKey((k) => k + 1)
    }
    return ok
  }

  const slipRoute = slipListing
    ? routes.find((r) => r.locality === slipListing.locality)
    : undefined

  const certRoute = certState
    ? routes.find((r) => r.locality === certState.listing.locality)
    : undefined

  // Dedicated standalone QR Scan-to-Track View (never lands on Hero or asks for ID!)
  if (directTrackId) {
    const directRoute = trackedListing
      ? routes.find((r) => r.locality === trackedListing.locality)
      : undefined

    return (
      <div className="min-h-screen bg-[#0B2019] text-white print:min-h-0 print:bg-white">
        <DedicatedTrackView
          requestedId={directTrackId}
          listing={trackedListing}
          events={trackedEvents}
          route={directRoute}
          error={trackedError}
          busy={trackingBusy}
          lastSyncedAt={lastSyncedAt}
          onRefresh={() => void trackListingById(directTrackId)}
          onOpenSlip={(listing) => setSlipListing(listing)}
          onOpenCertificate={(listing, events) => setCertState({ listing, events })}
          onExitToHome={handleExitDirectTrack}
        />

        <PickupSlipModal
          listing={slipListing}
          route={slipRoute}
          onClose={() => setSlipListing(null)}
        />

        <CertificateModal
          listing={certState?.listing ?? null}
          route={certRoute}
          events={certState?.events ?? []}
          onClose={() => setCertState(null)}
        />

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#202923] print:min-h-0 print:bg-white">
      <ScrollProgressBar />
      <Navbar
        collector={collector}
        onOpenCollectorAuth={() => setAuthModalOpen(true)}
        onSignOutCollector={handleSignOut}
      />

      <main className="no-print">
        {!collector && (
          <>
            <HeroSection
              impact={impact}
              routeCount={routes.length}
              loading={loading}
            />
            <KineticTicker impact={impact} routeCount={routes.length} />
          </>
        )}

        <div className={collector ? 'pt-20' : ''}>
          <MarketplaceSection
            collector={collector}
            routes={routes}
            listings={collectorListings}
            impact={impact}
            loading={loading}
            error={error}
            isMutating={isMutating}
            compareIds={compareIds}
            onOpenCollectorAuth={() => setAuthModalOpen(true)}
            onSignOutCollector={handleSignOut}
            onToggleCompare={handleToggleCompare}
            onOpenCompare={() => setCompareOpen(true)}
            onClearCompare={() => setCompareIds([])}
            onOpenSlip={(listing) => setSlipListing(listing)}
            onJumpToTrack={handleJumpToTrack}
            onUpdateStatus={handleUpdateStatus}
            onDeleteListing={(id) => {
              void deleteListing(id)
            }}
            onLimitToast={(msg) => pushToast('Compare limit reached', msg, 'info')}
            onRetry={refetch}
          />
        </div>

        {!collector && (
          <ScheduleSection
            routes={routes}
            isMutating={isMutating}
            onCreateListing={async (input) => {
              const created = await createListing(input)
              if (created) {
                setSparkKey((k) => k + 1)
                setSlipListing(created)
              }
              return created
            }}
            onOpenSlip={(listing) => setSlipListing(listing)}
            onJumpToTrack={handleJumpToTrack}
          />
        )}

        <TrackerSection
          collector={collector}
          collectorListings={collectorListings}
          eventsByListing={eventsByListing}
          trackedListing={trackedListing}
          trackedEvents={trackedEvents}
          trackedError={trackedError}
          trackingBusy={trackingBusy}
          lastSyncedAt={lastSyncedAt}
          myListingIds={myListingIds}
          routes={routes}
          impact={impact}
          selectedId={selectedTrackId}
          onSelectId={setSelectedTrackId}
          onLookupById={trackListingById}
          onOpenCollectorAuth={() => setAuthModalOpen(true)}
          isMutating={isMutating}
          onUpdateStatus={handleUpdateStatus}
          onOpenSlip={(listing) => setSlipListing(listing)}
          onOpenCertificate={(listing, events) => setCertState({ listing, events })}
        />

        <ImpactDashboard impact={impact} />
      </main>

      <Footer collectorActive={Boolean(collector)} />

      <CollectorAuthModal
        open={authModalOpen}
        routes={routes}
        verifying={verifying}
        onClose={() => setAuthModalOpen(false)}
        onVerify={async (collectorId, locality) => {
          const res = await verifyCollector(collectorId, locality)
          if (res.ok) {
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }
          return res
        }}
      />

      <PickupSlipModal
        listing={slipListing}
        route={slipRoute}
        onClose={() => setSlipListing(null)}
        onTrackLive={(id) => handleJumpToTrack(id)}
      />

      <CertificateModal
        listing={certState?.listing ?? null}
        route={certRoute}
        events={certState?.events ?? []}
        onClose={() => setCertState(null)}
      />

      <CompareModal
        open={compareOpen}
        listings={compareListings}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => {
          setCompareIds((prev) => {
            const next = prev.filter((item) => item !== id)
            if (next.length === 0) setCompareOpen(false)
            return next
          })
        }}
      />

      <EcoSparkBurst triggerKey={sparkKey} />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
