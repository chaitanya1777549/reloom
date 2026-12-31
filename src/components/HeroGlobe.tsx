import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

interface GlobeProps {
  className?: string
  accentColor?: string
}

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  )
}

/**
 * Generates an organic stylized Earth dot-matrix + continental silhouette texture
 * entirely client-side so there are zero external network or CORS failures.
 */
function buildEarthTexture(): THREE.CanvasTexture {
  const width = 1024
  const height = 512
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  // Deep forest oceanic gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height)
  grad.addColorStop(0, '#0B211A')
  grad.addColorStop(0.5, '#102C24')
  grad.addColorStop(1, '#091B16')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, width, height)

  // Fine latitude / longitude graticule lines
  ctx.strokeStyle = 'rgba(181, 243, 107, 0.08)'
  ctx.lineWidth = 1
  for (let y = 32; y < height; y += 32) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(width, y)
    ctx.stroke()
  }
  for (let x = 0; x < width; x += 64) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)
    ctx.stroke()
  }

  // Stylized continent blobs (centered carefully around real lat/lng ratios)
  const continents: Array<[number, number, number, number, number]> = [
    // India & South Asia (highlighted prominently!)
    [712, 206, 46, 54, 0.52],
    [734, 188, 62, 40, 0.36],
    // Eurasia
    [620, 128, 120, 58, 0.32],
    [780, 146, 98, 56, 0.30],
    [536, 134, 48, 38, 0.34],
    [838, 184, 34, 36, 0.28],
    // Africa
    [548, 250, 74, 88, 0.30],
    // North America
    [228, 140, 96, 68, 0.32],
    [262, 204, 42, 34, 0.28],
    // South America
    [324, 314, 52, 86, 0.30],
    // Australia & SE Asia
    [860, 336, 54, 40, 0.30],
    [796, 256, 38, 22, 0.25],
    // Greenland
    [388, 64, 36, 22, 0.24],
  ]

  const isLand = (x: number, y: number): number => {
    let score = 0
    for (const [cx, cy, rx, ry, weight] of continents) {
      const dx = (x - cx) / rx
      const dy = (y - cy) / ry
      const wave =
        Math.sin(x * 0.045) * 0.14 +
        Math.cos(y * 0.06) * 0.12 +
        Math.sin((x + y) * 0.028) * 0.09
      const d = dx * dx + dy * dy + wave
      if (d < 1.0) {
        score = Math.max(score, weight * (1.15 - d))
      }
    }
    return score
  }

  // Paint glowing emerald continental wash
  for (const [cx, cy, rx, ry] of continents) {
    const rad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry))
    rad.addColorStop(0, 'rgba(31, 107, 78, 0.55)')
    rad.addColorStop(1, 'rgba(23, 75, 55, 0)')
    ctx.fillStyle = rad
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx * 1.1, ry * 1.1, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // Paint crisp dot-matrix land grid
  for (let y = 10; y < height - 10; y += 6) {
    const stepX = Math.max(6, Math.round(6 / Math.max(0.35, Math.sin((y / height) * Math.PI))))
    for (let x = 6; x < width - 6; x += stepX) {
      const strength = isLand(x, y)
      if (strength > 0.06) {
        const bright = Math.min(1, strength * 2.4)
        const isIndia = x > 685 && x < 745 && y > 175 && y < 245
        ctx.fillStyle = isIndia
          ? `rgba(181, 243, 107, ${0.55 + bright * 0.4})`
          : `rgba(181, 243, 107, ${0.14 + bright * 0.34})`
        ctx.beginPath()
        ctx.arc(x, y, isIndia ? 1.85 : 1.35, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function HeroGlobe({ className = '', accentColor = '#B5F36B' }: GlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const targetColorRef = useRef(new THREE.Color(accentColor))
  const [webglFailed, setWebglFailed] = useState(false)

  useEffect(() => {
    targetColorRef.current.set(accentColor)
  }, [accentColor])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglFailed(true)
      return
    }

    const width = container.clientWidth || 520
    const height = container.clientHeight || 520
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.setClearColor(0x000000, 0)
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    camera.position.set(0, 0.35, 6.1)

    // Lighting for 3D faceted material shards & globe depth
    const ambient = new THREE.AmbientLight('#D6F0DF', 0.85)
    scene.add(ambient)
    const keyLight = new THREE.DirectionalLight('#B5F36B', 2.2)
    keyLight.position.set(5, 4, 5)
    scene.add(keyLight)
    const rimLight = new THREE.DirectionalLight('#1F8A65', 1.7)
    rimLight.position.set(-5, -2, -4)
    scene.add(rimLight)

    // Root rotating group (starts angled nicely toward India / Visakhapatnam)
    const rootGroup = new THREE.Group()
    rootGroup.rotation.y = -2.35
    rootGroup.rotation.x = 0.24
    scene.add(rootGroup)

    const R = 1.82
    const texture = buildEarthTexture()

    // Inner Earth sphere
    const globeGeo = new THREE.SphereGeometry(R, 64, 64)
    const globeMat = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.72,
      metalness: 0.15,
      emissive: new THREE.Color('#0B271D'),
      emissiveIntensity: 0.45,
    })
    const globe = new THREE.Mesh(globeGeo, globeMat)
    rootGroup.add(globe)

    // Subtle wireframe geodesic halo cage
    const wireGeo = new THREE.SphereGeometry(R * 1.018, 28, 18)
    const wireMat = new THREE.MeshBasicMaterial({
      color: '#B5F36B',
      wireframe: true,
      transparent: true,
      opacity: 0.055,
    })
    rootGroup.add(new THREE.Mesh(wireGeo, wireMat))

    // Custom GLSL Fresnel Atmosphere Glow Shell
    const atmoGeo = new THREE.SphereGeometry(R * 1.18, 64, 64)
    const atmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        glowColor: { value: new THREE.Color('#B5F36B') },
        edgeColor: { value: new THREE.Color('#1F6B4E') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPositionNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPositionNormal = normalize((modelViewMatrix * vec4(position, 1.0)).xyz);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        uniform vec3 edgeColor;
        varying vec3 vNormal;
        varying vec3 vPositionNormal;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          vec3 col = mix(edgeColor, glowColor, clamp(intensity * 1.25, 0.0, 1.0));
          gl_FragColor = vec4(col, clamp(intensity * 0.95, 0.0, 0.65));
        }
      `,
    })
    scene.add(new THREE.Mesh(atmoGeo, atmoMat))

    // Hub beacons (Visakhapatnam ANITS primary hub + global eco network nodes)
    const vizagLatLng: [number, number] = [17.92, 83.42]
    const hubs: Array<{ lat: number; lng: number; primary?: boolean }> = [
      { lat: vizagLatLng[0], lng: vizagLatLng[1], primary: true },
      { lat: 13.08, lng: 80.27 },   // Chennai
      { lat: 19.07, lng: 72.87 },   // Mumbai
      { lat: 28.61, lng: 77.21 },   // Delhi
      { lat: 1.35, lng: 103.82 },   // Singapore
      { lat: 35.68, lng: 139.69 },  // Tokyo
      { lat: 25.2, lng: 55.27 },    // Dubai
      { lat: 51.51, lng: -0.12 },   // London
      { lat: -33.86, lng: 151.21 }, // Sydney
      { lat: 40.71, lng: -74.0 },   // New York
    ]

    const pulseRings: THREE.Mesh[] = []
    hubs.forEach((hub) => {
      const pos = latLngToVec3(hub.lat, hub.lng, R + 0.025)
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(hub.primary ? 0.068 : 0.036, 16, 16),
        new THREE.MeshBasicMaterial({
          color: hub.primary ? '#B5F36B' : '#80E5B4',
        })
      )
      dot.position.copy(pos)
      rootGroup.add(dot)

      if (hub.primary) {
        const ringGeo = new THREE.RingGeometry(0.09, 0.135, 32)
        const ringMat = new THREE.MeshBasicMaterial({
          color: '#B5F36B',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85,
        })
        const ring = new THREE.Mesh(ringGeo, ringMat)
        ring.position.copy(pos)
        ring.lookAt(pos.clone().multiplyScalar(2))
        rootGroup.add(ring)
        pulseRings.push(ring)
      }
    })

    // Glowing recycling arcs connecting Vizag to regional & global nodes
    const origin = latLngToVec3(vizagLatLng[0], vizagLatLng[1], R + 0.02)
    const packets: Array<{ curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; t: number; speed: number }> = []

    hubs.slice(1).forEach((hub, idx) => {
      const dest = latLngToVec3(hub.lat, hub.lng, R + 0.02)
      const dist = origin.distanceTo(dest)
      const mid = origin
        .clone()
        .add(dest)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(R + 0.35 + dist * 0.28)
      const curve = new THREE.QuadraticBezierCurve3(origin, mid, dest)
      const pts = curve.getPoints(48)
      const arcGeo = new THREE.BufferGeometry().setFromPoints(pts)
      const arcMat = new THREE.LineBasicMaterial({
        color: idx % 2 === 0 ? '#B5F36B' : '#3ED9A5',
        transparent: true,
        opacity: idx < 4 ? 0.62 : 0.36,
      })
      rootGroup.add(new THREE.Line(arcGeo, arcMat))

      const packet = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 12, 12),
        new THREE.MeshBasicMaterial({ color: '#E8FFB8' })
      )
      rootGroup.add(packet)
      packets.push({
        curve,
        mesh: packet,
        t: (idx * 0.17) % 1,
        speed: 0.14 + (idx % 3) * 0.045,
      })
    })

    // Sleek angled orbital recycling rings
    const ring1Mat = new THREE.MeshBasicMaterial({ color: '#B5F36B', transparent: true, opacity: 0.28 })
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(R * 1.28, 0.008, 12, 128),
      ring1Mat
    )
    ring1.rotation.x = Math.PI * 0.42
    ring1.rotation.y = 0.26
    scene.add(ring1)

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(R * 1.44, 0.005, 12, 128),
      new THREE.MeshBasicMaterial({ color: '#45D99F', transparent: true, opacity: 0.16 })
    )
    ring2.rotation.x = -Math.PI * 0.36
    ring2.rotation.z = 0.4
    scene.add(ring2)

    // 5 floating 3D recyclable material totems orbiting around the globe
    const shardSpecs: Array<{
      geo: THREE.BufferGeometry
      color: string
      angle: number
      radius: number
      yOffset: number
      speed: number
    }> = [
      { geo: new THREE.OctahedronGeometry(0.11, 0), color: '#0D9488', angle: 0.3, radius: 2.22, yOffset: 0.6, speed: 0.26 },   // Plastic
      { geo: new THREE.BoxGeometry(0.14, 0.18, 0.05), color: '#E5A00D', angle: 1.55, radius: 2.34, yOffset: -0.32, speed: 0.21 }, // Paper
      { geo: new THREE.IcosahedronGeometry(0.11, 0), color: '#E05A2B', angle: 2.8, radius: 2.28, yOffset: 0.38, speed: 0.24 },  // E-waste
      { geo: new THREE.TetrahedronGeometry(0.12, 0), color: '#38BDF8', angle: 4.1, radius: 2.32, yOffset: -0.58, speed: 0.19 },   // Glass
      { geo: new THREE.DodecahedronGeometry(0.105, 0), color: '#CBD5E1', angle: 5.3, radius: 2.24, yOffset: 0.1, speed: 0.23 }, // Metal
    ]

    const shards = shardSpecs.map((spec) => {
      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.28,
        roughness: 0.25,
        metalness: 0.72,
      })
      const mesh = new THREE.Mesh(spec.geo, mat)
      scene.add(mesh)
      return { mesh, ...spec }
    })

    // Ambient glowing eco-particle field
    const particleCount = 140
    const particlePos = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      const rr = 2.6 + Math.random() * 2.1
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      particlePos[i * 3] = rr * Math.sin(phi) * Math.cos(theta)
      particlePos[i * 3 + 1] = rr * Math.cos(phi) * 0.85
      particlePos[i * 3 + 2] = rr * Math.sin(phi) * Math.sin(theta)
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3))
    const particleMat = new THREE.PointsMaterial({
      color: '#B5F36B',
      size: 0.032,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // Pointer interaction (drag + subtle parallax)
    let isDragging = false
    let prevX = 0
    let prevY = 0
    let velY = 0
    let velX = 0
    let targetTiltX = 0
    let targetTiltY = 0

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true
      prevX = e.clientX
      prevY = e.clientY
    }
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      targetTiltY = ((e.clientX - rect.left) / rect.width - 0.5) * 0.28
      targetTiltX = ((e.clientY - rect.top) / rect.height - 0.5) * 0.2
      if (!isDragging) return
      const dx = e.clientX - prevX
      const dy = e.clientY - prevY
      velY = dx * 0.0055
      velX = dy * 0.004
      rootGroup.rotation.y += velY
      rootGroup.rotation.x = Math.max(-0.65, Math.min(0.85, rootGroup.rotation.x + velX))
      prevX = e.clientX
      prevY = e.clientY
    }
    const onPointerUp = () => {
      isDragging = false
    }

    const dom = renderer.domElement
    dom.style.cursor = 'grab'
    dom.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    const onResize = () => {
      if (!container) return
      const w = container.clientWidth || 520
      const h = container.clientHeight || 520
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    let rafId = 0
    const clock = new THREE.Clock()

    const animate = () => {
      rafId = requestAnimationFrame(animate)
      const elapsed = clock.getElapsedTime()
      const dt = Math.min(0.05, clock.getDelta() || 0.016)

      // Smoothly lerp atmosphere, orbital ring, and particle tint toward active material accent
      atmoMat.uniforms.glowColor.value.lerp(targetColorRef.current, 0.06)
      ring1Mat.color.lerp(targetColorRef.current, 0.06)
      keyLight.color.lerp(targetColorRef.current, 0.06)
      particleMat.color.lerp(targetColorRef.current, 0.06)

      if (!isDragging) {
        velY *= 0.94
        velX *= 0.94
        rootGroup.rotation.y += (reducedMotion ? 0 : 0.0022) + velY
        rootGroup.rotation.x += velX
      }

      // Smooth cursor parallax
      camera.position.x += (targetTiltY - camera.position.x) * 0.05
      camera.position.y += (0.35 - targetTiltX - camera.position.y) * 0.05
      camera.lookAt(0, 0, 0)

      // Orbital ring & particle drift
      if (!reducedMotion) {
        ring1.rotation.z = elapsed * 0.09
        ring2.rotation.y = -elapsed * 0.06
        particles.rotation.y = elapsed * 0.025
      }

      // Pulse primary Vizag beacon ring
      pulseRings.forEach((ring) => {
        const phase = (elapsed * 0.85) % 1
        const s = 0.85 + phase * 1.9
        ring.scale.set(s, s, 1)
        const mat = ring.material as THREE.MeshBasicMaterial
        mat.opacity = Math.max(0, 0.85 * (1 - phase))
      })

      // Traveling data packets along arcs
      packets.forEach((p) => {
        if (!reducedMotion) {
          p.t = (p.t + p.speed * dt * 2.2) % 1
        }
        p.mesh.position.copy(p.curve.getPointAt(p.t))
      })

      // Orbiting 3D recyclable material shards
      shards.forEach((s, idx) => {
        const a = s.angle + (reducedMotion ? 0 : elapsed * s.speed)
        s.mesh.position.set(
          Math.cos(a) * s.radius,
          s.yOffset + Math.sin(elapsed * 1.2 + idx) * 0.14,
          Math.sin(a) * s.radius
        )
        if (!reducedMotion) {
          s.mesh.rotation.x = elapsed * 0.6 + idx
          s.mesh.rotation.y = elapsed * 0.85 + idx
        }
      })

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      dom.removeEventListener('pointerdown', onPointerDown)
      texture.dispose()
      globeGeo.dispose()
      globeMat.dispose()
      wireGeo.dispose()
      wireMat.dispose()
      atmoGeo.dispose()
      atmoMat.dispose()
      particleGeo.dispose()
      particleMat.dispose()
      renderer.dispose()
      if (dom.parentNode === container) {
        container.removeChild(dom)
      }
    }
  }, [])

  if (webglFailed) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <div className="relative flex h-72 w-72 items-center justify-center rounded-full border border-[#B5F36B]/30 bg-gradient-to-br from-[#1F6B4E]/60 to-[#091B16] shadow-[0_0_90px_-10px_rgba(181,243,107,0.35)] sm:h-96 sm:w-96">
          <div className="absolute inset-4 rounded-full border border-dashed border-[#B5F36B]/35 animate-spin [animation-duration:28s]" />
          <div className="text-center">
            <p className="font-mono-tabular text-xs uppercase tracking-[0.22em] text-[#B5F36B]">
              17.92° N · 83.42° E
            </p>
            <p className="font-display mt-1 text-2xl font-bold text-white">Vizag Hub</p>
            <p className="mt-1 text-xs text-[#E9F0E7]/75">8 Active EV Routes</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`relative select-none touch-none ${className}`}
      aria-label="Interactive 3D Earth showing live RELOOM recycling corridors from Visakhapatnam"
      role="img"
    />
  )
}
