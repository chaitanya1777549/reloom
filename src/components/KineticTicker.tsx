import { Leaf, MapPin, Recycle, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import type { ComputedImpact } from '../lib/analytics'

export function KineticTicker({
  impact,
  routeCount,
}: {
  impact: ComputedImpact
  routeCount: number
}) {
  const items = [
    { icon: Leaf, text: `${impact.totalCo2SavedKg.toFixed(1)} kg CO₂e Diverted` },
    { icon: Recycle, text: `${impact.totalRecycledWeightKg.toFixed(1)} kg Verified Recycled` },
    { icon: MapPin, text: `${routeCount} Active Visakhapatnam Corridors` },
    { icon: Truck, text: `${impact.activeCount} Active Pickup Requests` },
    { icon: ShieldCheck, text: 'RLS Protected · Collector ID Verified' },
    { icon: Sparkles, text: `${impact.treesEquivalent.toFixed(1)} Tree-Years Offset` },
  ]

  const strip = [...items, ...items]

  return (
    <div
      aria-hidden="true"
      className="no-print relative overflow-hidden border-y border-[#102C24]/15 bg-[#B5F36B] py-3 text-[#102C24]"
    >
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap pr-8">
        {strip.map((item, idx) => {
          const Icon = item.icon
          return (
            <span
              key={idx}
              className="inline-flex items-center gap-2 font-mono-tabular text-xs font-bold uppercase tracking-[0.14em]"
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              {item.text}
              <span className="ml-6 h-1.5 w-1.5 rounded-full bg-[#102C24]/35" />
            </span>
          )
        })}
      </div>
    </div>
  )
}
