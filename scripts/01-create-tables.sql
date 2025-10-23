-- Create pairs table
CREATE TABLE IF NOT EXISTS pairs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol_a TEXT NOT NULL,
  symbol_b TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'inactive', 'monitoring')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(symbol_a, symbol_b)
);

-- Create correlations table
CREATE TABLE IF NOT EXISTS correlations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pair_id UUID NOT NULL REFERENCES pairs(id) ON DELETE CASCADE,
  correlation DECIMAL(5,4) NOT NULL,
  half_life DECIMAL(10,2),
  cointegration_pvalue DECIMAL(10,8),
  current_zscore DECIMAL(10,4) NOT NULL,
  mean_zscore DECIMAL(10,4) NOT NULL DEFAULT 0,
  std_zscore DECIMAL(10,4) NOT NULL DEFAULT 1,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT valid_correlation CHECK (correlation >= -1 AND correlation <= 1)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_correlations_pair_id ON correlations(pair_id);
CREATE INDEX IF NOT EXISTS idx_correlations_timestamp ON correlations(timestamp DESC);

-- Create positions table
CREATE TABLE IF NOT EXISTS positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pair_id UUID NOT NULL REFERENCES pairs(id) ON DELETE CASCADE,
  entry_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  exit_time TIMESTAMPTZ,
  entry_zscore DECIMAL(10,4) NOT NULL,
  exit_zscore DECIMAL(10,4),
  position_type TEXT NOT NULL CHECK (position_type IN ('long', 'short')),
  quantity_a DECIMAL(20,8) NOT NULL,
  quantity_b DECIMAL(20,8) NOT NULL,
  entry_price_a DECIMAL(20,8) NOT NULL,
  entry_price_b DECIMAL(20,8) NOT NULL,
  exit_price_a DECIMAL(20,8),
  exit_price_b DECIMAL(20,8),
  pnl DECIMAL(20,8),
  pnl_percent DECIMAL(10,4),
  status TEXT NOT NULL CHECK (status IN ('open', 'closed', 'stopped')) DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for positions
CREATE INDEX IF NOT EXISTS idx_positions_pair_id ON positions(pair_id);
CREATE INDEX IF NOT EXISTS idx_positions_status ON positions(status);
CREATE INDEX IF NOT EXISTS idx_positions_entry_time ON positions(entry_time DESC);

-- Create regimes table
CREATE TABLE IF NOT EXISTS regimes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  regime_type TEXT NOT NULL CHECK (regime_type IN ('high_volatility', 'low_volatility', 'trending', 'mean_reverting', 'neutral')),
  start_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  end_time TIMESTAMPTZ,
  volatility DECIMAL(10,6) NOT NULL,
  trend_strength DECIMAL(5,4),
  market_condition TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index for regimes
CREATE INDEX IF NOT EXISTS idx_regimes_start_time ON regimes(start_time DESC);

-- Create alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pair_id UUID REFERENCES pairs(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('zscore_threshold', 'correlation_break', 'position_stop', 'regime_change', 'cointegration_fail')),
  severity TEXT NOT NULL CHECK (severity IN ('critical', 'warning', 'info')),
  message TEXT NOT NULL,
  acknowledged BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  acknowledged_at TIMESTAMPTZ
);

-- Create index for alerts
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_acknowledged ON alerts(acknowledged);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);
