export type RankTier =
  | 'Iron'
  | 'Bronze'
  | 'Silver'
  | 'Gold'
  | 'Platinum'
  | 'Emerald'
  | 'Diamond'
  | 'Master'
  | 'Grandmaster'
  | 'Challenger'

export const RANK_TIERS: RankTier[] = [
  'Iron',
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
  'Emerald',
  'Diamond',
  'Master',
  'Grandmaster',
  'Challenger',
]

export const PATCHES = ['26.18', '26.19', '26.20', '26.21', '26.22', '26.23', '26.24'] as const
export type PatchVersion = (typeof PATCHES)[number]

export const REGIONS = ['NA1', 'EUW1', 'EUN1', 'KR', 'BR1', 'JP1', 'OC1'] as const
export type Region = (typeof REGIONS)[number]

export type Role = 'All' | 'Top' | 'Jungle' | 'Mid' | 'Bot' | 'Support'

export type ChampionMetric =
  | 'winRate'
  | 'pickRate'
  | 'banRate'
  | 'kda'
  | 'csPerMin'
  | 'goldDiff15'

export interface StatPoint {
  label: string
  games: number
  winRate: number // %
  pickRate: number // %
  banRate: number // %
  kda: number
  csPerMin: number
  goldDiff15: number // gold
}

export interface PatchRankWrSeries {
  tier: 'Bronze' | 'Gold' | 'Emerald' | 'Diamond' | 'Master+'
  winRates: number[] // aligned with PATCHES
}

export interface ChampionPlaceholder {
  id: string
  name: string
  role: Exclude<Role, 'All'>
  tag: string
  statsByRank: StatPoint[]
  statsByPatch: StatPoint[]
  patchRankWr: PatchRankWrSeries[]
}

export interface PlayerChampionRow {
  champion: string
  tag: string
  games: number
  wins: number
  losses: number
  kda: string
  kdaRatio: number
  csPerMin: number
}

export interface MatchParticipant {
  riotId: string
  champion: string
  champTag: string
  rank: string
  winRate: number
  games: number
  streak: { type: 'W' | 'L'; count: number }
  kda: string
  csPerMin: number
  damage: number
  team: 'ally' | 'enemy'
  isTarget?: boolean
}

export interface RecentMatchPlaceholder {
  id: string
  queue: string
  result: 'win' | 'loss'
  duration: string
  playedAgo: string
  champion: string
  champTag: string
  role: Exclude<Role, 'All'>
  kills: number
  deaths: number
  assists: number
  kdaRatio: number
  cs: number
  csPerMin: number
  kpPercent: number
  allyAvgWr: number
  enemyAvgWr: number
  participants: MatchParticipant[]
}

export interface LiveGamePlayer {
  riotId: string
  champion: string
  champTag: string
  role: Exclude<Role, 'All'>
  rank: string
  winRate: number
  games: number
  streak: { type: 'W' | 'L'; count: number }
  isTarget?: boolean
}

export interface LiveGamePlaceholder {
  queue: string
  map: string
  elapsed: string
  blueTeam: LiveGamePlayer[]
  redTeam: LiveGamePlayer[]
}

export interface PlayerPlaceholder {
  riotId: string
  region: Region
  level: number
  rank: string
  lp: number
  wins: number
  losses: number
  streak: { type: 'W' | 'L'; count: number }
  lastUpdated: string
  champions: PlayerChampionRow[]
  recentMatches: RecentMatchPlaceholder[]
  liveGame: LiveGamePlaceholder
}

function buildCurve(
  labels: readonly string[],
  winRates: number[],
  pickRates: number[],
  banRates: number[],
  kdas: number[],
  csPerMins: number[],
  goldDiffs15: number[],
  baseGames: number[],
): StatPoint[] {
  return labels.map((label, idx) => ({
    label,
    games: baseGames[idx],
    winRate: winRates[idx],
    pickRate: pickRates[idx],
    banRate: banRates[idx],
    kda: kdas[idx],
    csPerMin: csPerMins[idx],
    goldDiff15: goldDiffs15[idx],
  }))
}

function buildPatchRankSeries(baseWr: number[], offsets: Record<PatchRankWrSeries['tier'], number[]>): PatchRankWrSeries[] {
  return (Object.keys(offsets) as PatchRankWrSeries['tier'][]).map((tier) => ({
    tier,
    winRates: baseWr.map((wr, i) => Math.round((wr + offsets[tier][i]) * 10) / 10),
  }))
}

