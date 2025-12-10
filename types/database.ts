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
  is_cointegrated?: boolean;
  coint_p_value?: number;
  half_life?: number;
  entry_threshold?: number;
  exit_threshold?: number;
  analysis_timestamp?: string;
  open_positions?: number;
  closed_positions?: number;
  total_pnl?: number;
}

export interface PositionWithPair extends HnStatArbPosition {
  hn_stat_arb_pairs?: {
    id: string;
    exchange: string;
    symbol_1: string;
    symbol_2: string;
    entry_zscore_threshold: number;
    exit_zscore_threshold: number;
    max_position_size: number;
    lookback_window: number;
    regime_filter_enabled: boolean;
  };
}

export interface DashboardStats {
  totalPairs: number;
  activePairs: number;
  openPositions: number;
  totalPnl: number;
  totalPnL: number; // Legacy naming for component compatibility
  winRate: number;
  avgZScore: number;
  criticalAlerts: number;
  currentRegime: string;
}

// Enhanced analytics data structure
export interface AnalyticsData {
  positions: PositionWithPair[];
  regimes: HnRegime1h[];
}

// Comprehensive pair details for individual pair views
export interface PairDetails {
  pair: HnStatArbPair | null;
  correlationHistory: HnCorrelation[];
  positionHistory: HnStatArbPosition[];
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

// Legacy types for compatibility (to be removed after component updates)
export type MarketRegime =
  | "trending"
  | "mean_reverting"
  | "volatile"
  | "stable";
export type PositionStatus = "open" | "closed";
export type AlertSeverity = "info" | "warning" | "critical";
export type AlertType = "z_score" | "correlation" | "position" | "regime";

// Legacy interfaces for backward compatibility
export interface Pair {
  id: string;
  symbol_a: string;
  symbol_b: string;
  hedge_ratio: number;
  half_life: number;
  last_z_score: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Correlation {
  id: string;
  pair_id: string;
  timestamp: string;
  correlation: number;
  z_score: number;
  is_cointegrated: boolean;
  p_value: number;
  hedge_ratio: number;
  half_life: number;
  created_at: string;
}

export interface Position {
  id: string;
  pair_id: string;
  status: PositionStatus;
  side: "long" | "short";
  entry_price: number;
  current_price: number;
  quantity: number;
  pnl: number;
  entry_time: string;
  exit_time?: string;
  created_at: string;
  updated_at: string;
}

export interface PairWithStats {
  id: string;
  symbol_a: string;
  symbol_b: string;
  current_correlation: number;
  last_z_score: number;
  hedge_ratio: number;
  half_life: number;
  total_pnl: number;
  win_rate: number;
  total_positions: number;
  open_positions: number;
  current_regime: MarketRegime;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
