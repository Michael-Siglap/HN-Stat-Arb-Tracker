import type {
  Pair,
  Correlation,
  Position,
  Alert,
  PairWithStats,
  PositionWithPair,
  DashboardStats,
  MarketRegime,
} from "@/types/database"

// Mock pairs data
export const mockPairs: Pair[] = [
  {
    id: "1",
    symbol_a: "BTC",
    symbol_b: "ETH",
    hedge_ratio: 15.2,
    half_life: 24.5,
    last_z_score: -1.8,
    is_active: true,
    created_at: "2024-01-15T10:00:00Z",
    updated_at: "2024-01-23T14:30:00Z",
  },
  {
    id: "2",
    symbol_a: "SOL",
    symbol_b: "AVAX",
    hedge_ratio: 2.8,
    half_life: 18.3,
    last_z_score: 2.1,
    is_active: true,
    created_at: "2024-01-16T11:00:00Z",
    updated_at: "2024-01-23T14:30:00Z",
  },
  {
    id: "3",
    symbol_a: "MATIC",
    symbol_b: "LINK",
    hedge_ratio: 0.65,
    half_life: 32.1,
    last_z_score: 0.3,
    is_active: true,
    created_at: "2024-01-17T09:00:00Z",
    updated_at: "2024-01-23T14:30:00Z",
  },
  {
    id: "4",
    symbol_a: "ADA",
    symbol_b: "DOT",
    hedge_ratio: 1.2,
    half_life: 28.7,
    last_z_score: -0.5,
    is_active: false,
    created_at: "2024-01-10T08:00:00Z",
    updated_at: "2024-01-20T16:00:00Z",
  },
]

// Mock correlations data
export const mockCorrelations: Correlation[] = [
  {
    id: "1",
    pair_id: "1",
    timestamp: "2024-01-23T14:30:00Z",
    correlation: 0.92,
    cointegration_pvalue: 0.012,
    spread: -125.5,
    z_score: -1.8,
    regime: "mean_reverting",
  },
  {
    id: "2",
    pair_id: "2",
    timestamp: "2024-01-23T14:30:00Z",
    correlation: 0.88,
    cointegration_pvalue: 0.025,
    spread: 45.2,
    z_score: 2.1,
    regime: "mean_reverting",
  },
  {
    id: "3",
    pair_id: "3",
    timestamp: "2024-01-23T14:30:00Z",
    correlation: 0.85,
    cointegration_pvalue: 0.018,
    spread: 8.3,
    z_score: 0.3,
    regime: "stable",
  },
]

// Mock positions data
export const mockPositions: Position[] = [
  {
    id: "1",
    pair_id: "1",
    entry_time: "2024-01-22T10:15:00Z",
    exit_time: null,
    entry_z_score: -2.2,
    exit_z_score: null,
    quantity_a: 0.5,
    quantity_b: 7.6,
    entry_price_a: 42500,
    entry_price_b: 2800,
    exit_price_a: null,
    exit_price_b: null,
    pnl: 1250.5,
    status: "open",
  },
  {
    id: "2",
    pair_id: "2",
    entry_time: "2024-01-21T14:30:00Z",
    exit_time: "2024-01-23T09:45:00Z",
    entry_z_score: 2.5,
    exit_z_score: 0.2,
    quantity_a: 10,
    quantity_b: 28,
    entry_price_a: 95.5,
    entry_price_b: 34.2,
    exit_price_a: 98.2,
    exit_price_b: 35.1,
    pnl: 342.8,
    status: "closed",
  },
  {
    id: "3",
    pair_id: "1",
    entry_time: "2024-01-20T08:00:00Z",
    exit_time: "2024-01-21T16:20:00Z",
    entry_z_score: 2.8,
    exit_z_score: -0.1,
    quantity_a: 0.3,
    quantity_b: 4.56,
    entry_price_a: 41800,
    entry_price_b: 2750,
    exit_price_a: 42200,
    exit_price_b: 2780,
    pnl: 856.2,
    status: "closed",
  },
]

