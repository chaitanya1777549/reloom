import { motion } from 'framer-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Activity,
  Award,
  CheckCircle2,
  Database,
  Leaf,
  Package,
  Smartphone,
  TreePine,
} from 'lucide-react'
import type { ComputedImpact } from '../lib/analytics'
import { AnimatedCounter } from './AnimatedCounter'
import { TiltCard } from './TiltCard'
import { CorridorLeaderboard } from './CorridorLeaderboard'

export function ImpactDashboard({ impact }: { impact: ComputedImpact }) {
  return (
    <section
      id="impact"
      className="bg-eco-grid relative scroll-mt-20 bg-[#F7F5EF] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <p className="font-mono-tabular inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#174B37]">
              <Activity className="h-3.5 w-3.5" />
              Environmental Impact Analytics
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-[-0.025em] text-[#102C24] sm:text-4xl">
              Live Community Impact Dashboard
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#56645C] sm:text-base">
              Every metric and chart below is computed live from stored Supabase Postgres records
              — add a listing or advance a status and watch the impact shift immediately.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-[#174B37]/20 bg-[#E9F0E7] px-3.5 py-2 text-xs font-semibold text-[#174B37]">
            <Database className="h-4 w-4" />
            100% Live DB Aggregation
          </div>
        </motion.div>

        {/* Top 4 KPI Cards */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Total Recyclable Listings',
              value: impact.totalListings,
              decimals: 0,
              suffix: '',
              sub: `${impact.totalListedWeightKg.toFixed(1)} kg total listed`,
              icon: Package,
              accent: 'bg-[#E9F0E7] text-[#174B37]',
            },
            {
              label: 'Total Collected Weight',
              value: impact.totalCollectedWeightKg,
              decimals: 1,
              suffix: ' kg',
              sub: `${impact.totalRecycledWeightKg.toFixed(1)} kg fully recycled`,
              icon: Leaf,
              accent: 'bg-[#102C24] text-[#B5F36B]',
            },
            {
              label: 'Completed Recycling',
              value: impact.completedCount,
              decimals: 0,
              suffix: '',
              sub: 'Verified at MRF hub',
              icon: CheckCircle2,
              accent: 'bg-teal-50 text-teal-800',
            },
            {
              label: 'Active Pickup Requests',
              value: impact.activeCount,
              decimals: 0,
              suffix: '',
              sub: 'Listed, Scheduled or En Route',
              icon: Activity,
              accent: 'bg-amber-50 text-amber-800',
            },
          ].map((kpi) => {
            const Icon = kpi.icon
            return (
              <TiltCard
                key={kpi.label}
                maxTilt={4}
                glareColor="rgba(23, 75, 55, 0.12)"
                className="rounded-3xl border border-[#102C24]/10 bg-white p-6 shadow-[0_14px_38px_-24px_rgba(16,44,36,0.22)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#56645C]">{kpi.label}</span>
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.accent}`}>
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                </div>
                <p className="mt-4 font-display text-4xl font-bold tracking-tight text-[#102C24]">
                  <AnimatedCounter
                    value={kpi.value}
                    decimals={kpi.decimals}
                    suffix={kpi.suffix}
                  />
                </p>
                <p className="mt-1.5 text-xs text-[#56645C]">{kpi.sub}</p>
              </TiltCard>
            )
          })}
        </div>

        {/* Ecological Equivalents Banner */}
        <div className="mt-6 grid gap-4 rounded-3xl border border-[#B5F36B]/30 bg-[#102C24] p-6 text-white shadow-xl md:grid-cols-3">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#B5F36B] text-[#102C24]">
              <Leaf className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#E9F0E7]/65">Total CO₂ Saved</p>
              <p className="font-display text-2xl font-bold text-[#B5F36B]">
                <AnimatedCounter value={impact.totalCo2SavedKg} decimals={1} suffix=" kg CO₂e" />
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 border-white/10 md:border-l md:pl-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#B5F36B]">
              <TreePine className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#E9F0E7]/65">
                Tree-Year Equivalent
              </p>
              <p className="font-display text-2xl font-bold text-white">
                <AnimatedCounter value={impact.treesEquivalent} decimals={1} suffix=" trees/yr" />
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 border-white/10 md:border-l md:pl-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#B5F36B]">
              <Smartphone className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#E9F0E7]/65">
                Smartphone Charges Offset
              </p>
              <p className="font-display text-2xl font-bold text-white">
                <AnimatedCounter value={impact.smartphonesCharged} />
              </p>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Material Distribution Donut */}
          <div className="rounded-3xl border border-[#102C24]/10 bg-white p-6 shadow-sm lg:col-span-5">
            <h3 className="font-display text-lg font-bold text-[#102C24]">
              Material Stream Distribution
            </h3>
            <p className="mt-0.5 text-xs text-[#56645C]">Share of total listed weight (kg)</p>

            <div className="mt-4 h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={impact.materialBreakdown}
                    dataKey="weightKg"
                    nameKey="material"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {impact.materialBreakdown.map((entry) => (
                      <Cell key={entry.material} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => [`${val.toFixed(1)} kg`, 'Weight']}
                    contentStyle={{
                      backgroundColor: '#102C24',
                      borderColor: 'rgba(181,243,107,0.3)',
                      borderRadius: '14px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                    itemStyle={{ color: '#B5F36B' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-2 space-y-2">
              {impact.materialBreakdown.map((m) => (
                <div key={m.material} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: m.color }}
                    />
                    <span className="font-semibold text-[#102C24]">{m.material}</span>
                    <span className="text-[#56645C]">({m.count} batches)</span>
                  </div>
                  <span className="font-mono-tabular font-semibold text-[#174B37]">
                    {m.weightKg.toFixed(1)} kg · {m.sharePct}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Neighborhood Comparison Bar Chart */}
          <div className="rounded-3xl border border-[#102C24]/10 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#102C24]">
                  Vizag Neighborhood Comparison
                </h3>
                <p className="mt-0.5 text-xs text-[#56645C]">
                  Total listed vs. collected/recycled weight across corridors (kg)
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F0E7] px-2.5 py-1 text-[11px] font-semibold text-[#174B37]">
                <Award className="h-3.5 w-3.5" />
                Top: {impact.localityBreakdown[0]?.locality || '—'}
              </span>
            </div>

            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={impact.localityBreakdown}
                  margin={{ top: 10, right: 8, left: -16, bottom: 24 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,44,36,0.08)" vertical={false} />
                  <XAxis
                    dataKey="locality"
                    tick={{ fill: '#56645C', fontSize: 10 }}
                    angle={-20}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis tick={{ fill: '#56645C', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#102C24',
                      borderColor: 'rgba(181,243,107,0.3)',
                      borderRadius: '14px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="totalWeightKg"
                    name="Listed (kg)"
                    fill="#174B37"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="completedWeightKg"
                    name="Collected/Recycled (kg)"
                    fill="#B5F36B"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Pipeline funnel pills */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#102C24]/8 pt-4 sm:grid-cols-4">
              {impact.statusFunnel.map((st) => (
                <div
                  key={st.status}
                  className="rounded-2xl bg-[#F7F5EF] px-3 py-2.5 text-center"
                >
                  <p className="text-[11px] font-semibold text-[#56645C]">{st.status}</p>
                  <p className="font-mono-tabular mt-0.5 text-lg font-bold text-[#102C24]">
                    {st.count}{' '}
                    <span className="text-[11px] font-normal text-[#56645C]">
                      ({st.weightKg.toFixed(0)} kg)
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Vizag Corridor Leaderboard Podium + Living Forest Visualizer */}
        <CorridorLeaderboard impact={impact} />

        {/* Honest Dataset Policy Note */}
        <p className="mt-6 rounded-2xl border border-[#102C24]/10 bg-white/75 px-4 py-3 text-xs leading-relaxed text-[#56645C]">
          <strong className="text-[#102C24]">Dataset &amp; Methodology Note:</strong> Seeded with
          fictional Visakhapatnam / ANITS-area household recyclable listings and pickup routes (no
          personal or confidential data) per SPIRIT 2027 PS064 policy. CO₂ savings use standard
          illustrative lifecycle factors (Plastic 2.5, Paper 1.3, E-waste 4.8, Glass 0.6, Metal 3.9
          kg CO₂e/kg) calculated live via a Postgres generated column.
        </p>
      </div>
    </section>
  )
}
