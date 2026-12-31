import { ArrowUpRight, Database } from 'lucide-react'
import { ReloomLogo } from './MaterialIcon'

export function Footer({ collectorActive }: { collectorActive: boolean }) {
  return (
    <footer className="no-print border-t border-white/10 bg-[#091B16] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <ReloomLogo light />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#E9F0E7]/72">
              Waste Less. Live Better. Build Tomorrow. A smart community recycling exchange built
              for Visakhapatnam neighborhoods with real-time Supabase persistence.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#B5F36B]/25 bg-[#B5F36B]/10 px-3 py-1.5 font-mono-tabular text-[11px] font-semibold text-[#B5F36B]">
              <Database className="h-3.5 w-3.5" />
              Supabase Postgres · {collectorActive ? 'Collector Verified' : 'RLS Protected'}
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B5F36B]">
              Platform
            </p>
            <ul className="mt-3 space-y-2 text-sm text-[#E9F0E7]/78">
              {!collectorActive && (
                <li>
                  <a href="#home" className="transition hover:text-[#B5F36B]">
                    Home &amp; 3D Globe
                  </a>
                </li>
              )}
              <li>
                <a href="#explore" className="transition hover:text-[#B5F36B]">
                  {collectorActive ? 'Assigned Listings' : 'Listings Vault'}
                </a>
              </li>
              {!collectorActive && (
                <li>
                  <a href="#schedule" className="transition hover:text-[#B5F36B]">
                    Schedule Pickup Studio
                  </a>
                </li>
              )}
              <li>
                <a href="#tracker" className="transition hover:text-[#B5F36B]">
                  {collectorActive ? 'Collection Queue & Routes' : 'Status Tracker & Routes'}
                </a>
              </li>
              <li>
                <a href="#impact" className="transition hover:text-[#B5F36B]">
                  Impact Dashboard
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B5F36B]">
              SPIRIT 2027 · Vibe Coding
            </p>
            <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs leading-relaxed text-[#E9F0E7]/80">
              <p className="font-display text-sm font-bold text-white">
                Team VC016 · FORCE (PS064)
              </p>
              <p className="mt-1">ANITS — Dept. of Computer Science &amp; Data Science</p>
              <p className="mt-2 text-[#E9F0E7]/65">
                Jankala Chaitanya · Samudrala Gnaneswar · Gadipilli Sravanthi
              </p>
            </div>
            {!collectorActive && (
              <a
                href="#schedule"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#B5F36B] transition hover:underline"
              >
                List a recyclable batch now
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#E9F0E7]/50">
          <span>© 2026–2027 RELOOM · Community Recycling Exchange</span>
          <span>Fictional seeded dataset · Zero confidential PII</span>
        </div>
      </div>
    </footer>
  )
}
