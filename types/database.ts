// Core database types matching the specification schema

export type MarketRegime = "trending" | "mean_reverting" | "volatile" | "stable"
export type PositionStatus = "open" | "closed"
export type AlertSeverity = "info" | "warning" | "critical"
export type AlertType = "z_score" | "correlation" | "position" | "regime"

export interface Pair {
  id: string
  symbol_a: string
  symbol_b: string
  hedge_ratio: number
  half_life: number
  last_z_score: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Correlation {
  id: string
  pair_id: string
  timestamp: string
  correlation: number
  cointegration_pvalue: number
  spread: number
  z_score: number
  regime: MarketRegime
}

export interface Position {
  id: string
  pair_id: string
  entry_time: string
  exit_time: string | null
  entry_z_score: number
  exit_z_score: number | null
  quantity_a: number
  quantity_b: number
  entry_price_a: number
  entry_price_b: number
  exit_price_a: number | null
  exit_price_b: number | null
  pnl: number | null
  status: PositionStatus
}

export interface Alert {
  id: string
  pair_id: string
  alert_type: AlertType
  severity: AlertSeverity
  message: string
  value: number
  threshold: number
  created_at: string
  acknowledged: boolean
}

// View types for aggregated data
export interface PairWithStats extends Pair {
  total_positions: number
  open_positions: number
  total_pnl: number
  win_rate: number
  avg_holding_time: number
  current_correlation: number
  current_regime: MarketRegime
}

export interface PositionWithPair extends Position {
  pair: Pair
}

export interface DashboardStats {
  totalPairs: number
  activePairs: number
  openPositions: number
  totalPnL: number
  winRate: number
  avgZScore: number
  criticalAlerts: number
  currentRegime: MarketRegime
}