const SAMPLE_GAMES = [4200, 14800, 21500, 23400, 18900, 13200, 6800, 2100, 540, 190]
const PATCH_GAMES = [101200, 104500, 99800, 108400, 106100, 103700, 94200]

export const PLACEHOLDER_CHAMPIONS: ChampionPlaceholder[] = [
  {
    id: 'Ahri',
    name: 'Ahri',
    role: 'Mid',
    tag: 'AH',
    statsByRank: buildCurve(
      RANK_TIERS,
      [48.2, 49.4, 50.1, 50.8, 51.2, 51.6, 51.9, 52.3, 52.1, 52.8],
      [7.1, 8.2, 9.0, 9.5, 9.9, 10.4, 10.8, 11.2, 10.5, 9.7],
      [4.2, 5.1, 6.0, 6.8, 7.5, 8.1, 8.8, 9.4, 10.1, 9.6],
      [2.1, 2.3, 2.5, 2.7, 2.8, 3.0, 3.1, 3.2, 3.2, 3.3],
      [5.4, 5.9, 6.3, 6.7, 7.1, 7.4, 7.8, 8.1, 8.3, 8.5],
      [-120, -40, 20, 75, 130, 185, 240, 310, 340, 390],
      SAMPLE_GAMES,
    ),
    statsByPatch: buildCurve(
      PATCHES,
      [50.4, 50.9, 51.8, 51.5, 51.1, 51.4, 51.6],
      [8.9, 9.4, 11.2, 10.8, 9.9, 10.1, 10.4],
      [5.8, 6.2, 9.6, 8.9, 7.4, 7.8, 8.1],
      [2.68, 2.74, 2.91, 2.87, 2.79, 2.84, 2.88],
      [6.9, 7.0, 7.2, 7.2, 7.1, 7.2, 7.3],
      [95, 115, 185, 160, 125, 145, 170],
      PATCH_GAMES,
    ),
    patchRankWr: buildPatchRankSeries([50.4, 50.9, 51.8, 51.5, 51.1, 51.4, 51.6], {
      Bronze: [-1.4, -1.3, -1.2, -1.5, -1.4, -1.3, -1.2],
      Gold: [-0.2, -0.1, 0.0, -0.2, -0.1, -0.1, 0.0],
      Emerald: [0.6, 0.7, 0.8, 0.6, 0.5, 0.6, 0.7],
      Diamond: [1.1, 1.0, 1.3, 1.1, 1.0, 1.1, 1.2],
      'Master+': [1.6, 1.5, 1.9, 1.4, 1.3, 1.5, 1.7],
    }),
  },
  {
    id: 'Garen',
    name: 'Garen',
    role: 'Top',
    tag: 'GA',
    statsByRank: buildCurve(
      RANK_TIERS,
      [53.4, 52.9, 52.1, 51.3, 50.5, 49.6, 48.8, 47.9, 47.2, 46.5],
      [11.2, 10.8, 9.7, 8.4, 7.1, 5.8, 4.4, 3.2, 2.6, 2.1],
      [14.8, 13.5, 11.2, 8.9, 6.7, 4.8, 3.1, 2.0, 1.4, 1.1],
      [2.3, 2.3, 2.2, 2.1, 2.0, 1.9, 1.8, 1.7, 1.6, 1.5],
      [5.7, 6.1, 6.4, 6.7, 6.9, 7.0, 7.1, 7.2, 7.2, 7.1],
      [340, 290, 210, 120, 40, -60, -155, -240, -310, -380],
      SAMPLE_GAMES.map((g) => Math.round(g * 0.85)),
    ),
    statsByPatch: buildCurve(
      PATCHES,
      [52.4, 52.1, 51.6, 50.4, 50.2, 50.6, 50.9],
      [9.4, 9.1, 8.8, 7.3, 7.0, 7.4, 7.8],
      [12.4, 11.9, 10.6, 7.8, 6.9, 7.1, 7.5],
      [2.24, 2.21, 2.16, 2.04, 2.02, 2.06, 2.09],
      [6.5, 6.5, 6.6, 6.5, 6.5, 6.6, 6.7],
      [180, 165, 140, 55, 40, 65, 90],
      PATCH_GAMES.map((g) => Math.round(g * 0.85)),
    ),
    patchRankWr: buildPatchRankSeries([52.4, 52.1, 51.6, 50.4, 50.2, 50.6, 50.9], {
      Bronze: [1.9, 1.8, 1.7, 1.5, 1.6, 1.7, 1.8],
      Gold: [0.5, 0.4, 0.4, 0.3, 0.3, 0.4, 0.4],
      Emerald: [-1.1, -1.0, -1.2, -1.1, -1.0, -1.1, -1.2],
      Diamond: [-2.1, -2.0, -2.2, -2.0, -1.9, -2.1, -2.0],
      'Master+': [-3.2, -3.1, -3.4, -3.0, -2.9, -3.2, -3.3],
    }),
  },
  {
    id: 'Nidalee',
    name: 'Nidalee',
    role: 'Jungle',
    tag: 'NI',
    statsByRank: buildCurve(
      RANK_TIERS,
      [43.8, 44.6, 45.9, 47.1, 48.4, 49.5, 50.8, 51.9, 52.6, 53.9],
      [1.4, 1.7, 2.2, 2.9, 3.6, 4.5, 5.8, 7.4, 8.9, 10.2],
      [0.9, 1.2, 1.7, 2.4, 3.5, 4.9, 7.2, 10.6, 13.8, 16.4],
      [1.7, 1.9, 2.1, 2.3, 2.5, 2.7, 2.9, 3.1, 3.2, 3.4],
      [4.5, 4.9, 5.2, 5.6, 6.0, 6.3, 6.7, 7.1, 7.4, 7.7],
      [-280, -190, -110, -30, 80, 195, 320, 450, 560, 670],
      SAMPLE_GAMES.map((g) => Math.round(g * 0.45)),
    ),
    statsByPatch: buildCurve(
      PATCHES,
      [47.2, 47.5, 48.1, 48.6, 49.4, 48.9, 49.1],
      [2.8, 3.0, 3.3, 3.7, 4.6, 4.1, 4.3],
      [2.5, 2.8, 3.4, 4.1, 5.9, 5.1, 5.3],
      [2.31, 2.36, 2.42, 2.49, 2.61, 2.55, 2.58],
      [5.7, 5.8, 5.9, 6.0, 6.2, 6.1, 6.2],
      [10, 35, 70, 115, 190, 150, 165],
      PATCH_GAMES.map((g) => Math.round(g * 0.45)),
    ),
    patchRankWr: buildPatchRankSeries([47.2, 47.5, 48.1, 48.6, 49.4, 48.9, 49.1], {
      Bronze: [-3.4, -3.5, -3.6, -3.4, -3.2, -3.5, -3.4],
      Gold: [-0.9, -0.8, -0.9, -0.7, -0.6, -0.8, -0.7],
      Emerald: [1.4, 1.5, 1.6, 1.5, 1.7, 1.5, 1.6],
      Diamond: [2.7, 2.8, 2.9, 3.0, 3.2, 2.9, 3.0],
      'Master+': [3.9, 4.1, 4.2, 4.4, 4.8, 4.3, 4.5],
    }),
  },
  {
    id: 'Jinx',
    name: 'Jinx',
    role: 'Bot',
    tag: 'JX',
    statsByRank: buildCurve(
      RANK_TIERS,
      [50.6, 51.1, 51.4, 51.2, 50.9, 50.4, 49.9, 49.6, 49.2, 49.0],
      [12.1, 13.4, 14.0, 13.8, 13.2, 12.1, 10.9, 9.6, 8.7, 7.8],
      [6.4, 7.2, 8.1, 8.0, 7.4, 6.5, 5.4, 4.6, 4.1, 3.8],
      [2.0, 2.1, 2.3, 2.4, 2.5, 2.5, 2.6, 2.5, 2.4, 2.4],
      [5.8, 6.3, 6.7, 7.1, 7.5, 7.8, 8.2, 8.5, 8.8, 9.0],
      [-90, -45, -10, 10, -15, -45, -75, -110, -135, -160],
      SAMPLE_GAMES.map((g) => Math.round(g * 1.25)),
    ),
    statsByPatch: buildCurve(
      PATCHES,
      [51.7, 51.4, 51.0, 50.8, 50.6, 50.9, 51.1],
      [14.2, 13.9, 13.4, 12.9, 12.5, 13.0, 13.3],
      [8.8, 8.3, 7.6, 7.1, 6.7, 7.0, 7.3],
      [2.38, 2.35, 2.31, 2.29, 2.28, 2.32, 2.34],
      [7.1, 7.2, 7.2, 7.3, 7.3, 7.4, 7.4],
      [-10, -18, -30, -42, -50, -35, -25],
      PATCH_GAMES.map((g) => Math.round(g * 1.25)),
    ),
    patchRankWr: buildPatchRankSeries([51.7, 51.4, 51.0, 50.8, 50.6, 50.9, 51.1], {
      Bronze: [0.3, 0.2, 0.3, 0.2, 0.2, 0.3, 0.2],
      Gold: [0.5, 0.5, 0.4, 0.4, 0.5, 0.5, 0.4],
      Emerald: [-0.4, -0.3, -0.4, -0.5, -0.4, -0.3, -0.4],
      Diamond: [-1.0, -0.9, -1.1, -1.0, -1.1, -0.9, -1.0],
      'Master+': [-1.6, -1.5, -1.7, -1.6, -1.8, -1.5, -1.6],
    }),
  },
  {
    id: 'Thresh',
    name: 'Thresh',
    role: 'Support',
    tag: 'TH',
    statsByRank: buildCurve(
      RANK_TIERS,
      [47.5, 48.3, 49.0, 49.7, 50.2, 50.6, 51.1, 51.5, 51.8, 52.0],
      [6.4, 7.1, 7.8, 8.5, 9.2, 9.8, 10.5, 11.1, 11.4, 10.9],
      [4.5, 5.1, 5.8, 6.6, 7.4, 8.3, 9.5, 10.2, 11.0, 11.5],
      [2.2, 2.4, 2.6, 2.8, 3.0, 3.2, 3.3, 3.4, 3.5, 3.6],
      [1.1, 1.1, 1.2, 1.2, 1.2, 1.3, 1.3, 1.4, 1.4, 1.4],
      [-140, -90, -45, 5, 45, 95, 145, 185, 220, 255],
      SAMPLE_GAMES.map((g) => Math.round(g * 0.92)),
    ),
    statsByPatch: buildCurve(
      PATCHES,
      [49.6, 49.8, 50.1, 50.5, 50.3, 50.4, 50.7],
      [8.6, 8.8, 9.1, 9.6, 9.4, 9.5, 9.9],
      [6.4, 6.7, 7.0, 7.8, 7.5, 7.6, 8.1],
      [2.88, 2.91, 2.96, 3.03, 3.0, 3.02, 3.08],
      [1.2, 1.2, 1.2, 1.3, 1.3, 1.3, 1.3],
      [15, 25, 40, 70, 55, 65, 85],
      PATCH_GAMES.map((g) => Math.round(g * 0.92)),
    ),
    patchRankWr: buildPatchRankSeries([49.6, 49.8, 50.1, 50.5, 50.3, 50.4, 50.7], {
      Bronze: [-1.5, -1.6, -1.5, -1.4, -1.5, -1.5, -1.4],
      Gold: [-0.2, -0.2, -0.1, -0.1, -0.2, -0.1, -0.1],
      Emerald: [0.6, 0.7, 0.7, 0.8, 0.7, 0.8, 0.8],
      Diamond: [1.2, 1.1, 1.3, 1.4, 1.2, 1.3, 1.4],
      'Master+': [1.8, 1.7, 1.9, 2.0, 1.8, 1.9, 2.0],
    }),
  },
]

