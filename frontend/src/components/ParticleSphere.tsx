import { useEffect, useRef, useState } from 'react'
import './ParticleSphere.css'

type Vec = [number, number, number]
type Mode = 'static' | 'swing' | 'spin' | 'roll'
type Shape = { name: string; mode: Mode; make: (n: number) => Vec[] }
type Particle = {
  x: number
  y: number
  z: number
  ox: number
  oy: number
  ease: number
  color: number
}

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = () => (Math.random() < 0.5 ? -1 : 1)

function makeText(n: number): Vec[] {
  const off = document.createElement('canvas')
  off.width = 300
  off.height = 150
  const c = off.getContext('2d')
  const spots: [number, number][] = []

  if (c) {
    c.fillStyle = '#fff'
    c.font = '900 150px system-ui, Arial'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText('PK', 150, 82)
    const data = c.getImageData(0, 0, 300, 150).data
    for (let y = 0; y < 150; y += 2) {
      for (let x = 0; x < 300; x += 2) {
        if (data[(y * 300 + x) * 4 + 3] > 128) {
          spots.push([(x - 150) / 150, (y - 75) / 150])
        }
      }
    }
  }
  if (!spots.length) spots.push([0, 0])

  const out: Vec[] = []
  for (let i = 0; i < n; i++) {
    const [x, y] = spots[Math.floor(Math.random() * spots.length)]
    out.push([x * 1.5, y * 1.5, rand(-0.08, 0.08)])
  }
  return out
}

// centre x, y, z, width, height, depth, share of dots
const ROBOT_PARTS: number[][] = [
  [0, 0.62, 0, 0.56, 0.42, 0.42, 0.2], // head
  [-0.14, 0.66, 0.22, 0.12, 0.1, 0.04, 0.04], // left eye
  [0.14, 0.66, 0.22, 0.12, 0.1, 0.04, 0.04], // right eye
  [0, 0.52, 0.22, 0.3, 0.04, 0.04, 0.03], // mouth
  [0, 0.93, 0, 0.04, 0.2, 0.04, 0.03], // antenna
  [0, 1.05, 0, 0.12, 0.12, 0.12, 0.03], // antenna tip
  [0, 0.05, 0, 0.7, 0.62, 0.4, 0.22], // body
  [0, 0.1, 0.21, 0.2, 0.2, 0.04, 0.04], // chest light
  [-0.5, 0.05, 0, 0.16, 0.55, 0.16, 0.08], // left arm
  [0.5, 0.05, 0, 0.16, 0.55, 0.16, 0.08], // right arm
  [-0.2, -0.62, 0, 0.2, 0.5, 0.2, 0.09], // left leg
  [0.2, -0.62, 0, 0.2, 0.5, 0.2, 0.09], // right leg
]

function makeRobot(n: number): Vec[] {
  const total = ROBOT_PARTS.reduce((sum, p) => sum + p[6], 0)
  const out: Vec[] = []
  for (let i = 0; i < n; i++) {
    let r = Math.random() * total
    let part = ROBOT_PARTS[0]
    for (const p of ROBOT_PARTS) {
      r -= p[6]
      if (r <= 0) {
        part = p
        break
      }
    }
    const [cx, cy, cz, w, h, d] = part
    const size = [w, h, d]
    const q: Vec = [rand(-w / 2, w / 2), rand(-h / 2, h / 2), rand(-d / 2, d / 2)]
    const axis = Math.floor(Math.random() * 3)
    q[axis] = pick() * (size[axis] / 2)
    out.push([cx + q[0], -(cy + q[1]), cz + q[2]])
  }
  return out
}

function makeSphere(n: number): Vec[] {
  const out: Vec[] = []
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const a = i * 2.39996
    out.push([Math.cos(a) * r, y, Math.sin(a) * r])
  }
  return out
}

function makeCube(n: number): Vec[] {
  const out: Vec[] = []
  for (let i = 0; i < n; i++) {
    const h = Math.random() < 0.7 ? 0.75 : 0.38
    const axis = Math.floor(Math.random() * 3)
    const q: Vec = [0, 0, 0]
    for (let k = 0; k < 3; k++) {
      q[k] = k === axis ? rand(-h, h) : pick() * h
    }
    out.push(q)
  }
  return out
}

function makeDNA(n: number): Vec[] {
  const out: Vec[] = []
  for (let i = 0; i < n; i++) {
    if (Math.random() < 0.7) {
      const t = rand(-1, 1)
      const a = t * Math.PI * 3 + (Math.random() < 0.5 ? 0 : Math.PI)
      out.push([Math.cos(a) * 0.45 + rand(-0.02, 0.02), t * 1.1, Math.sin(a) * 0.45])
    } else {
      const t = Math.round(rand(-1, 1) * 8) / 8
      const a = t * Math.PI * 3
      const u = rand(-1, 1)
      out.push([Math.cos(a) * 0.45 * u, t * 1.1, Math.sin(a) * 0.45 * u])
    }
  }
  return out
}

