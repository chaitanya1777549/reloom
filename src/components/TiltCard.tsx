import { useRef, useState, type ReactNode } from 'react'

interface TiltCardProps {
  children: ReactNode
  className?: string
  maxTilt?: number
  glare?: boolean
  glareColor?: string
}

/**
 * Tactile 3D perspective card with smooth cursor-tracking specular glare.
 * Automatically gentle on touch devices (no jitter).
 */
export function TiltCard({
  children,
  className = '',
  maxTilt = 6,
  glare = true,
  glareColor = 'rgba(181, 243, 107, 0.18)',
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState({
    transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0)',
    glareX: 50,
    glareY: 50,
    hovering: false,
  })

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rotateY = (px - 0.5) * (maxTilt * 2)
    const rotateX = (0.5 - py) * (maxTilt * 2)
    setStyle({
      transform: `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`,
      glareX: px * 100,
      glareY: py * 100,
      hovering: true,
    })
  }

  const handleLeave = () => {
    setStyle({
      transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)',
      glareX: 50,
      glareY: 50,
      hovering: false,
    })
  }

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transform: style.transform,
        transition: style.hovering
          ? 'transform 0.08s ease-out'
          : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
        transformStyle: 'preserve-3d',
      }}
      className={`relative will-change-transform ${className}`}
    >
      {children}
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: style.hovering ? 1 : 0,
            background: `radial-gradient(360px circle at ${style.glareX}% ${style.glareY}%, ${glareColor}, transparent 68%)`,
          }}
        />
      )}
    </div>
  )
}
