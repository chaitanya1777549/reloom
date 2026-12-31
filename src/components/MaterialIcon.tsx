import {
  Cpu,
  FileText,
  Milk,
  Package,
  Wrench,
} from 'lucide-react'
import { MATERIAL_META, type MaterialType } from '../types/reloom'

export function MaterialGlyph({
  material,
  className = 'h-4 w-4',
}: {
  material: MaterialType
  className?: string
}) {
  switch (material) {
    case 'Plastic':
      return <Package className={className} />
    case 'Paper':
      return <FileText className={className} />
    case 'E-waste':
      return <Cpu className={className} />
    case 'Glass':
      return <Milk className={className} />
    case 'Metal':
      return <Wrench className={className} />
  }
}

export function MaterialBadge({
  material,
  dark = false,
}: {
  material: MaterialType
  dark?: boolean
}) {
  const meta = MATERIAL_META[material]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium tracking-tight ${
        dark
          ? meta.darkChip
          : `${meta.softBg} ${meta.border} ${meta.text}`
      }`}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: meta.color }}
        aria-hidden="true"
      />
      <MaterialGlyph material={material} className="h-3.5 w-3.5" />
      {material}
    </span>
  )
}

export function ReloomLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`relative flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-300 group-hover:rotate-12 ${
          light
            ? 'bg-[#B5F36B] text-[#102C24]'
            : 'bg-[#102C24] text-[#B5F36B]'
        }`}
      >
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <path
            d="M16 4C9.373 4 4 9.373 4 16c0 3.09 1.168 5.905 3.085 8.03"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M16 28c6.627 0 12-5.373 12-12 0-3.09-1.168-5.905-3.085-8.03"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            opacity="0.72"
          />
          <path
            d="M11.5 16.5L16 11l4.5 5.5L16 22l-4.5-5.5Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span
        className={`font-display text-xl font-bold tracking-[0.04em] ${
          light ? 'text-white' : 'text-[#102C24]'
        }`}
      >
        RE<span className={light ? 'text-[#B5F36B]' : 'text-[#174B37]'}>LOOM</span>
      </span>
    </span>
  )
}
