import { getSupabaseServerClient } from "./supabase/server";

// Define types based on the actual schema
type Regime = {
  exchange_name: string;
  asset_pair: string;
  ts: string;
  regime: string;
  regime_confidence: number;
  trend: string | null;
  trend_strength: number | null;
  volatility: string | null;
  volatility_strength: number | null;
  regime_stable: boolean | null;
};

export async function getDashboardStats() {
  try {
    const supabase = await getSupabaseServerClient();

    // Get pair counts using actual table columns
    const { data: pairs, error: pairsError } = await supabase
      .from("hn_stat_arb_pairs")
      .select("id, is_active, created_at, updated_at");
    if (pairsError) {
      console.warn("Error fetching pairs:", pairsError);
    }

    const totalPairs = pairs?.length || 0;
    const activePairs = pairs?.filter((p) => p.is_active).length || 0;

    // Get position stats using actual table columns
    const { data: positions, error: positionsError } = await supabase
      .from("hn_stat_arb_positions")
      .select(
        "id, is_open, realized_pnl, unrealized_pnl, entry_time, exit_time, position_side"
      );
    if (positionsError) {
      console.warn("Error fetching positions:", positionsError);
    }

    const openPositions = positions?.filter((p) => p.is_open).length || 0;
    const closedPositions = positions?.filter((p) => !p.is_open) || [];
    const totalPnl = closedPositions.reduce(
      (sum, p) => sum + (Number(p.realized_pnl) || 0),
      0
    );
    const winningTrades = closedPositions.filter(
      (p) => Number(p.realized_pnl) > 0
    ).length;
    const winRate =
      closedPositions.length > 0
        ? (winningTrades / closedPositions.length) * 100
        : 0;

    // Get average z-score and correlation stats using actual table columns
    const { data: correlations, error: correlationsError } = await supabase
      .from("hn_correlations")
      .select(
        "latest_zscore, correlation, is_cointegrated, cointegration_p_value, hedge_ratio, half_life, entry_threshold_adjusted, exit_threshold_adjusted, updated_at"
      )
      .order("updated_at", { ascending: false })
      .limit(10);

    if (correlationsError) {
      console.warn("Error fetching correlations:", correlationsError);
    }

    const avgZScore = correlations?.length
      ? correlations.reduce(
          (sum, c) => sum + Math.abs(Number(c.latest_zscore) || 0),
          0
        ) / correlations.length
      : 0;

    // For now, set critical alerts to 0 since we don't have an alerts table in the schema
    const criticalAlerts = 0;

    // Get current regime using actual table columns (ts, asset_pair, regime_confidence)
    const { data: regime, error: regimeError } = await supabase
      .from("hn_regimes_1h")
      .select("exchange_name, asset_pair, regime, regime_confidence, ts")
      .order("ts", { ascending: false })
      .limit(1)
      .single();

    if (regimeError && regimeError.code !== "PGRST116") {
      // PGRST116 = no rows returned
      console.error("Error fetching regime:", regimeError);
    }

    return {
      totalPairs,
      activePairs,
      openPositions,
      totalPnl,
      totalPnL: totalPnl, // Component expects this casing
      winRate,
      avgZScore,
      criticalAlerts,
      currentRegime: regime?.regime || "low_volatility",
    };
  } catch (error) {
    console.error("Error in getDashboardStats:", error);
    // Return default values if there's an error
    return {
      totalPairs: 0,
      activePairs: 0,
      openPositions: 0,
      totalPnl: 0,
      totalPnL: 0,
      winRate: 0,
      avgZScore: 0,
      criticalAlerts: 0,
      currentRegime: "low_volatility" as const,
    };
  }
}