function avgWr(players: { winRate: number }[]): number {
  if (players.length === 0) return 0
  return Math.round((players.reduce((sum, p) => sum + p.winRate, 0) / players.length) * 10) / 10
}

function makeMatch(
  id: string,
  result: 'win' | 'loss',
  duration: string,
  playedAgo: string,
  champion: string,
  champTag: string,
  kills: number,
  deaths: number,
  assists: number,
  cs: number,
  csPerMin: number,
  kpPercent: number,
  allyWrs: [number, number, number, number],
  enemyWrs: [number, number, number, number, number],
  allyStreaks: [number, number, number, number],
  enemyStreaks: [number, number, number, number, number],
): RecentMatchPlaceholder {
  const mkStreak = (n: number): { type: 'W' | 'L'; count: number } => ({
    type: n >= 0 ? 'W' : 'L',
    count: Math.abs(n),
  })
  const participants: MatchParticipant[] = [
    { riotId: 'TopLaneNA#NA1', champion: 'Ornn', champTag: 'OR', rank: 'Emerald II', winRate: allyWrs[0], games: 112, streak: mkStreak(allyStreaks[0]), kda: '2/3/10', csPerMin: 6.8, damage: 16400, team: 'ally' },
    { riotId: 'JglPath#NA1', champion: 'Lee Sin', champTag: 'LS', rank: 'Emerald III', winRate: allyWrs[1], games: 86, streak: mkStreak(allyStreaks[1]), kda: '6/4/8', csPerMin: 6.4, damage: 18900, team: 'ally' },
    { riotId: 'Placeholder#NA1', champion, champTag, rank: 'Emerald II', winRate: 53.4, games: 146, streak: { type: result === 'win' ? 'W' : 'L', count: 1 }, kda: `${kills}/${deaths}/${assists}`, csPerMin, damage: 24800, team: 'ally', isTarget: true },
    { riotId: 'BotCarry#NA1', champion: 'Jinx', champTag: 'JX', rank: 'Emerald IV', winRate: allyWrs[2], games: 64, streak: mkStreak(allyStreaks[2]), kda: '6/3/9', csPerMin: 8.1, damage: 23700, team: 'ally' },
    { riotId: 'LanternPls#NA1', champion: 'Thresh', champTag: 'TH', rank: 'Platinum I', winRate: allyWrs[3], games: 94, streak: mkStreak(allyStreaks[3]), kda: '1/2/14', csPerMin: 1.3, damage: 7600, team: 'ally' },
    { riotId: 'SplitPush99#NA1', champion: 'Garen', champTag: 'GA', rank: 'Emerald II', winRate: enemyWrs[0], games: 130, streak: mkStreak(enemyStreaks[0]), kda: '3/5/2', csPerMin: 6.9, damage: 15800, team: 'enemy' },
    { riotId: 'QuietFarm#NA1', champion: 'Viego', champTag: 'VI', rank: 'Emerald III', winRate: enemyWrs[1], games: 71, streak: mkStreak(enemyStreaks[1]), kda: '4/6/3', csPerMin: 6.1, damage: 14300, team: 'enemy' },
    { riotId: 'MidGap#NA1', champion: 'Syndra', champTag: 'SY', rank: 'Emerald II', winRate: enemyWrs[2], games: 89, streak: mkStreak(enemyStreaks[2]), kda: '3/5/4', csPerMin: 7.2, damage: 17100, team: 'enemy' },
    { riotId: 'CSOnly#NA1', champion: 'KaiSa', champTag: 'KS', rank: 'Emerald IV', winRate: enemyWrs[3], games: 108, streak: mkStreak(enemyStreaks[3]), kda: '4/5/3', csPerMin: 7.5, damage: 16200, team: 'enemy' },
    { riotId: 'WardBot#NA1', champion: 'Nautilus', champTag: 'NA', rank: 'Platinum I', winRate: enemyWrs[4], games: 55, streak: mkStreak(enemyStreaks[4]), kda: '0/6/8', csPerMin: 1.1, damage: 5400, team: 'enemy' },
  ]
  return {
    id,
    queue: 'Ranked Solo',
    result,
    duration,
    playedAgo,
    champion,
    champTag,
    role: 'Mid',
    kills,
    deaths,
    assists,
    kdaRatio: (kills + assists) / (deaths || 1),
    cs,
    csPerMin,
    kpPercent,
    allyAvgWr: avgWr(participants.filter((p) => p.team === 'ally' && !p.isTarget)),
    enemyAvgWr: avgWr(participants.filter((p) => p.team === 'enemy')),
    participants,
  }
}

