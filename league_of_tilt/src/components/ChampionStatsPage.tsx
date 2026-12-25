import { useState } from 'react'
import {
  PATCHES,
  PLACEHOLDER_CHAMPIONS,
  type ChampionMetric,
  type PatchRankWrSeries,
  type Role,
  type StatPoint,
} from '../data/mockData'

type AxisMode = 'rank' | 'patch'

const ROLES: Role[] = ['All', 'Top', 'Jungle', 'Mid', 'Bot', 'Support']

interface ChartConfig {
  metric: ChampionMetric
  title: string
  note?: string
  baseline?: number
  formatValue: (v: number) => string
  formatTick: (v: number) => string
}

const CHART_CONFIGS: ChartConfig[] = [
  {
    metric: 'winRate',
    title: 'Win Rate',
    baseline: 50,
    formatValue: (v) => `${v.toFixed(1)}%`,
    formatTick: (v) => `${Math.round(v)}%`,
  },
  {
    metric: 'pickRate',
    title: 'Pick Rate',
    formatValue: (v) => `${v.toFixed(1)}%`,
    formatTick: (v) => `${Math.round(v)}%`,
  },
  {
    metric: 'banRate',
    title: 'Ban Rate',
    formatValue: (v) => `${v.toFixed(1)}%`,
    formatTick: (v) => `${Math.round(v)}%`,
  },
  {
    metric: 'kda',
    title: 'KDA',
    formatValue: (v) => v.toFixed(2),
    formatTick: (v) => v.toFixed(1),
  },
  {
    metric: 'csPerMin',
    title: 'CS / min',
    formatValue: (v) => v.toFixed(1),
    formatTick: (v) => v.toFixed(1),
  },
  {
    metric: 'goldDiff15',
    title: 'Gold Diff @ 15',
    note: 'timeline endpoint',
    baseline: 0,
    formatValue: (v) => `${v >= 0 ? '+' : ''}${Math.round(v)}g`,
    formatTick: (v) => `${v >= 0 ? '+' : ''}${Math.round(v)}`,
  },
]

const SERIES_COLORS: Record<PatchRankWrSeries['tier'], string> = {
  Bronze: '#9c7858',
  Gold: '#c99a2e',
  Emerald: '#2f9e6f',
  Diamond: '#3b82f6',
  'Master+': '#b5567c',
}

function shortAxisLabel(label: string, axisMode: AxisMode): string {
  if (axisMode === 'patch') return label
  switch (label) {
    case 'Grandmaster':
      return 'GM'
    case 'Challenger':
      return 'Chal'
    case 'Platinum':
      return 'Plat'
    case 'Diamond':
      return 'Dia'
    case 'Emerald':
      return 'Em'
    case 'Master':
      return 'Mst'
    default:
      return label.slice(0, 4)
  }
}