export async function getAllPairs() {
  try {
    const supabase = await getSupabaseServerClient();

    // Get pairs with actual column names: asset_1, asset_2, exchange_name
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
        // Get latest correlation using actual column names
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
          closedPnl?.reduce((sum, pos) => sum + (pos.realized_pnl || 0), 0) ||
          0;

        return {
          id: pair.id,
          pair_name: pair.pair_name,
          // Map to symbol_1/symbol_2 for component compatibility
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
          // Correlation data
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
  } catch (error) {
    console.error("Error in getAllPairs:", error);
    return [];
  }
}

export async function getPairById(id: string) {
  try {
    const supabase = await getSupabaseServerClient();

    // Get pair details using actual column names
    const { data: pair, error: pairError } = await supabase
      .from("hn_stat_arb_pairs")
      .select(
        `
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
      `
      )
      .eq("id", id)
      .single();

    if (pairError) {
      console.warn("Error fetching pair:", pairError);
      return {
        pair: null,
        correlationHistory: [],
        positionHistory: [],
      };
    }

    // Transform pair to include symbol aliases for component compatibility
    const transformedPair = pair
      ? {
          ...pair,
          symbol_1: pair.asset_1,
          symbol_2: pair.asset_2,
          exchange: pair.exchange_name,
        }
      : null;

    // Get correlation history using actual column names
    const { data: correlationHistory, error: correlationError } = await supabase
      .from("hn_correlations")
      .select(
        `
        id,
        pair_id,
        asset_1,
        asset_2,
        exchange_name,
        correlation,
        correlation_p_value,
        is_cointegrated,
        cointegration_p_value,
        hedge_ratio,
        spread_mean,
        spread_std,
        latest_zscore,
        half_life,
        is_stationary,
        adf_p_value,
        analysis_window_days,
        regime_consensus,
        volatility_state,
        trend_alignment,
        regime_strength,
        entry_threshold_original,
        entry_threshold_adjusted,
        exit_threshold_original,
        exit_threshold_adjusted,
        regime_filter_applied,
        created_at,
        updated_at
      `
      )
      .eq("pair_id", id)
      .order("updated_at", { ascending: false })
      .limit(30);

    if (correlationError) {
      console.warn("Error fetching correlation history:", correlationError);
    }

    // Get position history using actual column names
    const { data: positionHistory, error: positionError } = await supabase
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
        max_favorable_pnl,
        max_adverse_pnl,
        exit_reason,
        entry_regime_consensus,
        entry_volatility_state,
        entry_trend_alignment,
        current_regime_consensus,
        current_volatility_state,
        regime_changed,
        created_at,
        updated_at
      `
      )
      .eq("pair_id", id)
      .order("entry_time", { ascending: false });

    if (positionError) {
      console.warn("Error fetching position history:", positionError);
    }

    return {
      pair: transformedPair,
      correlationHistory: correlationHistory || [],
      positionHistory: positionHistory || [],
    };
  } catch (error) {
    console.error("Error in getPairById:", error);
    return {
      pair: null,
      correlationHistory: [],
      positionHistory: [],
    };
  }
}

export async function getAllPositions() {
  const supabase = await getSupabaseServerClient();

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
      max_favorable_pnl,
      max_adverse_pnl,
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
    .order("entry_time", { ascending: false });

  if (error) {
    console.error("Error fetching all positions:", error);
    return [];
  }

  // Transform to include symbol aliases for component compatibility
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

export async function getRecentPositions(limit = 10) {
  try {
    const supabase = await getSupabaseServerClient();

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

    // Transform to include symbol aliases for component compatibility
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
  } catch (error) {
    console.error("Error in getRecentPositions:", error);
    return [];
  }
}

export async function getAllAlerts() {
  // No alerts table in schema - return empty array
  return [];
}

export async function getRecentAlerts(limit = 5) {
  // No alerts table in schema - return empty array
  return [];
}

export async function acknowledgeAlert(alertId: string) {
  console.warn("acknowledgeAlert called but alerts table not implemented yet");
}

export async function getCurrentRegime(): Promise<Regime | null> {
  const supabase = await getSupabaseServerClient();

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
      // PGRST116 = no rows returned
      console.warn("Error fetching current regime:", error);
    }
    return null;
  }

  return data as Regime;
}

export async function getAnalyticsData() {
  const supabase = await getSupabaseServerClient();

  // Get all closed positions for analytics
  const { data: positions } = await supabase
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
      max_favorable_pnl,
      max_adverse_pnl,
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
    .eq("is_open", false)
    .order("exit_time", { ascending: true });

  // Get regime history
  const { data: regimes } = await supabase
    .from("hn_regimes_1h")
    .select(
      `
      exchange_name,
      asset_pair,
      ts,
      regime,
      trend,
      trend_strength,
      volatility,
      volatility_strength,
      regime_confidence,
      regime_stable,
      regime_changed
    `
    )
    .order("ts", { ascending: false })
    .limit(100);

  // Transform positions to include symbol aliases
  const transformedPositions = (positions || []).map((pos) => ({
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

  return {
    positions: transformedPositions,
    regimes: regimes || [],
  };
}

// Additional utility functions for regime data
export async function getRegimeHistory(assetPair: string, limit = 100) {
  const supabase = await getSupabaseServerClient();

  const { data, error } = await supabase
    .from("hn_regimes_1h")
    .select(
      `
      exchange_name,
      asset_pair,
      ts,
      regime,
      sma_trend,
      sma_20,
      sma_50,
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
    .eq("asset_pair", assetPair)
    .order("ts", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching regime history:", error);
    return [];
  }

  return data || [];
}

// Get latest correlation for all pairs
export async function getLatestCorrelations() {
  const supabase = await getSupabaseServerClient();

  // Get distinct pair_ids with their latest correlation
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