function makeGear(n: number): Vec[] {
  const teeth = 10
  const base = 0.62
  const tooth = 0.17
  const hub = 0.22
  const half = 0.12
  const out: Vec[] = []
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2)
    const outer = base + (((a * teeth) / (Math.PI * 2)) % 1 < 0.5 ? tooth : 0)
    const roll = Math.random()
    let r: number
    let z: number
    if (roll < 0.45) {
      r = outer
      z = rand(-half, half)
    } else if (roll < 0.6) {
      r = hub
      z = rand(-half, half)
    } else {
      r = rand(hub, outer)
      z = pick() * half
    }
    out.push([Math.cos(a) * r, Math.sin(a) * r, z])
  }
  return out
}

function makeTorus(n: number): Vec[] {
  const R = 0.68
  const r = 0.26
  const out: Vec[] = []
  for (let i = 0; i < n; i++) {
    const u = rand(0, Math.PI * 2)
    const v = rand(0, Math.PI * 2)
    const ring = R + r * Math.cos(v)
    out.push([ring * Math.cos(u), ring * Math.sin(u), r * Math.sin(v)])
  }
  return out
}

const SHAPES: Shape[] = [
  { name: 'PK', mode: 'static', make: makeText },
  { name: 'Robot', mode: 'swing', make: makeRobot },
  { name: 'Sphere', mode: 'spin', make: makeSphere },
  { name: 'Cube', mode: 'spin', make: makeCube },
  { name: 'DNA helix', mode: 'spin', make: makeDNA },
  { name: 'Gear', mode: 'roll', make: makeGear },
  { name: 'Torus', mode: 'spin', make: makeTorus },
]

function ParticleSphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [label, setLabel] = useState(SHAPES[0].name)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const count = window.innerWidth < 700 ? 700 : 1300
    const HOLD = 4500

    const targets = SHAPES.map((shape) => {
      const points = shape.make(count)
      const flat = new Float32Array(count * 3)
      points.forEach((p, i) => {
        flat[i * 3] = p[0]
        flat[i * 3 + 1] = p[1]
        flat[i * 3 + 2] = p[2]
      })
      return flat
    })

    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: rand(-450, 450),
      y: rand(-450, 450),
      z: rand(-450, 450),
      ox: 0,
      oy: 0,
      ease: rand(0.035, 0.08),
      color: i % 3,
    }))

    let width = 0
    let height = 0
    let spin = 0
    let current = 0
    let changedAt = performance.now()
    let frame = 0
    const mouse = { x: -999, y: -999 }

    const go = (index: number) => {
      current = index % SHAPES.length
      changedAt = performance.now()
      setLabel(SHAPES[current].name)
    }

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = e.clientX - rect.left
      mouse.y = e.clientY - rect.top
    }

    const onLeave = () => {
      mouse.x = -999
      mouse.y = -999
    }

    const onClick = () => go(current + 1)

    const draw = (now: number) => {
      if (!calm && now - changedAt > HOLD) go(current + 1)

      ctx.clearRect(0, 0, width, height)

      const styles = getComputedStyle(document.documentElement)
      const colors = ['--a', '--b', '--c'].map((name) =>
        styles.getPropertyValue(name).trim(),
      )

      const wide = width > 820
      const cx = wide ? width * 0.72 : width * 0.5
      const cy = wide ? height * 0.5 : height * 0.74
      const R = Math.min(width, height) * (wide ? 0.36 : 0.24)

      if (!calm) spin += 0.005
      const shape = SHAPES[current]
      let ry = 0
      let rz = 0
      if (shape.mode === 'spin') ry = calm ? 0 : spin
      if (shape.mode === 'swing') ry = calm ? 0 : Math.sin(spin * 1.2) * 0.7
      if (shape.mode === 'roll') {
        ry = 0.55
        rz = calm ? 0 : spin * 1.5
      }
      const cosY = Math.cos(ry)
      const sinY = Math.sin(ry)
      const cosZ = Math.cos(rz)
      const sinZ = Math.sin(rz)
      const target = targets[current]

      for (let i = 0; i < count; i++) {
        const p = particles[i]
        const x = target[i * 3]
        const y = target[i * 3 + 1]
        const z = target[i * 3 + 2]

        const x1 = x * cosZ - y * sinZ
        const y1 = x * sinZ + y * cosZ
        const x2 = x1 * cosY + z * sinY
        const z2 = -x1 * sinY + z * cosY

        p.x += (x2 * R - p.x) * p.ease
        p.y += (y1 * R - p.y) * p.ease
        p.z += (z2 * R - p.z) * p.ease

        const k = 700 / (700 + p.z)
        const px = cx + p.x * k + p.ox
        const py = cy + p.y * k + p.oy

        const dx = px - mouse.x
        const dy = py - mouse.y
        const d = Math.hypot(dx, dy)
        if (d < 110 && d > 0) {
          p.ox += (dx / d) * (110 - d) * 0.12
          p.oy += (dy / d) * (110 - d) * 0.12
        }
        p.ox *= 0.92
        p.oy *= 0.92

        ctx.globalAlpha = 0.25 + 0.6 * k * k
        ctx.fillStyle = colors[p.color]
        ctx.fillRect(px, py, 2.2 * k, 2.2 * k)
      }

      ctx.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }

    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('click', onClick)
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <>
      <canvas
        ref={canvasRef}
        className="particles"
        aria-label="Decorative animation of particles forming my initials and engineering shapes. Click to change shape."
      />
      <p className="shape-label">{label}</p>
    </>
  )
}

export default ParticleSphere