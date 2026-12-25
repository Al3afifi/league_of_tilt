import { useEffect, useRef, useState, type FormEvent } from 'react'
import { REGIONS, type Region } from '../data/mockData'

export type AppPage = 'player' | 'champions'
export type ThemeMode = 'glacier' | 'sage' | 'charcoal' | 'rage'

const THEME_ORDER: ThemeMode[] = ['glacier', 'sage', 'charcoal']
const THEME_LABELS: Record<ThemeMode, string> = {
  glacier: 'Glacier',
  sage: 'Sage',
  charcoal: 'Charcoal',
  rage: 'Rage',
}

const EASTER_EGG_CLICKS = 5
const EASTER_EGG_WINDOW_MS = 1200

interface HeaderProps {
  activePage: AppPage
  onNavigate: (page: AppPage) => void
  region: Region
  onRegionChange: (region: Region) => void
  currentQuery: string
  onSearch: (riotId: string, region: Region) => void
  theme: ThemeMode
  onSelectTheme: (theme: ThemeMode) => void
}

function SunIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className="theme-icon">
      <circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.4 3.4l1.3 1.3M11.3 11.3l1.3 1.3M12.6 3.4l-1.3 1.3M4.7 11.3l-1.3 1.3"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" className="theme-icon">
      <path
        d="M12.8 9.8A5.2 5.2 0 0 1 6.2 3.2a5.2 5.2 0 1 0 6.6 6.6Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Header({
  activePage,
  onNavigate,
  region,
  onRegionChange,
  currentQuery,
  onSearch,
  theme,
  onSelectTheme,
}: HeaderProps) {
  const [input, setInput] = useState(currentQuery)
  const [showThemeLabel, setShowThemeLabel] = useState(false)
  const hideTimerRef = useRef<number | null>(null)
  const streakSourceRef = useRef<'home' | 'slider' | null>(null)
  const streakCountRef = useRef(0)
  const lastClickAtRef = useRef(0)

  useEffect(() => {
    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current)
      }
    }
  }, [])

  function registerEasterEggClick(source: 'home' | 'slider'): boolean {
    const now = Date.now()
    const withinWindow = now - lastClickAtRef.current <= EASTER_EGG_WINDOW_MS
    if (streakSourceRef.current === source && withinWindow) {
      streakCountRef.current += 1
    } else {
      streakSourceRef.current = source
      streakCountRef.current = 1
    }
    lastClickAtRef.current = now

    if (streakCountRef.current >= EASTER_EGG_CLICKS) {
      streakCountRef.current = 0
      streakSourceRef.current = null
      return true
    }
    return false
  }

  function triggerThemeSelect(next: ThemeMode) {
    onSelectTheme(next)
    setShowThemeLabel(true)
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current)
    }
    hideTimerRef.current = window.setTimeout(() => {
      setShowThemeLabel(false)
    }, 1350)
  }

  function handleHomeClick() {
    if (registerEasterEggClick('home')) {
      triggerThemeSelect('rage')
    }
    onNavigate('player')
  }

  function cycleTheme() {
    if (registerEasterEggClick('slider')) {
      triggerThemeSelect('rage')
      return
    }
    const idx = THEME_ORDER.indexOf(theme)
    const next = THEME_ORDER[idx === -1 ? 0 : (idx + 1) % THEME_ORDER.length]
    triggerThemeSelect(next)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed) return
    onSearch(trimmed, region)
  }

  const themeIndex = THEME_ORDER.indexOf(theme)
  const thumbStop = themeIndex === -1 ? 1 : themeIndex

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <div className="header-left">
          <button
            type="button"
            className="site-title"
            onClick={handleHomeClick}
          >
            league_of_tilt
          </button>

          <nav className="site-nav" aria-label="Primary">
            <button
              type="button"
              className={`nav-link ${activePage === 'player' ? 'is-active' : ''}`}
              onClick={() => onNavigate('player')}
            >
              Summoner
            </button>
            <button
              type="button"
              className={`nav-link ${activePage === 'champions' ? 'is-active' : ''}`}
              onClick={() => onNavigate('champions')}
            >
              Champions
            </button>
          </nav>
        </div>

        <div className="header-right">
          <form className="search-form" onSubmit={handleSubmit}>
            <select
              className="region-select"
              aria-label="Region"
              value={region}
              onChange={(e) => onRegionChange(e.target.value as Region)}
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r === 'NA1' ? 'NA' : r}
                </option>
              ))}
            </select>
            <input
              type="text"
              className="search-input"
              placeholder="GameName#TAG"
              aria-label="Riot ID"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn-search">
              Search
            </button>
          </form>

          <div className="theme-slider-wrap">
            <button
              type="button"
              className="theme-icon-btn"
              onClick={() => triggerThemeSelect('glacier')}
              aria-label="Switch to Glacier light theme"
              title="Glacier"
            >
              <SunIcon />
            </button>

            <button
              type="button"
              className="theme-slider"
              onClick={cycleTheme}
              aria-label={`Theme: ${THEME_LABELS[theme]}. Click to cycle themes`}
              title={`Theme: ${THEME_LABELS[theme]} (click to cycle)`}
            >
              <span
                className="theme-thumb"
                aria-hidden="true"
                style={{ transform: `translateX(${thumbStop * 18}px)` }}
              />
            </button>

            <button
              type="button"
              className="theme-icon-btn"
              onClick={() => triggerThemeSelect('charcoal')}
              aria-label="Switch to Charcoal dark theme"
              title="Charcoal"
            >
              <MoonIcon />
            </button>

            <span
              className={`theme-toast ${showThemeLabel ? 'is-visible' : ''}`}
              aria-live="polite"
            >
              {THEME_LABELS[theme]}
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
