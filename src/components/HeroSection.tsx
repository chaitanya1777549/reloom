import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  CalendarClock,
  Leaf,
  MapPin,
  PackageCheck,
  Recycle,
  Sparkles,
  Truck,
} from 'lucide-react'
import { HeroGlobe } from './HeroGlobe'
import { AnimatedCounter } from './AnimatedCounter'
import { MATERIAL_META, MATERIAL_TYPES, type MaterialType } from '../types/reloom'
import type { ComputedImpact } from '../lib/analytics'

const THREE_STEPS = [
  {
    num: '01',
    icon: PackageCheck,
    title: 'List & Segregate',
    desc: 'Pick Plastic, Paper, E-waste, Glass, or Metal, add weight in kg, and see instant CO₂ diversion.',
  },
  {
    num: '02',
    icon: Truck,
    title: 'Match EV Route',
    desc: 'Book a doorstep window synced to Visakhapatnam neighborhood electric pickup corridors.',
  },
  {
    num: '03',
    icon: Recycle,
    title: 'Verify & Track',
    desc: 'Follow every batch live from Listed → Scheduled → Collected → Recycled with QR proof.',
  },
]

export function HeroSection({
  impact,
  routeCount,
  loading,
}: {
  impact: ComputedImpact
  routeCount: number
  loading: boolean
}) {
  const [activeStream, setActiveStream] = useState<MaterialType | null>(null)
  const accentColor = activeStream ? MATERIAL_META[activeStream].color : '#B5F36B'

  return (
    <section
      id="home"
      className="eco-grain relative overflow-hidden bg-[#0B2019] text-white"
    >
      {/* Layered spatial forest atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 68% 58% at 72% 40%, ${accentColor}33, transparent 68%), radial-gradient(ellipse 52% 46% at 15% 18%, rgba(181, 243, 107, 0.12), transparent 62%), linear-gradient(180deg, #071611 0%, #102C24 62%, #0C231C 100%)`,
        }}
      />
      <div aria-hidden="true" className="bg-forest-grid pointer-events-none absolute inset-0 opacity-65" />

      <div className="relative mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 md:pt-32 lg:pb-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Left editorial copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#B5F36B]/30 bg-[#B5F36B]/10 px-3.5 py-1.5 text-xs font-medium text-[#B5F36B] backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#B5F36B]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#B5F36B]" />
              </span>
              Visakhapatnam Circular Network · Live Supabase DB
            </div>

            <h1 className="font-display mt-6 text-[clamp(2.5rem,5.4vw,4.6rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white">
              Turn Today&apos;s Waste Into{' '}
              <span className="relative inline-block text-[#B5F36B]">
                Tomorrow&apos;s Worth.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 14"
                  className="mt-1 h-2.5 w-full opacity-75"
                  fill="none"
                >
                  <path
                    d="M2 10.5C68 3 180 2 318 8.5"
                    stroke="#B5F36B"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#E9F0E7]/82 sm:text-lg">
              Discover a smarter way to recycle. Connect with your neighborhood, schedule
              doorstep EV collections, and track every kilogram from household shelf to
              verified Material Recovery Facility.
            </p>

            {/* Primary & secondary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#schedule"
                className="btn-magnetic inline-flex items-center gap-2 rounded-2xl bg-[#B5F36B] px-6 py-3.5 text-sm font-bold text-[#102C24] shadow-[0_18px_42px_-12px_rgba(181,243,107,0.65)] hover:bg-[#c5fa82] sm:text-base"
              >
                <CalendarClock className="h-4.5 w-4.5" />
                Schedule a Pickup
                <ArrowRight className="h-4.5 w-4.5" />
              </a>
              <a
                href="#explore"
                className="btn-magnetic inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/8 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md hover:border-[#B5F36B]/50 hover:bg-white/14 sm:text-base"
              >
                Explore Recyclables
              </a>
            </div>

            {/* Color-Reactive Stream Chips (talks to the 3D Globe live!) */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="mr-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E9F0E7]/55">
                Globe aura:
              </span>
              {MATERIAL_TYPES.map((mat) => {
                const selected = activeStream === mat
                const color = MATERIAL_META[mat].color
                return (
                  <button
                    key={mat}
                    type="button"
                    onMouseEnter={() => setActiveStream(mat)}
                    onFocus={() => setActiveStream(mat)}
                    onClick={() => setActiveStream(selected ? null : mat)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                      selected
                        ? 'scale-105 border-white/60 bg-white/15 text-white shadow-lg'
                        : 'border-white/12 bg-white/[0.04] text-[#E9F0E7]/78 hover:border-white/35 hover:text-white'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
                    />
                    {mat}
                  </button>
                )
              })}
              {activeStream && (
                <button
                  type="button"
                  onClick={() => setActiveStream(null)}
                  className="text-[11px] font-medium text-[#B5F36B] hover:underline"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Live telemetry ribbon from Supabase */}
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="glass-dark rounded-2xl px-4 py-3.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#E9F0E7]/65">
                  CO₂ Diverted
                </p>
                <p className="mt-1 text-2xl font-bold text-[#B5F36B]">
                  {loading ? (
                    <span className="inline-block h-7 w-16 animate-pulse rounded bg-white/10" />
                  ) : (
                    <AnimatedCounter value={impact.totalCo2SavedKg} decimals={1} suffix=" kg" />
                  )}
                </p>
              </div>
              <div className="glass-dark rounded-2xl px-4 py-3.5">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#E9F0E7]/65">
                  Active Listings
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {loading ? (
                    <span className="inline-block h-7 w-12 animate-pulse rounded bg-white/10" />
                  ) : (
                    <AnimatedCounter value={impact.totalListings} />
                  )}
                </p>
              </div>
              <div className="glass-dark col-span-2 rounded-2xl px-4 py-3.5 sm:col-span-1">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#E9F0E7]/65">
                  Vizag Corridors
                </p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {loading ? (
                    <span className="inline-block h-7 w-12 animate-pulse rounded bg-white/10" />
                  ) : (
                    <AnimatedCounter value={routeCount} suffix=" Hubs" />
                  )}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right interactive 3D Earth + floating telemetry cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
            className="relative lg:col-span-6"
          >
            <div className="relative mx-auto aspect-square w-full max-w-[540px]">
              {/* Back glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-10 rounded-full blur-[80px] transition-colors duration-700"
                style={{ backgroundColor: `${accentColor}2A` }}
              />
              <HeroGlobe className="h-full w-full" accentColor={accentColor} />

              {/* Floating spatial glass chip — top left */}
              <div className="animate-float-slow glass-dark pointer-events-none absolute top-6 left-0 hidden rounded-2xl px-3.5 py-2.5 shadow-2xl sm:block">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#B5F36B]/18 text-[#B5F36B]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono-tabular text-[11px] font-semibold text-[#B5F36B]">
                      ANITS · SANGIVALASA
                    </p>
                    <p className="text-xs text-[#E9F0E7]/80">EV Van RLM-EV01 Active</p>
                  </div>
                </div>
              </div>

              {/* Floating spatial glass chip — bottom right */}
              <div className="animate-float-reverse glass-dark pointer-events-none absolute right-0 bottom-8 hidden rounded-2xl px-3.5 py-2.5 shadow-2xl sm:block">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-400/20 text-teal-200">
                    <Leaf className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono-tabular text-[11px] font-semibold text-white">
                      {impact.totalCollectedWeightKg.toFixed(1)} kg Verified
                    </p>
                    <p className="text-xs text-[#E9F0E7]/75">Drag globe to explore arcs</p>
                  </div>
                </div>
              </div>

              {/* Floating material micro-pill — mid left */}
              <div className="animate-float-reverse glass-dark pointer-events-none absolute bottom-16 left-2 hidden items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium text-[#E9F0E7] md:inline-flex">
                <Sparkles className="h-3.5 w-3.5 text-[#B5F36B]" />
                5 Material Streams Connected
              </div>
            </div>
          </motion.div>
        </div>

        {/* 3-Step Visual Loop Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 grid gap-4 border-t border-white/10 pt-10 md:grid-cols-3"
        >
          {THREE_STEPS.map((step) => {
            const Icon = step.icon
            return (
              <div
                key={step.num}
                className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#B5F36B]/35 hover:bg-white/[0.07]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B5F36B]/12 text-[#B5F36B] transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono-tabular text-xs font-semibold text-[#B5F36B]/70">
                    STEP {step.num}
                  </span>
                </div>
                <h2 className="font-display mt-4 text-lg font-semibold text-white">
                  {step.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#E9F0E7]/72">
                  {step.desc}
                </p>
              </div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
