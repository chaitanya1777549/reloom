import { motion, useScroll, useSpring } from 'framer-motion'

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="no-print pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-gradient-to-r from-[#174B37] via-[#B5F36B] to-[#3ED9A5] shadow-[0_0_12px_rgba(181,243,107,0.75)]"
    />
  )
}
