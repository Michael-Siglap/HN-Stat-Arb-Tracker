import { getSupabaseServerClient } from "./supabase/server";

// Define types based on the actual schema
type Regime = {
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
};

export async function getDashboardStats() {
  try {
    const supabase = await getSupabaseServerClient();

    // Get pair counts using actual table name with more fields
    const { data: pairs, error: pairsError } = await supabase
      .from("hn_stat_arb_pairs")
      .select("id, is_active, regime_filter_enabled, created_at, updated_at");
    if (pairsError) {
      console.warn("Error fetching pairs:", pairsError);
    }

    const totalPairs = pairs?.length || 0;
    const activePairs = pairs?.filter((p) => p.is_active).length || 0;

    // Get position stats using actual table name and more fields
    const { data: positions, error: positionsError } = await supabase
      .from("hn_stat_arb_positions")
      .select(
        "id, is_open, realized_pnl, unrealized_pnl, entry_time, exit_time, position_side, created_at, updated_at"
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

    // Get average z-score and correlation stats using actual table name and more fields
    const { data: correlations, error: correlationsError } = await supabase
      .from("hn_correlations")
      .select(
        "latest_zscore, correlation, is_cointegrated, coint_p_value, hedge_ratio, half_life, entry_threshold, exit_threshold, created_at"
      )
      .order("analysis_timestamp", { ascending: false })
      .limit(10);

    if (correlationsError) {
      console.warn("Error fetching correlations:", correlationsError);
    }

    const avgZScore = correlations?.length
      ? correlations.reduce(
          (sum, c) => sum + Math.abs(Number(c.latest_zscore)),
          0
        ) / correlations.length
      : 0;

    // For now, set critical alerts to 0 since we don't have an alerts table in the schema
    const criticalAlerts = 0;

    // Get current regime using actual table name with more details
    const { data: regime, error: regimeError } = await supabase
      .from("hn_regimes_1h")
      .select("id, symbol, regime, confidence, timestamp")
      .order("timestamp", { ascending: false })
      .limit(1)
      .single();

    if (regimeError) {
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
      totalPnL: 0, // Component expects this casing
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

    // Get pairs with latest correlation data and all relevant fields
    const { data, error } = await supabase.from("hn_stat_arb_pairs").select(`
        id,
        symbol_1,
        symbol_2,
        is_active,
        entry_zscore_threshold,
        exit_zscore_threshold,
        max_position_size,
        lookback_window,
        regime_filter_enabled,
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
        const { data: latestCorrelation } = await supabase
          .from("hn_correlations")
          .select(
            "correlation, latest_zscore, hedge_ratio, is_cointegrated, coint_p_value, half_life, entry_threshold, exit_threshold, analysis_timestamp, created_at"
          )
          .eq("pair_id", pair.id)
          .order("analysis_timestamp", { ascending: false })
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
          .select(
            "realized_pnl, unrealized_pnl, entry_time, exit_time, position_side"
          )
          .eq("pair_id", pair.id)
          .eq("is_open", false);

        const totalPnl =
          closedPnl?.reduce((sum, pos) => sum + (pos.realized_pnl || 0), 0) ||
          0;

        return {
          ...pair,
          correlation: latestCorrelation?.correlation || 0,
          latest_zscore: latestCorrelation?.latest_zscore || 0,
          hedge_ratio: latestCorrelation?.hedge_ratio || 1,
          is_cointegrated: latestCorrelation?.is_cointegrated || false,
          coint_p_value: latestCorrelation?.coint_p_value || 1,
          half_life: latestCorrelation?.half_life || 0,
          entry_threshold: latestCorrelation?.entry_threshold || 2.0,
          exit_threshold: latestCorrelation?.exit_threshold || 0.5,
          analysis_timestamp: latestCorrelation?.analysis_timestamp || null,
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

    // Get pair details from the actual table
    const { data: pair, error: pairError } = await supabase
      .from("hn_stat_arb_pairs")
      .select(
        `
        id,
        symbol_1,
        symbol_2,
        is_active,
        entry_zscore_threshold,
        exit_zscore_threshold,
        max_position_size,
        lookback_window,
        regime_filter_enabled,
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

    // Get correlation history from actual table
    const { data: correlationHistory, error: correlationError } = await supabase
      .from("hn_correlations")
      .select(
        `
        id,
        pair_id,
        analysis_timestamp,
        correlation,
        is_cointegrated,
        coint_p_value,
        hedge_ratio,
        half_life,
        latest_zscore,
        entry_threshold,
        exit_threshold,
        created_at
      `
      )
      .eq("pair_id", id)
      .order("analysis_timestamp", { ascending: false })
      .limit(30);

    if (correlationError) {
      console.warn("Error fetching correlation history:", correlationError);
    }

    // Get position history from actual table
    const { data: positionHistory, error: positionError } = await supabase
      .from("hn_stat_arb_positions")
      .select(
        `
        id,
        pair_id,
        is_open,
        entry_price_1,
        entry_price_2,
        current_price_1,
        current_price_2,
        position_side,
        quantity_1,
        quantity_2,
        unrealized_pnl,
        realized_pnl,
        entry_time,
        exit_time,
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
      pair,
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
      is_open,
      entry_price_1,
      entry_price_2,
      current_price_1,
      current_price_2,
      position_side,
      quantity_1,
      quantity_2,
      unrealized_pnl,
      realized_pnl,
      entry_time,
      exit_time,
      created_at,
      updated_at,
      hn_stat_arb_pairs (
        id,
        exchange,
        symbol_1,
        symbol_2,
        entry_zscore_threshold,
        exit_zscore_threshold,
        max_position_size,
        lookback_window
      )
    `
    )
    .order("entry_time", { ascending: false });

  if (error) throw error;
  return data as any[];
}

export async function getRecentPositions(limit = 10) {
  try {
    const supabase = await getSupabaseServerClient();

    // Get positions with pair information and all position details
    const { data, error } = await supabase
      .from("hn_stat_arb_positions")
      .select(
        `
        id,
        pair_id,
        is_open,
        entry_price_1,
        entry_price_2,
        current_price_1,
        current_price_2,
        position_side,
        quantity_1,
        quantity_2,
        unrealized_pnl,
        realized_pnl,
        entry_time,
        exit_time,
        created_at,
        updated_at,
        hn_stat_arb_pairs (
          id,
          symbol_1,
          symbol_2,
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

    return data || [];
  } catch (error) {
    console.error("Error in getRecentPositions:", error);
    return [];
  }
}

export async function getAllAlerts() {
  // Since no alerts table in the provided schema, return empty array for now
  // This could be implemented later when alerts functionality is added
  return [];
}

export async function getRecentAlerts(limit = 5) {
  try {
    // Since no alerts table in the provided schema, return empty array for now
    // This could be implemented later when alerts functionality is added
    return [];
  } catch (error) {
    console.error("Error in getRecentAlerts:", error);
    return [];
  }
}

export async function acknowledgeAlert(alertId: string) {
  // Since no alerts table in the provided schema, this is a no-op for now
  // This could be implemented later when alerts functionality is added
  console.warn("acknowledgeAlert called but alerts table not implemented yet");
}

export async function getCurrentRegime() {
  const supabase = await getSupabaseServerClient();

  const { data, error } = await supabase
    .from("hn_regimes_1h")
    .select(
      `
      id,
      symbol,
      regime,
      confidence,
      timestamp
    `
    )
    .order("timestamp", { ascending: false })
    .limit(1)
    .single();

  if (error) {
    console.warn("Error fetching current regime:", error);
    return null;
  }
  return data as Regime;
}

export async function getAnalyticsData() {
  const supabase = await getSupabaseServerClient();

  // Get all closed positions for analytics with comprehensive data
  const { data: positions } = await supabase
    .from("hn_stat_arb_positions")
    .select(
      `
      id,
      pair_id,
      is_open,
      entry_price_1,
      entry_price_2,
      current_price_1,
      current_price_2,
      position_side,
      quantity_1,
      quantity_2,
      unrealized_pnl,
      realized_pnl,
      entry_time,
      exit_time,
      created_at,
      updated_at,
      hn_stat_arb_pairs (
        id,
        symbol_1,
        symbol_2,
        entry_zscore_threshold,
        exit_zscore_threshold,
        max_position_size,
        lookback_window
      )
    `
    )
    .eq("is_open", false)
    .order("exit_time", { ascending: true });

  // Get regime history with full details
  const { data: regimes } = await supabase
    .from("hn_regimes_1h")
    .select(
      `
      id,
      symbol,
      regime,
      confidence,
      timestamp
    `
    )
    .order("timestamp", { ascending: false })
    .limit(100);

  return {
    positions: positions || [],
    regimes: regimes || [],
  };
}
