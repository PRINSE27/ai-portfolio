import { useEffect, useRef } from 'react'
import './ScrollProgress.css'

function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const update = () => {
      const bar = barRef.current
      if (!bar) return
      const max = document.documentElement.scrollHeight - window.innerHeight
      const percent = max > 0 ? (window.scrollY / max) * 100 : 0
      bar.style.width = `${percent}%`
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return <div className="progress" ref={barRef} aria-hidden="true" />
}

export default ScrollProgress