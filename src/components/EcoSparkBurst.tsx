import { AnimatePresence, motion } from 'framer-motion'

const SPARKS = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2 + (i % 2 === 0 ? 0.1 : -0.1)
  const dist = 95 + (i % 4) * 48
  const colors = ['#B5F36B', '#3ED9A5', '#FFFFFF', '#0D9488', '#FACC15']
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist - 40,
    size: 6 + (i % 3) * 4,
    rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 18),
    color: colors[i % colors.length],
  }
})

export function EcoSparkBurst({ triggerKey }: { triggerKey: number }) {
  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-[90] flex items-center justify-center overflow-hidden"
    >
      <AnimatePresence>
        {triggerKey > 0 && (
          <motion.div key={triggerKey} className="relative h-0 w-0">
            {SPARKS.map((s) => (
              <motion.span
                key={s.id}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
                animate={{
                  x: s.x,
                  y: s.y,
                  opacity: 0,
                  scale: 1.1,
                  rotate: s.rotate,
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: 'absolute',
                  width: s.size,
                  height: s.size,
                  backgroundColor: s.color,
                  borderRadius: s.id % 2 === 0 ? '999px' : '2px',
                  boxShadow: `0 0 12px ${s.color}`,
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
