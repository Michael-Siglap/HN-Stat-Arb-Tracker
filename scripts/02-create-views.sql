-- View for pair statistics
CREATE OR REPLACE VIEW pair_stats AS
SELECT 
  p.id,
  p.symbol_a,
  p.symbol_b,
  p.status,
  c.correlation,
  c.current_zscore,
  c.mean_zscore,
  c.std_zscore,
  c.half_life,
  c.cointegration_pvalue,
  COUNT(DISTINCT pos.id) FILTER (WHERE pos.status = 'open') as open_positions,
  COUNT(DISTINCT pos.id) FILTER (WHERE pos.status = 'closed') as closed_positions,
  COALESCE(SUM(pos.pnl) FILTER (WHERE pos.status = 'closed'), 0) as total_pnl,
  COALESCE(AVG(pos.pnl_percent) FILTER (WHERE pos.status = 'closed'), 0) as avg_pnl_percent,
  COUNT(DISTINCT pos.id) FILTER (WHERE pos.status = 'closed' AND pos.pnl > 0) as winning_trades,
  COUNT(DISTINCT pos.id) FILTER (WHERE pos.status = 'closed' AND pos.pnl < 0) as losing_trades,
  p.created_at,
  p.updated_at
FROM pairs p
LEFT JOIN LATERAL (
  SELECT * FROM correlations 
  WHERE pair_id = p.id 
  ORDER BY timestamp DESC 
  LIMIT 1
) c ON true
LEFT JOIN positions pos ON pos.pair_id = p.id
GROUP BY p.id, p.symbol_a, p.symbol_b, p.status, c.correlation, c.current_zscore, 
         c.mean_zscore, c.std_zscore, c.half_life, c.cointegration_pvalue, p.created_at, p.updated_at;

-- View for position details with pair info
CREATE OR REPLACE VIEW position_details AS
SELECT 
  pos.id,
  pos.pair_id,
  p.symbol_a,
  p.symbol_b,
  pos.entry_time,
  pos.exit_time,
  pos.entry_zscore,
  pos.exit_zscore,
  pos.position_type,
  pos.quantity_a,
  pos.quantity_b,
  pos.entry_price_a,
  pos.entry_price_b,
  pos.exit_price_a,
  pos.exit_price_b,
  pos.pnl,
  pos.pnl_percent,
  pos.status,
  EXTRACT(EPOCH FROM (COALESCE(pos.exit_time, NOW()) - pos.entry_time)) / 3600 as duration_hours,
  pos.created_at,
  pos.updated_at
FROM positions pos
JOIN pairs p ON p.id = pos.pair_id;

-- View for current market regime
CREATE OR REPLACE VIEW current_regime AS
SELECT *
FROM regimes
WHERE end_time IS NULL
ORDER BY start_time DESC
LIMIT 1;