export const PLACEHOLDER_PLAYER: PlayerPlaceholder = {
  riotId: 'Placeholder#NA1',
  region: 'NA1',
  level: 284,
  rank: 'Emerald II',
  lp: 46,
  wins: 78,
  losses: 68,
  streak: { type: 'W', count: 3 },
  lastUpdated: 'sample data',
  champions: [
    { champion: 'Ahri', tag: 'AH', games: 62, wins: 36, losses: 26, kda: '7.4 / 3.8 / 7.9', kdaRatio: 4.03, csPerMin: 7.5 },
    { champion: 'Viktor', tag: 'VK', games: 34, wins: 18, losses: 16, kda: '6.1 / 4.2 / 6.8', kdaRatio: 3.07, csPerMin: 7.9 },
    { champion: 'Syndra', tag: 'SY', games: 21, wins: 10, losses: 11, kda: '5.9 / 4.6 / 5.4', kdaRatio: 2.46, csPerMin: 7.4 },
    { champion: 'Orianna', tag: 'OR', games: 16, wins: 9, losses: 7, kda: '4.8 / 3.5 / 8.7', kdaRatio: 3.86, csPerMin: 7.8 },
  ],
  recentMatches: [
    makeMatch('NA1_5100000006', 'win', '29:14', '2h ago', 'Ahri', 'AH', 9, 2, 7, 225, 7.7, 64, [51.8, 49.2, 50.5, 52.1], [47.6, 48.9, 50.1, 46.8, 49.0], [2, -1, 1, 4], [-3, -2, -1, -4, 1]),
    makeMatch('NA1_5100000005', 'loss', '24:48', '4h ago', 'Ahri', 'AH', 5, 3, 4, 184, 7.4, 82, [46.2, 45.4, 47.9, 48.3], [56.8, 54.2, 51.9, 52.5, 53.1], [-4, -3, -5, -2], [6, 3, 2, 2, 4]),
    makeMatch('NA1_5100000004', 'win', '33:07', '1d ago', 'Viktor', 'VK', 8, 3, 6, 271, 8.2, 58, [52.6, 50.8, 51.4, 49.6], [50.4, 51.1, 48.1, 49.9, 48.7], [2, 1, -1, 2], [-1, 1, -2, -1, -3]),
    makeMatch('NA1_5100000003', 'win', '27:52', '1d ago', 'Syndra', 'SY', 7, 4, 5, 214, 7.7, 52, [49.4, 50.2, 49.8, 50.9], [48.7, 49.5, 50.2, 47.9, 49.1], [1, 1, -1, 2], [-2, -1, 1, -3, -1]),
    makeMatch('NA1_5100000002', 'loss', '31:19', '2d ago', 'Ahri', 'AH', 4, 5, 6, 229, 7.3, 49, [47.1, 48.6, 46.8, 49.0], [51.2, 52.8, 50.6, 51.9, 50.4], [-2, -1, -3, 1], [3, 2, 1, 2, 1]),
    makeMatch('NA1_5100000001', 'loss', '26:05', '3d ago', 'Orianna', 'OR', 3, 4, 7, 202, 7.7, 61, [48.0, 46.9, 47.4, 48.8], [50.9, 51.6, 52.4, 49.8, 51.3], [-1, -4, -2, -1], [2, 4, 3, -1, 2]),
  ],
  liveGame: {
    queue: 'Ranked Solo',
    map: "Summoner's Rift",
    elapsed: '04:12',
    blueTeam: [
      { riotId: 'BlueTop#NA1', champion: 'Aatrox', champTag: 'AA', role: 'Top', rank: 'Emerald II', winRate: 51.4, games: 92, streak: { type: 'W', count: 2 } },
      { riotId: 'BlueJgl#NA1', champion: 'Viego', champTag: 'VI', role: 'Jungle', rank: 'Emerald III', winRate: 48.2, games: 104, streak: { type: 'L', count: 3 } },
      { riotId: 'Placeholder#NA1', champion: 'Ahri', champTag: 'AH', role: 'Mid', rank: 'Emerald II', winRate: 53.4, games: 146, streak: { type: 'W', count: 3 }, isTarget: true },
      { riotId: 'BlueBot#NA1', champion: 'Aphelios', champTag: 'AP', role: 'Bot', rank: 'Emerald IV', winRate: 50.1, games: 67, streak: { type: 'W', count: 1 } },
      { riotId: 'BlueSup#NA1', champion: 'Thresh', champTag: 'TH', role: 'Support', rank: 'Emerald II', winRate: 52.8, games: 118, streak: { type: 'W', count: 2 } },
    ],
    redTeam: [
      { riotId: 'RedTop#NA1', champion: 'Garen', champTag: 'GA', role: 'Top', rank: 'Emerald I', winRate: 49.5, games: 140, streak: { type: 'L', count: 1 } },
      { riotId: 'RedJgl#NA1', champion: 'Nidalee', champTag: 'NI', role: 'Jungle', rank: 'Emerald II', winRate: 54.6, games: 76, streak: { type: 'W', count: 5 } },
      { riotId: 'RedMid#NA1', champion: 'Orianna', champTag: 'OR', role: 'Mid', rank: 'Emerald II', winRate: 50.8, games: 89, streak: { type: 'L', count: 2 } },
      { riotId: 'RedBot#NA1', champion: 'Jinx', champTag: 'JX', role: 'Bot', rank: 'Emerald III', winRate: 47.2, games: 95, streak: { type: 'L', count: 4 } },
      { riotId: 'RedSup#NA1', champion: 'Nautilus', champTag: 'NA', role: 'Support', rank: 'Emerald III', winRate: 49.1, games: 62, streak: { type: 'W', count: 1 } },
    ],
  },
}
