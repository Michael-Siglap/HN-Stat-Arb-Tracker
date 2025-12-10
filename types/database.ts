// Database types based on the HN Statistical Arbitrage schema
// Updated to match actual Supabase table columns

// ============================================
// Core table types (matching actual schema)
// ============================================

export interface HnStatArbPair {
  id: string;
  pair_name: string;
  asset_1: string;
  asset_2: string;
  exchange_name: string;
  lookback_window: number;
  correlation_threshold: number;
  cointegration_required: boolean;
  entry_zscore_threshold: number;
  exit_zscore_threshold: number;
  max_position_size: number;
  stop_loss_zscore: number | null;
  max_holding_days: number | null;
  is_active: boolean;
  strategy_id: string | null;
  created_at: string;
  updated_at: string;
  // Aliases for component compatibility
  symbol_1?: string;
  symbol_2?: string;
  exchange?: string;
}

export interface HnCorrelation {
  id: string;
  pair_id: string;
  asset_1: string;
  asset_2: string;
  exchange_name: string;
  correlation: number;
  correlation_p_value: number | null;
  rolling_correlation_mean: number | null;
  rolling_correlation_std: number | null;
  is_cointegrated: boolean;
  cointegration_p_value: number | null;
  hedge_ratio: number;
  spread_mean: number | null;
  spread_std: number | null;
  latest_zscore: number | null;
  half_life: number | null;
  is_stationary: boolean | null;
  adf_p_value: number | null;
  analysis_window_days: number;
  regime_consensus: string | null;
  volatility_state: string | null;
  trend_alignment: string | null;
  regime_strength: number | null;
  entry_threshold_original: number | null;
  entry_threshold_adjusted: number | null;
  exit_threshold_original: number | null;
  exit_threshold_adjusted: number | null;
  regime_filter_applied: boolean | null;
  regime_filter_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface HnStatArbPosition {
  id: string;
  pair_id: string;
  asset_1: string;
  asset_2: string;
  exchange_name: string;
  position_side: "LONG_SPREAD" | "SHORT_SPREAD" | "NEUTRAL";
  entry_price_1: number;
  entry_price_2: number;
  exit_price_1: number | null;
  exit_price_2: number | null;
  quantity_1: number;
  quantity_2: number;
  hedge_ratio: number;
  entry_zscore: number;
  exit_zscore: number | null;
  entry_time: string;
  exit_time: string | null;
  realized_pnl: number | null;
  unrealized_pnl: number | null;
  max_favorable_pnl: number | null;
  max_adverse_pnl: number | null;
  is_open: boolean;
  exit_reason: string | null;
  entry_regime_consensus: string | null;
  entry_volatility_state: string | null;
  entry_trend_alignment: string | null;
  entry_regime_strength: number | null;
  current_regime_consensus: string | null;
  current_volatility_state: string | null;
  regime_changed: boolean | null;
  created_at: string;
  updated_at: string;
  // Aliases for component compatibility
  symbol_1?: string;
  symbol_2?: string;
  exchange?: string;
}

export interface HnRegime1h {
  ts: string;
  exchange_name: string;
  asset_pair: string;
  regime: string;
  sma_trend: string;
  sma_20: number;
  sma_50: number;
  rsi: number;
  atr: number;
  bb_width: number;
  trend: string | null;
  trend_strength: number | null;
  volatility: string | null;
  volatility_strength: number | null;
  volume_state: string | null;
  regime_confidence: number | null;
  regime_duration_hours: number | null;
  regime_stable: boolean | null;
  regime_changed: boolean | null;
  created_at: string;
  updated_at: string;
}

// ============================================
// Extended types for views and combined data
// ============================================

export interface PairWithCorrelation extends HnStatArbPair {
  correlation?: number;
  latest_zscore?: number;
  hedge_ratio?: number;
  is_cointegrated?: boolean;
  coint_p_value?: number;
  half_life?: number;
  entry_threshold?: number;
  exit_threshold?: number;
  regime_consensus?: string | null;
  volatility_state?: string | null;
  analysis_timestamp?: string;
  open_positions?: number;
  closed_positions?: number;
  total_pnl?: number;
}

export interface PositionWithPair extends HnStatArbPosition {
  hn_stat_arb_pairs?: {
    id: string;
    pair_name: string;
    asset_1: string;
    asset_2: string;
    exchange_name: string;
    entry_zscore_threshold: number;
    exit_zscore_threshold: number;
    max_position_size: number;
    lookback_window: number;
    // Aliases for component compatibility
    symbol_1?: string;
    symbol_2?: string;
    exchange?: string;
  } | null;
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

export interface AnalyticsData {
  positions: PositionWithPair[];
  regimes: HnRegime1h[];
}

export interface PairDetails {
  pair: (HnStatArbPair & { symbol_1?: string; symbol_2?: string; exchange?: string }) | null;
  correlationHistory: HnCorrelation[];
  positionHistory: HnStatArbPosition[];
}

// ============================================
// Alert types (for future implementation)
// ============================================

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
    asset_1: string;
    asset_2: string;
  };
}

// ============================================
// Utility types
// ============================================

export type RegimeType = 
  | "trending_up"
  | "trending_down" 
  | "high_volatility"
  | "low_volatility"
  | "range_bound"
  | "mean_reverting";

export type VolatilityState = "low" | "medium" | "high";

export type PositionSide = "LONG_SPREAD" | "SHORT_SPREAD" | "NEUTRAL";

export type ExitReason = 
  | "take_profit"
  | "stop_loss"
  | "regime_change"
  | "max_holding_days"
  | "manual"
  | "signal_exit";

// ============================================
// Legacy types for backward compatibility
// ============================================

export type MarketRegime = "trending" | "mean_reverting" | "volatile" | "stable";
export type PositionStatus = "open" | "closed";
export type AlertSeverity = "info" | "warning" | "critical";
export type AlertType = "z_score" | "correlation" | "position" | "regime";
