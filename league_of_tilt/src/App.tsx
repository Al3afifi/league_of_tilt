import { useEffect, useState } from 'react'
import { ChampionStatsPage } from './components/ChampionStatsPage'
import { Header, type AppPage, type ThemeMode } from './components/Header'
import { PlayerLookupPage } from './components/PlayerLookupPage'
import { PLACEHOLDER_PLAYER, type Region } from './data/mockData'
import './App.css'

const THEME_STORAGE_KEY = 'league_of_tilt_theme'

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY)
    if (
      saved === 'charcoal' ||
      saved === 'glacier' ||
      saved === 'sage' ||
      saved === 'rage'
    ) {
      return saved
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
  return 'sage'
}

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('player')
  const [region, setRegion] = useState<Region>('NA1')
  const [searchedRiotId, setSearchedRiotId] = useState(PLACEHOLDER_PLAYER.riotId)
  const [notice, setNotice] = useState<string | null>(null)
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage errors
    }
  }, [theme])

  function handleSearch(riotId: string, nextRegion: Region) {
    setRegion(nextRegion)
    setSearchedRiotId(riotId)
    setActivePage('player')
    setNotice(
      `Mock lookup for ${riotId} (${nextRegion === 'NA1' ? 'NA' : nextRegion}) — backend Riot API proxy is not wired up yet.`,
    )
  }

  function handleRefresh() {
    setNotice(
      'Refresh is a placeholder. Once wired up, this will re-fetch match history and rank snapshots using cache TTL.',
    )
  }

  return (
    <div className="app-shell">
      <Header
        activePage={activePage}
        onNavigate={(page) => {
          setActivePage(page)
          setNotice(null)
        }}
        region={region}
        onRegionChange={setRegion}
        currentQuery={searchedRiotId}
        onSearch={handleSearch}
        theme={theme}
        onSelectTheme={setTheme}
      />

      <main className="app-main">
        {notice && (
          <div className="notice-bar" role="status">
            <span>{notice}</span>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setNotice(null)}
            >
              Dismiss
            </button>
          </div>
        )}

        {activePage === 'player' ? (
          <PlayerLookupPage
            player={PLACEHOLDER_PLAYER}
            searchedRiotId={searchedRiotId}
            region={region}
            onRefresh={handleRefresh}
          />
        ) : (
          <ChampionStatsPage />
        )}
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          league_of_tilt is not endorsed by Riot Games and does not reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.
          
        </div>
      </footer>
    </div>
  )
}
