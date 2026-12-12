import { useEffect, useRef } from 'react'
import './CustomCursor.css'

function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ring = ringRef.current
    if (!ring) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let targetX = -100
    let targetY = -100
    let x = -100
    let y = -100
    let frame = 0

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX
      targetY = e.clientY
      ring.classList.add('on')
      const over = e.target as Element | null
      ring.classList.toggle(
        'big',
        !!over?.closest('a, button, canvas, input, textarea'),
      )
    }

    const tick = () => {
      x += (targetX - x) * 0.15
      y += (targetY - y) * 0.15
      ring.style.transform = `translate(${x}px, ${y}px)`
      frame = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove)
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return <div className="cursor-ring" ref={ringRef} aria-hidden="true" />
}

export default CustomCursor