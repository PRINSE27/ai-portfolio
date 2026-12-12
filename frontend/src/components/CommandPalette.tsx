import { useEffect, useMemo, useRef, useState } from 'react'
import './CommandPalette.css'

type Command = { label: string; run: () => void }

const go = (id: string) => () => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

const openLink = (url: string) => () => {
  window.open(url, '_blank', 'noopener,noreferrer')
}

const COMMANDS: Command[] = [
  { label: 'Go to Top', run: go('top') },
  { label: 'Go to About', run: go('about') },
  { label: 'Go to Work', run: go('work') },
  { label: 'Go to Contact', run: go('contact') },
  {
    label: 'Toggle theme',
    run: () => document.querySelector<HTMLButtonElement>('.theme-btn')?.click(),
  },
  { label: 'Open GitHub', run: openLink('https://github.com/PRINSE27') },
  {
    label: 'Open LinkedIn',
    run: openLink('https://www.linkedin.com/in/prince-kumar-06233a28b/'),
  },
  {
    label: 'Send email',
    run: () => {
      window.location.href = 'mailto:sukheprince27@gmail.com'
    },
  },
]

function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return COMMANDS.filter((c) => c.label.toLowerCase().includes(q))
  }, [query])

  const close = () => {
    setIsOpen(false)
    setQuery('')
    setSelected(0)
  }

  const runCommand = (cmd: Command) => {
    close()
    cmd.run()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsOpen(true)
      }
    }
    const onOpen = () => setIsOpen(true)

    window.addEventListener('keydown', onKey)
    window.addEventListener('open-palette', onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('open-palette', onOpen)
    }
  }, [])

  useEffect(() => {
    if (isOpen) inputRef.current?.focus()
  }, [isOpen])

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((s) => Math.min(s + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((s) => Math.max(s - 1, 0))
    } else if (e.key === 'Enter') {
      const cmd = results[selected]
      if (cmd) runCommand(cmd)
    } else if (e.key === 'Escape') {
      close()
    }
  }

  if (!isOpen) return null

  return (
    <div className="palette-overlay" onClick={close}>
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          ref={inputRef}
          value={query}
          placeholder="Type a command…"
          aria-label="Search commands"
          onChange={(e) => {
            setQuery(e.target.value)
            setSelected(0)
          }}
          onKeyDown={onInputKey}
        />
        <ul role="listbox">
          {results.map((cmd, i) => (
            <li
              key={cmd.label}
              role="option"
              aria-selected={i === selected}
              className={i === selected ? 'sel' : ''}
              onMouseEnter={() => setSelected(i)}
              onClick={() => runCommand(cmd)}
            >
              {cmd.label}
            </li>
          ))}
          {results.length === 0 && <li className="empty">No matching command</li>}
        </ul>
        <p className="palette-hint">↑ ↓ to move · Enter to run · Esc to close</p>
      </div>
    </div>
  )
}

export default CommandPalette