// Mock alerts data
export const mockAlerts: Alert[] = [
  {
    id: "1",
    pair_id: "2",
    alert_type: "z_score",
    severity: "critical",
    message: "Z-score exceeded threshold",
    value: 2.1,
    threshold: 2.0,
    created_at: "2024-01-23T14:25:00Z",
    acknowledged: false,
  },
  {
    id: "2",
    pair_id: "1",
    alert_type: "correlation",
    severity: "warning",
    message: "Correlation dropped below threshold",
    value: 0.92,
    threshold: 0.95,
    created_at: "2024-01-23T13:15:00Z",
    acknowledged: false,
  },
  {
    id: "3",
    pair_id: "3",
    alert_type: "regime",
    severity: "info",
    message: "Market regime changed to stable",
    value: 0,
    threshold: 0,
    created_at: "2024-01-23T12:00:00Z",
    acknowledged: true,
  },
]

// Mock pairs with stats
export const mockPairsWithStats: PairWithStats[] = mockPairs.map((pair) => {
  const positions = mockPositions.filter((p) => p.pair_id === pair.id)
  const closedPositions = positions.filter((p) => p.status === "closed")
  const openPositions = positions.filter((p) => p.status === "open")
  const totalPnl = positions.reduce((sum, p) => sum + (p.pnl || 0), 0)
  const winningPositions = closedPositions.filter((p) => (p.pnl || 0) > 0)
  const correlation = mockCorrelations.find((c) => c.pair_id === pair.id)

  return {
    ...pair,
    total_positions: positions.length,
    open_positions: openPositions.length,
    total_pnl: totalPnl,
    win_rate: closedPositions.length > 0 ? (winningPositions.length / closedPositions.length) * 100 : 0,
    avg_holding_time: 18.5,
    current_correlation: correlation?.correlation || 0,
    current_regime: correlation?.regime || "stable",
  }
})

// Mock positions with pair data
export const mockPositionsWithPair: PositionWithPair[] = mockPositions.map((position) => ({
  ...position,
  pair: mockPairs.find((p) => p.id === position.pair_id)!,
}))

// Mock dashboard stats
export const mockDashboardStats: DashboardStats = {
  totalPairs: mockPairs.length,
  activePairs: mockPairs.filter((p) => p.is_active).length,
  openPositions: mockPositions.filter((p) => p.status === "open").length,
  totalPnL: mockPositions.reduce((sum, p) => sum + (p.pnl || 0), 0),
  winRate: 68.5,
  avgZScore: -0.67,
  criticalAlerts: mockAlerts.filter((a) => a.severity === "critical" && !a.acknowledged).length,
  currentRegime: "mean_reverting",
}

// Helper function to generate time series data for charts
export function generateTimeSeriesData(days = 30) {
  const data = []
  const now = new Date()

  for (let i = days; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)

    data.push({
      timestamp: date.toISOString(),
      z_score: (Math.random() - 0.5) * 4,
      correlation: 0.85 + (Math.random() - 0.5) * 0.15,
      spread: (Math.random() - 0.5) * 200,
      pnl: Math.random() * 2000 - 500,
    })
  }

  return data
}

// Helper to get regime color
export function getRegimeColor(regime: MarketRegime): string {
  const colors = {
    trending: "text-blue-400",
    mean_reverting: "text-green-400",
    volatile: "text-red-400",
    stable: "text-yellow-400",
  }
  return colors[regime]
}

// Helper to get regime background color
export function getRegimeBgColor(regime: MarketRegime): string {
  const colors = {
    trending: "bg-blue-500/10 border-blue-500/20",
    mean_reverting: "bg-green-500/10 border-green-500/20",
    volatile: "bg-red-500/10 border-red-500/20",
    stable: "bg-yellow-500/10 border-yellow-500/20",
  }
  return colors[regime]
}