function MetricChart({
  config,
  points,
  champName,
  axisMode,
}: {
  config: ChartConfig
  points: StatPoint[]
  champName: string
  axisMode: AxisMode
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const values = points.map((p) => p[config.metric])
  const minRaw = Math.min(...values)
  const maxRaw = Math.max(...values)

  let yMin = minRaw
  let yMax = maxRaw

  if (config.metric === 'winRate') {
    yMin = Math.min(43, Math.floor(minRaw - 1))
    yMax = Math.max(55, Math.ceil(maxRaw + 1))
  } else if (config.metric === 'pickRate' || config.metric === 'banRate') {
    yMin = 0
    yMax = Math.max(4, Math.ceil(maxRaw + 2))
  } else if (config.metric === 'kda') {
    yMin = Math.max(0, Math.floor(minRaw * 2 - 1) / 2)
    yMax = Math.ceil(maxRaw * 2 + 1) / 2
  } else if (config.metric === 'csPerMin') {
    yMin = Math.max(0, Math.floor(minRaw - 0.5))
    yMax = Math.ceil(maxRaw + 0.5)
  } else if (config.metric === 'goldDiff15') {
    yMin = Math.min(-100, Math.floor((minRaw - 80) / 100) * 100)
    yMax = Math.max(100, Math.ceil((maxRaw + 80) / 100) * 100)
  }

  const chartWidth = 480
  const chartHeight = 185
  const padLeft = 46
  const padRight = 18
  const padTop = 14
  const padBottom = 30
  const plotW = chartWidth - padLeft - padRight
  const plotH = chartHeight - padTop - padBottom

  const xFor = (i: number) => padLeft + (i / (points.length - 1 || 1)) * plotW
  const yFor = (v: number) => padTop + ((yMax - v) / (yMax - yMin || 1)) * plotH

  const linePath = points
    .map(
      (p, i) =>
        `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(p[config.metric]).toFixed(1)}`,
    )
    .join(' ')

  const gridCount = 4
  const yTicks = Array.from(
    { length: gridCount + 1 },
    (_, i) => yMin + ((yMax - yMin) * i) / gridCount,
  )

  const hovered = hoveredIdx !== null ? points[hoveredIdx] : null

  return (
    <div className="panel chart-card">
      <div className="chart-card-head">
        <div>
          <strong className="chart-card-title">{config.title}</strong>
          {config.note && <span className="chart-note"> · {config.note}</span>}
        </div>
        <span className="chart-readout tabular">
          {hovered
            ? `${axisMode === 'patch' ? 'Patch ' : ''}${hovered.label}: ${config.formatValue(hovered[config.metric])} (n=${hovered.games.toLocaleString()})`
            : `${config.formatValue(points[0][config.metric])} → ${config.formatValue(points[points.length - 1][config.metric])}`}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        className="rank-chart"
        role="img"
        aria-label={`${champName} ${config.title} by ${axisMode}`}
      >
        {yTicks.map((val) => {
          const y = yFor(val)
          return (
            <g key={val}>
              <line
                x1={padLeft}
                y1={y}
                x2={chartWidth - padRight}
                y2={y}
                className="chart-grid"
              />
              <text
                x={padLeft - 6}
                y={y + 3.5}
                textAnchor="end"
                className="chart-axis-text"
              >
                {config.formatTick(val)}
              </text>
            </g>
          )
        })}

        {config.baseline !== undefined &&
          yMin <= config.baseline &&
          yMax >= config.baseline && (
            <line
              x1={padLeft}
              y1={yFor(config.baseline)}
              x2={chartWidth - padRight}
              y2={yFor(config.baseline)}
              className="chart-baseline"
            />
          )}

        <path d={linePath} className="chart-line" fill="none" />

        {points.map((pt, i) => {
          const cx = xFor(i)
          const cy = yFor(pt[config.metric])
          const isHovered = hoveredIdx === i
          return (
            <g
              key={pt.label}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="chart-point-group"
            >
              <circle
                cx={cx}
                cy={cy}
                r={isHovered ? 4.5 : 2.8}
                className={isHovered ? 'chart-dot is-active' : 'chart-dot'}
              />
              <circle cx={cx} cy={cy} r={12} fill="transparent" />
              <text
                x={cx}
                y={chartHeight - 10}
                textAnchor="middle"
                className="chart-axis-text"
              >
                {shortAxisLabel(pt.label, axisMode)}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function PatchByRankChart({
  champName,
  series,
}: {
  champName: string
  series: PatchRankWrSeries[]
}) {
  const [hoveredPatchIdx, setHoveredPatchIdx] = useState<number | null>(null)
  const [activeTier, setActiveTier] = useState<PatchRankWrSeries['tier'] | null>(null)

  const allValues = series.flatMap((s) => s.winRates)
  const yMin = Math.min(44, Math.floor(Math.min(...allValues) - 1))
  const yMax = Math.max(55, Math.ceil(Math.max(...allValues) + 1))

  const chartWidth = 960
  const chartHeight = 230
  const padLeft = 48
  const padRight = 24
  const padTop = 16
  const padBottom = 32
  const plotW = chartWidth - padLeft - padRight
  const plotH = chartHeight - padTop - padBottom

  const xFor = (i: number) => padLeft + (i / (PATCHES.length - 1)) * plotW
  const yFor = (v: number) => padTop + ((yMax - v) / (yMax - yMin || 1)) * plotH

  const gridCount = 4
  const yTicks = Array.from(
    { length: gridCount + 1 },
    (_, i) => yMin + ((yMax - yMin) * i) / gridCount,
  )

  return (
    <div className="panel chart-card">
      <div className="chart-card-head">
        <div>
          <strong className="chart-card-title">
            Win Rate by Patch — All Ranks ({champName})
          </strong>
          <span className="chart-note"> · fixed view (unaffected by toggle)</span>
        </div>
        <span className="chart-readout tabular">
          {hoveredPatchIdx !== null
            ? `Patch ${PATCHES[hoveredPatchIdx]}: ` +
              series
                .map((s) => `${s.tier} ${s.winRates[hoveredPatchIdx].toFixed(1)}%`)
                .join(' · ')
            : 'Hover a patch column or rank legend'}
        </span>
      </div>

      <div className="multi-legend">
        {series.map((s) => {
          const dimmed = activeTier !== null && activeTier !== s.tier
          return (
            <button
              key={s.tier}
              type="button"
              className={`legend-item ${dimmed ? 'is-dimmed' : ''}`}
              onMouseEnter={() => setActiveTier(s.tier)}
              onMouseLeave={() => setActiveTier(null)}
              onClick={() =>
                setActiveTier((prev) => (prev === s.tier ? null : s.tier))
              }
            >
              <span
                className="legend-swatch"
                style={{ background: SERIES_COLORS[s.tier] }}
              />
              <span>{s.tier}</span>
            </button>
          )
        })}
      </div>

      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        className="rank-chart"
        role="img"
        aria-label={`${champName} win rate by patch across ranks`}
      >
        {yTicks.map((val) => {
          const y = yFor(val)
          return (
            <g key={val}>
              <line
                x1={padLeft}
                y1={y}
                x2={chartWidth - padRight}
                y2={y}
                className="chart-grid"
              />
              <text
                x={padLeft - 6}
                y={y + 3.5}
                textAnchor="end"
                className="chart-axis-text"
              >
                {Math.round(val)}%
              </text>
            </g>
          )
        })}

        {yMin <= 50 && yMax >= 50 && (
          <line
            x1={padLeft}
            y1={yFor(50)}
            x2={chartWidth - padRight}
            y2={yFor(50)}
            className="chart-baseline"
          />
        )}

        {hoveredPatchIdx !== null && (
          <line
            x1={xFor(hoveredPatchIdx)}
            y1={padTop}
            x2={xFor(hoveredPatchIdx)}
            y2={chartHeight - padBottom}
            className="chart-hover-guide"
          />
        )}

        {series.map((s) => {
          const dimmed = activeTier !== null && activeTier !== s.tier
          const d = s.winRates
            .map(
              (wr, i) =>
                `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(wr).toFixed(1)}`,
            )
            .join(' ')
          return (
            <g key={s.tier} style={{ opacity: dimmed ? 0.2 : 1 }}>
              <path
                d={d}
                fill="none"
                stroke={SERIES_COLORS[s.tier]}
                strokeWidth={activeTier === s.tier ? 2.8 : 2}
              />
              {s.winRates.map((wr, i) => (
                <circle
                  key={`${s.tier}-${PATCHES[i]}`}
                  cx={xFor(i)}
                  cy={yFor(wr)}
                  r={hoveredPatchIdx === i ? 4 : 2.5}
                  fill="var(--surface)"
                  stroke={SERIES_COLORS[s.tier]}
                  strokeWidth={1.8}
                />
              ))}
            </g>
          )
        })}

        {PATCHES.map((patch, i) => {
          const cx = xFor(i)
          return (
            <g
              key={patch}
              onMouseEnter={() => setHoveredPatchIdx(i)}
              onMouseLeave={() => setHoveredPatchIdx(null)}
              className="chart-point-group"
            >
              <rect
                x={cx - plotW / (PATCHES.length * 2)}
                y={padTop}
                width={plotW / PATCHES.length}
                height={plotH + padBottom}
                fill="transparent"
              />
              <text
                x={cx}
                y={chartHeight - 10}
                textAnchor="middle"
                className="chart-axis-text"
              >
                {patch}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function ChampionStatsPage() {
  const [selectedId, setSelectedId] = useState(PLACEHOLDER_CHAMPIONS[0].id)
  const [roleFilter, setRoleFilter] = useState<Role>('All')
  const [axisMode, setAxisMode] = useState<AxisMode>('rank')

  const filteredChampions =
    roleFilter === 'All'
      ? PLACEHOLDER_CHAMPIONS
      : PLACEHOLDER_CHAMPIONS.filter((c) => c.role === roleFilter)

  const champion =
    filteredChampions.find((c) => c.id === selectedId) ??
    filteredChampions[0] ??
    PLACEHOLDER_CHAMPIONS[0]

  const points =
    axisMode === 'rank' ? champion.statsByRank : champion.statsByPatch
  const totalGames = points.reduce((s, p) => s + p.games, 0)
  const weightedWr =
    points.reduce((s, p) => s + p.winRate * p.games, 0) / (totalGames || 1)

  return (
    <section className="page-section">
      <div className="panel champ-toolbar">
        <div className="champ-heading">
          <div className="champ-square" aria-hidden="true">
            {champion.tag}
          </div>
          <div>
            <h1 className="page-title">{champion.name}</h1>
            <p className="muted-text small">
              {champion.role} · Ranked Solo · {totalGames.toLocaleString()} sampled
              games · Avg WR {weightedWr.toFixed(1)}% ·{' '}
              <span className="tag-placeholder">mock data</span>
            </p>
          </div>
        </div>

        <div className="filters-row">
          <label className="filter-group">
            <span className="filter-label">View by</span>
            <select
              value={axisMode}
              onChange={(e) => setAxisMode(e.target.value as AxisMode)}
            >
              <option value="rank">Rank (Iron → Chal.)</option>
              <option value="patch">Patch History</option>
            </select>
          </label>

          <label className="filter-group">
            <span className="filter-label">Role</span>
            <select
              value={roleFilter}
              onChange={(e) => {
                const nextRole = e.target.value as Role
                setRoleFilter(nextRole)
                const match =
                  nextRole === 'All'
                    ? PLACEHOLDER_CHAMPIONS[0]
                    : PLACEHOLDER_CHAMPIONS.find((c) => c.role === nextRole)
                if (match) setSelectedId(match.id)
              }}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>

          <label className="filter-group">
            <span className="filter-label">Champion</span>
            <select
              value={champion.id}
              onChange={(e) => setSelectedId(e.target.value)}
            >
              {filteredChampions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.role})
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="charts-grid">
        {CHART_CONFIGS.map((cfg) => (
          <MetricChart
            key={`${cfg.metric}-${axisMode}`}
            config={cfg}
            points={points}
            champName={champion.name}
            axisMode={axisMode}
          />
        ))}
      </div>

      <div className="panel">
        <div className="panel-subheader">
          <h2 className="section-title">
            {axisMode === 'rank' ? 'Rank Breakdown' : 'Patch Breakdown'}
          </h2>
          <span className="muted-text small">
            Pre-aggregated from <code>champ_rank_stats</code>
          </span>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>{axisMode === 'rank' ? 'Rank' : 'Patch'}</th>
                <th className="num">Games</th>
                <th className="num">Win Rate</th>
                <th className="num">vs. Avg</th>
                <th className="num">Pick Rate</th>
                <th className="num">Ban Rate</th>
                <th className="num">KDA</th>
                <th className="num">CS/min</th>
                <th className="num">GD@15</th>
              </tr>
            </thead>
            <tbody>
              {points.map((pt) => {
                const delta = pt.winRate - weightedWr
                return (
                  <tr key={pt.label}>
                    <td>{axisMode === 'patch' ? `Patch ${pt.label}` : pt.label}</td>
                    <td className="num tabular">{pt.games.toLocaleString()}</td>
                    <td
                      className={`num tabular ${pt.winRate >= 50 ? 'wr-good' : 'wr-bad'}`}
                    >
                      {pt.winRate.toFixed(1)}%
                    </td>
                    <td
                      className={`num tabular ${delta >= 0 ? 'wr-good' : 'wr-bad'}`}
                    >
                      {delta >= 0 ? '+' : ''}
                      {delta.toFixed(1)}%
                    </td>
                    <td className="num tabular">{pt.pickRate.toFixed(1)}%</td>
                    <td className="num tabular">{pt.banRate.toFixed(1)}%</td>
                    <td className="num tabular">{pt.kda.toFixed(2)}</td>
                    <td className="num tabular">{pt.csPerMin.toFixed(1)}</td>
                    <td
                      className={`num tabular ${pt.goldDiff15 >= 0 ? 'wr-good' : 'wr-bad'}`}
                    >
                      {pt.goldDiff15 >= 0 ? '+' : ''}
                      {pt.goldDiff15}g
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fixed multi-rank patch history chart unaffected by View by toggle */}
      <PatchByRankChart champName={champion.name} series={champion.patchRankWr} />
    </section>
  )
}
