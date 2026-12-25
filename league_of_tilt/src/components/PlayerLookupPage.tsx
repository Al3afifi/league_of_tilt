import { useState } from 'react'
import type {
  LiveGamePlayer,
  MatchParticipant,
  PlayerPlaceholder,
  RecentMatchPlaceholder,
  Region,
} from '../data/mockData'

type LookupTab = 'recent' | 'live'

interface PlayerLookupPageProps {
  player: PlayerPlaceholder
  searchedRiotId: string
  region: Region
  onRefresh: () => void
}

function teamAvgWr(players: { winRate: number }[]): number {
  if (players.length === 0) return 0
  return players.reduce((s, p) => s + p.winRate, 0) / players.length
}

function formatStreak(streak: { type: 'W' | 'L'; count: number }): string {
  return `${streak.type}${streak.count}`
}

function shortName(riotId: string): string {
  return riotId.split('#')[0]
}

function LobbyTrendChart({ matches }: { matches: RecentMatchPlaceholder[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  // Plot oldest -> newest left-to-right
  const ordered = [...matches].reverse()
  const allVals = ordered.flatMap((m) => [m.allyAvgWr, m.enemyAvgWr])
  const yMin = Math.min(45, Math.floor(Math.min(...allVals) - 1))
  const yMax = Math.max(55, Math.ceil(Math.max(...allVals) + 1))

  const w = 266
  const h = 112
  const padL = 30
  const padR = 10
  const padT = 10
  const padB = 20
  const plotW = w - padL - padR
  const plotH = h - padT - padB

  const xFor = (i: number) =>
    ordered.length <= 1 ? padL + plotW / 2 : padL + (i / (ordered.length - 1)) * plotW
  const yFor = (v: number) => padT + ((yMax - v) / (yMax - yMin || 1)) * plotH

  const allyPath = ordered
    .map((m, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(m.allyAvgWr).toFixed(1)}`)
    .join(' ')
  const enemyPath = ordered
    .map((m, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(m.enemyAvgWr).toFixed(1)}`)
    .join(' ')

  const hovered = hoveredIdx !== null ? ordered[hoveredIdx] : null

  return (
    <div className="trend-wrap">
      <div className="trend-head">
        <span className="small muted-text">WR trend (oldest → newest)</span>
        <span className="small tabular trend-legend">
          <span className="wr-good">━ Allies</span>{' '}
          <span className="wr-bad">┅ Enemies</span>
        </span>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="trend-chart"
        role="img"
        aria-label="Teammate and enemy average win rate over recent games"
      >
        {[yMin, 50, yMax].map((val) => {
          const y = yFor(val)
          return (
            <g key={val}>
              <line
                x1={padL}
                y1={y}
                x2={w - padR}
                y2={y}
                className={val === 50 ? 'chart-baseline' : 'chart-grid'}
              />
              <text
                x={padL - 4}
                y={y + 3}
                textAnchor="end"
                className="chart-axis-text"
              >
                {val}%
              </text>
            </g>
          )
        })}

        <path d={enemyPath} fill="none" className="trend-line-enemy" />
        <path d={allyPath} fill="none" className="trend-line-ally" />

        {ordered.map((m, i) => {
          const cx = xFor(i)
          return (
            <g
              key={m.id}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="chart-point-group"
            >
              <circle
                cx={cx}
                cy={yFor(m.enemyAvgWr)}
                r={hoveredIdx === i ? 3.5 : 2}
                className="trend-dot-enemy"
              />
              <circle
                cx={cx}
                cy={yFor(m.allyAvgWr)}
                r={hoveredIdx === i ? 3.8 : 2.3}
                className="trend-dot-ally"
              />
              <rect
                x={cx - plotW / (ordered.length * 2)}
                y={padT}
                width={plotW / ordered.length}
                height={plotH + padB}
                fill="transparent"
              />
              <text
                x={cx}
                y={h - 5}
                textAnchor="middle"
                className="chart-axis-text"
              >
                {m.result === 'win' ? 'W' : 'L'}
              </text>
            </g>
          )
        })}
      </svg>

      <div className="trend-readout small muted-text tabular">
        {hovered
          ? `${hovered.playedAgo} (${hovered.champion}): Allies ${hovered.allyAvgWr.toFixed(1)}% vs ${hovered.enemyAvgWr.toFixed(1)}%`
          : 'Hover points for per-game lobby WR'}
      </div>
    </div>
  )
}

function ParticipantTable({
  label,
  players,
  highlightClass,
}: {
  label: string
  players: MatchParticipant[]
  highlightClass: 'team-ally' | 'team-enemy'
}) {
  const others = players.filter((p) => !p.isTarget)
  const avg = teamAvgWr(others.length > 0 ? others : players)
  const maxDmg = Math.max(...players.map((p) => p.damage), 1)

  return (
    <div className="sub-table-block">
      <div className={`sub-table-header ${highlightClass}`}>
        <span>{label}</span>
        <span className="tabular">
          Avg WR{others.length < players.length ? ' (excl. you)' : ''}:{' '}
          <strong>{avg.toFixed(1)}%</strong>
        </span>
      </div>
      <div className="table-scroll">
        <table className="data-table compact">
          <thead>
            <tr>
              <th>Player</th>
              <th>Champ</th>
              <th>Rank</th>
              <th className="num">WR</th>
              <th className="num">Streak</th>
              <th className="num">KDA</th>
              <th className="num">CS/m</th>
              <th>Damage</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.riotId} className={p.isTarget ? 'row-target' : ''}>
                <td>
                  {shortName(p.riotId)}
                  {p.isTarget && <span className="self-mark"> *</span>}
                </td>
                <td>{p.champion}</td>
                <td className="muted-text">{p.rank}</td>
                <td
                  className={`num tabular ${p.winRate >= 50 ? 'wr-good' : 'wr-bad'}`}
                >
                  {p.winRate.toFixed(1)}%{' '}
                  <span className="muted-text small">({p.games})</span>
                </td>
                <td className="num tabular">
                  <span
                    className={
                      p.streak.type === 'W' ? 'streak-win' : 'streak-loss'
                    }
                  >
                    {formatStreak(p.streak)}
                  </span>
                </td>
                <td className="num tabular">{p.kda}</td>
                <td className="num tabular">{p.csPerMin.toFixed(1)}</td>
                <td className="dmg-cell">
                  <div className="dmg-bar-track">
                    <div
                      className="dmg-bar-fill"
                      style={{ width: `${Math.round((p.damage / maxDmg) * 100)}%` }}
                    />
                  </div>
                  <span className="tabular small muted-text">
                    {p.damage.toLocaleString()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function LiveTeamTable({
  label,
  players,
  sideClass,
}: {
  label: string
  players: LiveGamePlayer[]
  sideClass: 'team-ally' | 'team-enemy'
}) {
  const others = players.filter((p) => !p.isTarget)
  const avg = teamAvgWr(others.length > 0 ? others : players)

  return (
    <div className="panel">
      <div className={`sub-table-header ${sideClass}`}>
        <strong>{label}</strong>
        <span className="tabular">
          Avg WR{others.length < players.length ? ' (excl. you)' : ''}:{' '}
          <strong>{avg.toFixed(1)}%</strong>
        </span>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>Role</th>
              <th>Player</th>
              <th>Champion</th>
              <th>Rank</th>
              <th className="num">Win Rate</th>
              <th className="num">Games</th>
              <th className="num">Streak</th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.riotId} className={p.isTarget ? 'row-target' : ''}>
                <td className="muted-text">{p.role}</td>
                <td>
                  {shortName(p.riotId)}
                  {p.isTarget && <span className="self-mark"> *</span>}
                </td>
                <td>{p.champion}</td>
                <td className="muted-text">{p.rank}</td>
                <td
                  className={`num tabular ${p.winRate >= 50 ? 'wr-good' : 'wr-bad'}`}
                >
                  {p.winRate.toFixed(1)}%
                </td>
                <td className="num tabular">{p.games}</td>
                <td className="num tabular">
                  <span
                    className={
                      p.streak.type === 'W' ? 'streak-win' : 'streak-loss'
                    }
                  >
                    {formatStreak(p.streak)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function PlayerLookupPage({
  player,
  searchedRiotId,
  region,
  onRefresh,
}: PlayerLookupPageProps) {
  const [tab, setTab] = useState<LookupTab>('recent')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const totalGames = player.wins + player.losses
  const playerWr = (player.wins / (totalGames || 1)) * 100

  const recentCount = player.recentMatches.length
  const recentWins = player.recentMatches.filter((m) => m.result === 'win').length
  const recentLosses = recentCount - recentWins
  const recentWr = (recentWins / (recentCount || 1)) * 100

  const recentAllyAvg =
    player.recentMatches.reduce((s, m) => s + m.allyAvgWr, 0) / (recentCount || 1)
  const recentEnemyAvg =
    player.recentMatches.reduce((s, m) => s + m.enemyAvgWr, 0) / (recentCount || 1)
  const wrDiff = recentAllyAvg - recentEnemyAvg

  const avgKills =
    player.recentMatches.reduce((s, m) => s + m.kills, 0) / (recentCount || 1)
  const avgDeaths =
    player.recentMatches.reduce((s, m) => s + m.deaths, 0) / (recentCount || 1)
  const avgAssists =
    player.recentMatches.reduce((s, m) => s + m.assists, 0) / (recentCount || 1)
  const avgKda = (avgKills + avgAssists) / (avgDeaths || 1)

  return (
    <section className="page-section">
      <div className="panel player-header-panel">
        <div className="player-identity">
          <div className="profile-icon-box" aria-label={`Level ${player.level}`}>
            <span className="profile-icon-text">LT</span>
            <span className="level-badge tabular">{player.level}</span>
          </div>
          <div>
            <div className="player-name-row">
              <h1 className="page-title">{searchedRiotId}</h1>
              <span className="region-chip">{region === 'NA1' ? 'NA' : region}</span>
              <span className="tag-placeholder">mock</span>
            </div>
            <div className="profile-actions-inline">
              <button type="button" className="btn-update" onClick={onRefresh}>
                Update
              </button>
              <span className="muted-text small">
                Last updated: {player.lastUpdated}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="player-grid">
        <aside className="player-sidebar">
          <div className="panel side-box">
            <div className="side-box-head">Ranked Solo</div>
            <div className="rank-box-body">
              <div className="tier-badge" aria-hidden="true">
                E2
              </div>
              <div className="rank-main">
                <strong className="rank-tier">{player.rank}</strong>
                <span className="muted-text small tabular">{player.lp} LP</span>
              </div>
              <div className="rank-wl tabular">
                <span className="small muted-text">
                  {player.wins}W {player.losses}L
                </span>
                <span className={playerWr >= 50 ? 'wr-good small' : 'wr-bad small'}>
                  Win Rate {playerWr.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>

          <div className="panel side-box">
            <div className="side-box-head">
              Lobby WR <span className="muted-text small">({recentCount}G, excl. you)</span>
            </div>
            <div className="kv-list">
              <div className="kv-row">
                <span className="muted-text">Allies avg WR</span>
                <strong className={`tabular ${recentAllyAvg >= 50 ? 'wr-good' : 'wr-bad'}`}>
                  {recentAllyAvg.toFixed(1)}%
                </strong>
              </div>
              <div className="kv-row">
                <span className="muted-text">Enemies avg WR</span>
                <strong className={`tabular ${recentEnemyAvg >= 50 ? 'wr-good' : 'wr-bad'}`}>
                  {recentEnemyAvg.toFixed(1)}%
                </strong>
              </div>
              <div className="kv-row">
                <span className="muted-text">Diff (Allies − Enemies)</span>
                <strong className={`tabular ${wrDiff >= 0 ? 'wr-good' : 'wr-bad'}`}>
                  {wrDiff >= 0 ? '+' : ''}
                  {wrDiff.toFixed(1)}%
                </strong>
              </div>
              <div className="kv-row">
                <span className="muted-text">Current streak</span>
                <strong
                  className={`tabular ${player.streak.type === 'W' ? 'streak-win' : 'streak-loss'}`}
                >
                  {formatStreak(player.streak)}
                </strong>
              </div>
            </div>

            <LobbyTrendChart matches={player.recentMatches} />
          </div>

          <div className="panel side-box">
            <div className="side-box-head">Champions (Season)</div>
            <div className="champ-pool-list">
              {player.champions.map((c) => {
                const wr = (c.wins / (c.games || 1)) * 100
                return (
                  <div key={c.champion} className="champ-pool-row">
                    <div className="mini-champ-box">{c.tag}</div>
                    <div className="champ-pool-name">
                      <strong>{c.champion}</strong>
                      <span className="muted-text small tabular">
                        CS {c.csPerMin.toFixed(1)}/m
                      </span>
                    </div>
                    <div className="champ-pool-kda tabular">
                      <span className="small">
                        <strong>{c.kdaRatio.toFixed(2)}:1</strong>
                      </span>
                      <span className="muted-text small">{c.kda}</span>
                    </div>
                    <div className="champ-pool-wr tabular">
                      <strong className={`small ${wr >= 50 ? 'wr-good' : 'wr-bad'}`}>
                        {wr.toFixed(0)}%
                      </strong>
                      <span className="muted-text small">{c.games}G</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </aside>

        <div className="player-main">
          <div className="panel tabs-bar" role="tablist" aria-label="Player view">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'recent'}
              className={`inline-tab ${tab === 'recent' ? 'is-active' : ''}`}
              onClick={() => setTab('recent')}
            >
              Match History
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'live'}
              className={`inline-tab ${tab === 'live' ? 'is-active' : ''}`}
              onClick={() => setTab('live')}
            >
              Live Game
            </button>
          </div>

          {tab === 'recent' ? (
            <>
              <div className="panel recent-bar">
                <div className="recent-wl-block">
                  <span className="muted-text small tabular">
                    {recentCount}G {recentWins}W {recentLosses}L
                  </span>
                  <div className="wl-bar" aria-hidden="true">
                    <div
                      className="wl-bar-win"
                      style={{ width: `${recentWr}%` }}
                    />
                  </div>
                  <strong className="small tabular">{recentWr.toFixed(0)}%</strong>
                </div>
                <div className="recent-kda-block tabular">
                  <span className="small">
                    {avgKills.toFixed(1)} /{' '}
                    <span className="wr-bad">{avgDeaths.toFixed(1)}</span> /{' '}
                    {avgAssists.toFixed(1)}
                  </span>
                  <strong className="small">{avgKda.toFixed(2)}:1 KDA</strong>
                </div>
                <div className="recent-lobby-block tabular small">
                  <span className="muted-text">Allies: </span>
                  <strong className={recentAllyAvg >= 50 ? 'wr-good' : 'wr-bad'}>
                    {recentAllyAvg.toFixed(1)}%
                  </strong>
                  <span className="muted-text"> · Enemies: </span>
                  <strong className={recentEnemyAvg >= 50 ? 'wr-good' : 'wr-bad'}>
                    {recentEnemyAvg.toFixed(1)}%
                  </strong>
                </div>
              </div>

              <div className="match-list">
                {player.recentMatches.map((m) => {
                  const isExpanded = expandedId === m.id
                  const allies = m.participants.filter((p) => p.team === 'ally')
                  const enemies = m.participants.filter((p) => p.team === 'enemy')
                  return (
                    <div
                      key={m.id}
                      className={`match-card ${m.result === 'win' ? 'is-win' : 'is-loss'}`}
                    >
                      <div className="match-row-wrap">
                        <div className="match-row">
                          <div className="match-col-meta">
                            <span
                              className={`match-queue ${m.result === 'win' ? 'wr-good' : 'wr-bad'}`}
                            >
                              {m.queue}
                            </span>
                            <span className="muted-text small">{m.playedAgo}</span>
                            <span className="meta-divider" />
                            <strong className="small">
                              {m.result === 'win' ? 'Victory' : 'Defeat'}
                            </strong>
                            <span className="muted-text small tabular">
                              {m.duration}
                            </span>
                          </div>

                          <div className="match-col-champ">
                            <div className="match-champ-line">
                              <div className="match-champ-box">{m.champTag}</div>
                              <div>
                                <div className="match-kda tabular">
                                  <strong>{m.kills}</strong> /{' '}
                                  <strong className="wr-bad">{m.deaths}</strong> /{' '}
                                  <strong>{m.assists}</strong>
                                </div>
                                <div className="muted-text small tabular">
                                  {m.kdaRatio.toFixed(2)}:1 KDA
                                </div>
                              </div>
                            </div>
                            <div className="muted-text small tabular">
                              {m.champion} · CS {m.cs} ({m.csPerMin.toFixed(1)}) · KP{' '}
                              {m.kpPercent}%
                            </div>
                          </div>

                          <div className="match-col-lobby tabular small">
                            <div className="lobby-line">
                              <span className="muted-text">Allies</span>
                              <strong className={m.allyAvgWr >= 50 ? 'wr-good' : 'wr-bad'}>
                                {m.allyAvgWr.toFixed(1)}%
                              </strong>
                            </div>
                            <div className="lobby-line">
                              <span className="muted-text">Enemies</span>
                              <strong className={m.enemyAvgWr >= 50 ? 'wr-good' : 'wr-bad'}>
                                {m.enemyAvgWr.toFixed(1)}%
                              </strong>
                            </div>
                          </div>

                          <div className="match-col-roster">
                            <div className="roster-col">
                              {allies.map((p) => (
                                <span
                                  key={p.riotId}
                                  className={`roster-player ${p.isTarget ? 'is-self' : ''}`}
                                  title={`${p.riotId} (${p.winRate}% · ${formatStreak(p.streak)})`}
                                >
                                  <span className="roster-tag">{p.champTag}</span>
                                  <span className="roster-name">
                                    {shortName(p.riotId)}
                                  </span>
                                </span>
                              ))}
                            </div>
                            <div className="roster-col">
                              {enemies.map((p) => (
                                <span
                                  key={p.riotId}
                                  className="roster-player"
                                  title={`${p.riotId} (${p.winRate}% · ${formatStreak(p.streak)})`}
                                >
                                  <span className="roster-tag">{p.champTag}</span>
                                  <span className="roster-name">
                                    {shortName(p.riotId)}
                                  </span>
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="match-expand-btn"
                          onClick={() => setExpandedId(isExpanded ? null : m.id)}
                          aria-expanded={isExpanded}
                          aria-label={isExpanded ? 'Hide details' : 'Show details'}
                        >
                          {isExpanded ? '▲' : '▼'}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="match-details">
                          <ParticipantTable
                            label="Your Team"
                            players={allies}
                            highlightClass="team-ally"
                          />
                          <ParticipantTable
                            label="Enemy Team"
                            players={enemies}
                            highlightClass="team-enemy"
                          />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </>
          ) : (
            <div className="live-section">
              <div className="panel live-meta">
                <span>
                  <strong>{player.liveGame.queue}</strong> · {player.liveGame.map} ·{' '}
                  <span className="tabular">{player.liveGame.elapsed}</span>
                </span>
                <span className="muted-text small">
                  Placeholder — live uses <code>spectator-v5</code> + cached{' '}
                  <code>league-v4</code>
                </span>
              </div>

              <div className="live-grid">
                <LiveTeamTable
                  label="Blue Team"
                  players={player.liveGame.blueTeam}
                  sideClass="team-ally"
                />
                <LiveTeamTable
                  label="Red Team"
                  players={player.liveGame.redTeam}
                  sideClass="team-enemy"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
