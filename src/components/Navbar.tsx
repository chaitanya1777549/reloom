import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Lock, LogOut, Menu, ShieldCheck, X } from 'lucide-react'
import { ReloomLogo } from './MaterialIcon'
import type { CollectorProfile } from '../types/reloom'

const RESIDENT_NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#explore', label: 'Listings' },
  { href: '#schedule', label: 'Schedule Pickup' },
  { href: '#tracker', label: 'Track & Routes' },
  { href: '#impact', label: 'Impact' },
]

const COLLECTOR_NAV_LINKS = [
  { href: '#explore', label: 'Listings' },
  { href: '#tracker', label: 'Collect & Routes' },
  { href: '#impact', label: 'Impact' },
]

export function Navbar({
  collector,
  onOpenCollectorAuth,
  onSignOutCollector,
}: {
  collector: CollectorProfile | null
  onOpenCollectorAuth: () => void
  onSignOutCollector: () => void
}) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeHash, setActiveHash] = useState(collector ? '#explore' : '#home')

  const navLinks = collector ? COLLECTOR_NAV_LINKS : RESIDENT_NAV_LINKS

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36)
      const sections = collector
        ? ['explore', 'tracker', 'impact']
        : ['home', 'explore', 'schedule', 'tracker', 'impact']
      let current = collector ? '#explore' : '#home'
      for (const id of sections) {
        const el = document.getElementById(id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 160) current = `#${id}`
        }
      }
      setActiveHash(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [collector])

  return (
    <header className="no-print fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Primary"
        className={`mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-2xl px-4 py-2.5 transition-all duration-300 sm:px-5 ${
          scrolled || collector
            ? 'border border-white/15 bg-[#102C24]/95 shadow-[0_18px_48px_-18px_rgba(9,27,22,0.55)] backdrop-blur-xl'
            : 'border border-white/10 bg-[#102C24]/55 backdrop-blur-lg'
        }`}
      >
        <a href={collector ? '#explore' : '#home'} className="group shrink-0 focus-visible:rounded-xl">
          <ReloomLogo light />
        </a>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const active = activeHash === link.href
            return (
              <a
                key={link.href}
                href={link.href}
                className={`relative rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                  active ? 'text-[#B5F36B]' : 'text-[#E9F0E7]/85 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl border border-[#B5F36B]/25 bg-[#B5F36B]/10"
                  />
                )}
                {link.label}
              </a>
            )
          })}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {collector ? (
            <div className="hidden items-center gap-1.5 rounded-xl border border-[#B5F36B]/45 bg-[#B5F36B]/15 px-3 py-1.5 text-xs font-semibold text-[#B5F36B] sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="max-w-[140px] truncate">{collector.locality}</span>
              <span className="font-mono-tabular text-[10px] opacity-80">({collector.vehicle_code})</span>
              <button
                type="button"
                onClick={onSignOutCollector}
                title="Lock Collector Session"
                aria-label="Sign out of collector session"
                className="ml-1 rounded-lg p-0.5 text-[#B5F36B]/80 transition hover:bg-[#B5F36B]/20 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenCollectorAuth}
              className="hidden items-center gap-2 rounded-xl border border-white/15 bg-white/6 px-3 py-1.5 text-xs font-semibold text-[#E9F0E7] transition hover:border-[#B5F36B]/45 hover:bg-white/12 hover:text-[#B5F36B] sm:inline-flex"
            >
              <Lock className="h-3.5 w-3.5" />
              Collector Sign In
            </button>
          )}

          {!collector && (
            <a
              href="#schedule"
              className="btn-magnetic hidden items-center gap-1.5 rounded-xl bg-[#B5F36B] px-4 py-2 text-sm font-semibold text-[#102C24] shadow-[0_10px_28px_-10px_rgba(181,243,107,0.65)] hover:bg-[#c5fa82] sm:inline-flex"
            >
              Get Started
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white transition hover:bg-white/10 lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-2 max-w-7xl rounded-2xl border border-[#B5F36B]/20 bg-[#102C24]/96 p-4 shadow-2xl backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    activeHash === link.href
                      ? 'bg-[#B5F36B]/15 text-[#B5F36B]'
                      : 'text-[#E9F0E7] hover:bg-white/8'
                  }`}
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-2 border-t border-white/10 pt-3">
              {collector ? (
                <button
                  type="button"
                  onClick={() => {
                    onSignOutCollector()
                    setMobileOpen(false)
                  }}
                  className="flex items-center justify-between rounded-xl border border-[#B5F36B]/50 bg-[#B5F36B]/15 px-3.5 py-2.5 text-xs font-semibold text-[#B5F36B]"
                >
                  <span className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    {collector.locality} ({collector.id})
                  </span>
                  <span>Lock</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onOpenCollectorAuth()
                    setMobileOpen(false)
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/8 px-3.5 py-2.5 text-xs font-semibold text-white"
                >
                  <Lock className="h-4 w-4 text-[#B5F36B]" />
                  Collector Sign In (ID + Locality)
                </button>
              )}
              {!collector && (
                <a
                  href="#schedule"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#B5F36B] px-4 py-2.5 text-sm font-semibold text-[#102C24]"
                >
                  Schedule a Pickup
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
