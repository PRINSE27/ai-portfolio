import { useEffect, useState } from 'react'
import './BootScreen.css'

const LINES = [
  '> initializing portfolio.exe',
  '> loading particle engine ...... ok',
  '> waking up the AI twin ........ ok',
  '> welcome, visitor.',
]

const STEP = 400

function shouldSkip(): boolean {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  try {
    return calm || sessionStorage.getItem('boot-seen') === '1'
  } catch {
    return calm
  }
}

function BootScreen() {
  const [skip] = useState(shouldSkip)
  const [shown, setShown] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [done, setDone] = useState(skip)

  useEffect(() => {
    if (skip) return

    try {
      sessionStorage.setItem('boot-seen', '1')
    } catch {
      /* storage can be blocked, that is fine */
    }

    const timers: number[] = []
    LINES.forEach((_, i) => {
      timers.push(window.setTimeout(() => setShown(i + 1), STEP * (i + 1)))
    })
    timers.push(window.setTimeout(() => setLeaving(true), STEP * LINES.length + 700))
    timers.push(window.setTimeout(() => setDone(true), STEP * LINES.length + 1400))

    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [skip])

  if (done) return null

  return (
    <div
      className={`boot ${leaving ? 'leaving' : ''}`}
      role="status"
      aria-live="polite"
    >
      <pre>
        {LINES.slice(0, shown).join('\n')}
        <span className="caret">█</span>
      </pre>
    </div>
  )
}

export default BootScreen