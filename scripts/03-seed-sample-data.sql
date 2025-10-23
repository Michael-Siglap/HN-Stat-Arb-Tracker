-- Insert sample pairs
INSERT INTO pairs (symbol_a, symbol_b, status) VALUES
  ('BTC', 'ETH', 'active'),
  ('ETH', 'BNB', 'active'),
  ('SOL', 'AVAX', 'monitoring'),
  ('MATIC', 'ATOM', 'active'),
  ('DOT', 'ADA', 'inactive')
ON CONFLICT (symbol_a, symbol_b) DO NOTHING;

-- Insert sample correlations (using pair IDs)
INSERT INTO correlations (pair_id, correlation, half_life, cointegration_pvalue, current_zscore, mean_zscore, std_zscore)
SELECT 
  id,
  0.85 + (random() * 0.14),
  10 + (random() * 20),
  0.001 + (random() * 0.049),
  -2 + (random() * 4),
  0,
  1
FROM pairs
WHERE status IN ('active', 'monitoring');

-- Insert sample positions
WITH pair_data AS (
  SELECT id, symbol_a, symbol_b FROM pairs WHERE status = 'active' LIMIT 3
)
INSERT INTO positions (
  pair_id, entry_time, exit_time, entry_zscore, exit_zscore, 
  position_type, quantity_a, quantity_b, entry_price_a, entry_price_b,
  exit_price_a, exit_price_b, pnl, pnl_percent, status
)
SELECT 
  id,
  NOW() - (random() * interval '30 days'),
  CASE WHEN random() > 0.5 THEN NOW() - (random() * interval '15 days') ELSE NULL END,
  -2 + (random() * 4),
  CASE WHEN random() > 0.5 THEN -1 + (random() * 2) ELSE NULL END,
  CASE WHEN random() > 0.5 THEN 'long' ELSE 'short' END,
  1 + (random() * 5),
  10 + (random() * 50),
  30000 + (random() * 20000),
  2000 + (random() * 1000),
  CASE WHEN random() > 0.5 THEN 31000 + (random() * 20000) ELSE NULL END,
  CASE WHEN random() > 0.5 THEN 2100 + (random() * 1000) ELSE NULL END,
  CASE WHEN random() > 0.5 THEN -500 + (random() * 2000) ELSE NULL END,
  CASE WHEN random() > 0.5 THEN -5 + (random() * 15) ELSE NULL END,
  CASE WHEN random() > 0.5 THEN 'closed' ELSE 'open' END
FROM pair_data;

-- Insert current regime
INSERT INTO regimes (regime_type, volatility, trend_strength, market_condition)
VALUES ('mean_reverting', 0.025, 0.3, 'Stable market conditions with low volatility');

-- Insert sample alerts
WITH pair_data AS (
  SELECT id FROM pairs WHERE status = 'active' LIMIT 2
)
INSERT INTO alerts (pair_id, alert_type, severity, message, acknowledged)
SELECT 
  id,
  (ARRAY['zscore_threshold', 'correlation_break', 'position_stop'])[floor(random() * 3 + 1)],
  (ARRAY['critical', 'warning', 'info'])[floor(random() * 3 + 1)],
  'Sample alert message for testing',
  random() > 0.7
FROM pair_data;
