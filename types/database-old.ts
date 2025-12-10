// Database types based on the HN Statistical Arbitrage schema

export interface HnStatArbPair {
  id: string;
  exchange: string;
  symbol_1: string;
  symbol_2: string;
  is_active: boolean;
  entry_zscore_threshold: number;
  exit_zscore_threshold: number;
  max_position_size: number;
  lookback_window: number;
  regime_filter_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface HnCorrelation {
  id: string;
  pair_id: string;
  analysis_timestamp: string;
  correlation: number;
  is_cointegrated: boolean;
  coint_p_value: number;
  hedge_ratio: number;
  half_life: number;
  latest_zscore: number;
  entry_threshold: number;
  exit_threshold: number;
  created_at: string;
}

export interface HnStatArbPosition {
  id: string;
  pair_id: string;
  is_open: boolean;
  entry_price_1: number;
  entry_price_2: number;
  current_price_1: number;
  current_price_2: number;
  position_side: "long_spread" | "short_spread";
  quantity_1: number;
  quantity_2: number;
  unrealized_pnl: number;
  realized_pnl: number;
  entry_time: string;
  exit_time?: string;
  created_at: string;
  updated_at: string;
}

export interface HnRegime1h {
  id: string;
  exchange: string;
  symbol: string;
  regime:
    | "trending_up"
    | "trending_down"
    | "high_volatility"
    | "low_volatility"
    | "range_bound";
  confidence: number;
  timestamp: string;
}

// Extended types for views and combined data
export interface PairWithCorrelation extends HnStatArbPair {
  correlation?: number;
  latest_zscore?: number;
  hedge_ratio?: number;
  open_positions?: number;
  closed_positions?: number;
  total_pnl?: number;
}

export interface PositionWithPair extends HnStatArbPosition {
  hn_stat_arb_pairs?: {
    symbol_1: string;
    symbol_2: string;
    exchange: string;
  };
}

export interface DashboardStats {
  totalPairs: number;
  activePairs: number;
  openPositions: number;
  totalPnl: number;
  winRate: number;
  avgZScore: number;
  criticalAlerts: number;
  currentRegime: string;
}

// Alert types (for future implementation)
export interface Alert {
  id: string;
  alert_type:
    | "zscore_threshold"
    | "correlation_break"
    | "position_stop"
    | "regime_change";
  severity: "critical" | "warning" | "info";
  message: string;
  created_at: string;
  pairs?: {
    symbol_1: string;
    symbol_2: string;
  };
}

// Legacy types for compatibility (can be removed once all components are updated)
export type MarketRegime =
  | "trending"
  | "mean_reverting"
  | "volatile"
  | "stable";
export type PositionStatus = "open" | "closed";
export type AlertSeverity = "info" | "warning" | "critical";
export type AlertType = "z_score" | "correlation" | "position" | "regime";

export interface PairStats {
  id: string;
  pair_id: string;
  timestamp: string;
  correlation: number;
  cointegration_pvalue: number;
  spread: number;
  z_score: number;
  regime: MarketRegime;
}

export interface Position {
  id: string;
  pair_id: string;
  entry_time: string;
  exit_time: string | null;
  entry_z_score: number;
  exit_z_score: number | null;
  quantity_a: number;
  quantity_b: number;
  entry_price_a: number;
  entry_price_b: number;
  exit_price_a: number | null;
  exit_price_b: number | null;
  pnl: number | null;
  status: PositionStatus;
}

export interface Alert {
  id: string;
  pair_id: string;
  alert_type: AlertType;
  severity: AlertSeverity;
  message: string;
  value: number;
  threshold: number;
  created_at: string;
  acknowledged: boolean;
}

// View types for aggregated data
export interface PairWithStats extends Pair {
  total_positions: number;
  open_positions: number;
  total_pnl: number;
  win_rate: number;
  avg_holding_time: number;
  current_correlation: number;
  current_regime: MarketRegime;
}

export interface PositionWithPair extends Position {
  pair: Pair;
}

export interface DashboardStats {
  totalPairs: number;
  activePairs: number;
  openPositions: number;
  totalPnL: number;
  winRate: number;
  avgZScore: number;
  criticalAlerts: number;
  currentRegime: MarketRegime;
}
