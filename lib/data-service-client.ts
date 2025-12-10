// Client-side data service for use in client components
// Uses the browser Supabase client instead of server client

import { getSupabaseBrowserClient } from "./supabase/client";

export async function getAllPairsClient() {
  const supabase = getSupabaseBrowserClient();

  // Get pairs with actual column names
  const { data, error } = await supabase.from("hn_stat_arb_pairs").select(`
      id,
      pair_name,
      asset_1,
      asset_2,
      exchange_name,
      is_active,
      entry_zscore_threshold,
      exit_zscore_threshold,
      max_position_size,
      lookback_window,
      cointegration_required,
      stop_loss_zscore,
      max_holding_days,
      created_at,
      updated_at
    `);

  if (error) {
    console.error("Error fetching pairs:", error);
    return [];
  }

  // For each pair, get the latest correlation data
  const pairsWithData = await Promise.all(
    (data || []).map(async (pair) => {
      // Get latest correlation
      const { data: latestCorrelation } = await supabase
        .from("hn_correlations")
        .select(
          "correlation, latest_zscore, hedge_ratio, is_cointegrated, cointegration_p_value, half_life, entry_threshold_adjusted, exit_threshold_adjusted, regime_consensus, volatility_state, updated_at"
        )
        .eq("pair_id", pair.id)
        .order("updated_at", { ascending: false })
        .limit(1)
        .single();

      const { count: openPositions } = await supabase
        .from("hn_stat_arb_positions")
        .select("*", { count: "exact", head: true })
        .eq("pair_id", pair.id)
        .eq("is_open", true);

      const { count: closedPositions } = await supabase
        .from("hn_stat_arb_positions")
        .select("*", { count: "exact", head: true })
        .eq("pair_id", pair.id)
        .eq("is_open", false);

      const { data: closedPnl } = await supabase
        .from("hn_stat_arb_positions")
        .select("realized_pnl")
        .eq("pair_id", pair.id)
        .eq("is_open", false);

      const totalPnl =
        closedPnl?.reduce((sum, pos) => sum + (pos.realized_pnl || 0), 0) || 0;

      return {
        id: pair.id,
        pair_name: pair.pair_name,
        symbol_1: pair.asset_1,
        symbol_2: pair.asset_2,
        asset_1: pair.asset_1,
        asset_2: pair.asset_2,
        exchange: pair.exchange_name,
        exchange_name: pair.exchange_name,
        is_active: pair.is_active,
        entry_zscore_threshold: pair.entry_zscore_threshold,
        exit_zscore_threshold: pair.exit_zscore_threshold,
        max_position_size: pair.max_position_size,
        lookback_window: pair.lookback_window,
        cointegration_required: pair.cointegration_required,
        stop_loss_zscore: pair.stop_loss_zscore,
        max_holding_days: pair.max_holding_days,
        created_at: pair.created_at,
        updated_at: pair.updated_at,
        correlation: latestCorrelation?.correlation || 0,
        latest_zscore: latestCorrelation?.latest_zscore || 0,
        hedge_ratio: latestCorrelation?.hedge_ratio || 1,
        is_cointegrated: latestCorrelation?.is_cointegrated || false,
        coint_p_value: latestCorrelation?.cointegration_p_value || 1,
        half_life: latestCorrelation?.half_life || 0,
        entry_threshold:
          latestCorrelation?.entry_threshold_adjusted ||
          pair.entry_zscore_threshold,
        exit_threshold:
          latestCorrelation?.exit_threshold_adjusted ||
          pair.exit_zscore_threshold,
        regime_consensus: latestCorrelation?.regime_consensus || null,
        volatility_state: latestCorrelation?.volatility_state || null,
        analysis_timestamp: latestCorrelation?.updated_at || null,
        open_positions: openPositions || 0,
        closed_positions: closedPositions || 0,
        total_pnl: totalPnl,
      };
    })
  );

  return pairsWithData;
}

export async function getRecentPositionsClient(limit = 10) {
  const supabase = getSupabaseBrowserClient();

  const { data, error } = await supabase
    .from("hn_stat_arb_positions")
    .select(
      `
      id,
      pair_id,
      asset_1,
      asset_2,
      exchange_name,
      is_open,
      position_side,
      entry_price_1,
      entry_price_2,
      exit_price_1,
      exit_price_2,
      quantity_1,
      quantity_2,
      hedge_ratio,
      entry_zscore,
      exit_zscore,
      entry_time,
      exit_time,
      realized_pnl,
      unrealized_pnl,
      exit_reason,
      entry_regime_consensus,
      current_regime_consensus,
      regime_changed,
      created_at,
      updated_at,
      hn_stat_arb_pairs (
        id,
        pair_name,
        asset_1,
        asset_2,
        exchange_name,
        entry_zscore_threshold,
        exit_zscore_threshold,
        max_position_size,
        lookback_window
      )
    `
    )
    .order("entry_time", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching recent positions:", error);
    return [];
  }

  // Transform to include symbol aliases
  return (data || []).map((pos) => ({
    ...pos,
    symbol_1: pos.asset_1,
    symbol_2: pos.asset_2,
    exchange: pos.exchange_name,
    hn_stat_arb_pairs: pos.hn_stat_arb_pairs
      ? {
          ...pos.hn_stat_arb_pairs,
          symbol_1: pos.hn_stat_arb_pairs.asset_1,
          symbol_2: pos.hn_stat_arb_pairs.asset_2,
          exchange: pos.hn_stat_arb_pairs.exchange_name,
        }
      : null,
  }));
}

export async function getCurrentRegimeClient() {
  const supabase = getSupabaseBrowserClient();

  const { data, error } = await supabase
    .from("hn_regimes_1h")
    .select(
      `
      exchange_name,
      asset_pair,
      ts,
      regime,
      sma_trend,
      rsi,
      atr,
      bb_width,
      trend,
      trend_strength,
      volatility,
      volatility_strength,
      regime_confidence,
      regime_duration_hours,
      regime_stable,
      regime_changed
    `
    )
    .order("ts", { ascending: false })
    .limit(1)
    .single();

  if (error) {
    if (error.code !== "PGRST116") {
      console.warn("Error fetching current regime:", error);
    }
    return null;
  }

  return data;
}

export async function getLatestCorrelationsClient() {
  const supabase = getSupabaseBrowserClient();

  const { data, error } = await supabase
    .from("hn_correlations")
    .select(
      `
      id,
      pair_id,
      asset_1,
      asset_2,
      exchange_name,
      correlation,
      is_cointegrated,
      cointegration_p_value,
      hedge_ratio,
      spread_mean,
      spread_std,
      latest_zscore,
      half_life,
      regime_consensus,
      volatility_state,
      entry_threshold_adjusted,
      exit_threshold_adjusted,
      regime_filter_applied,
      updated_at
    `
    )
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Error fetching latest correlations:", error);
    return [];
  }

  // Get unique latest correlation per pair
  const latestByPair = new Map();
  for (const corr of data || []) {
    if (!latestByPair.has(corr.pair_id)) {
      latestByPair.set(corr.pair_id, corr);
    }
  }

  return Array.from(latestByPair.values());
}
