import { getSupabaseServerClient } from "./supabase/server"
import type { Regime } from "@/types/database"

export async function getDashboardStats() {
  const supabase = await getSupabaseServerClient()

  // Get pair counts
  const { data: pairs } = await supabase.from("pairs").select("status")

  const totalPairs = pairs?.length || 0
  const activePairs = pairs?.filter((p) => p.status === "active").length || 0

  // Get position stats
  const { data: positions } = await supabase.from("positions").select("status, pnl")

  const openPositions = positions?.filter((p) => p.status === "open").length || 0
  const closedPositions = positions?.filter((p) => p.status === "closed") || []
  const totalPnl = closedPositions.reduce((sum, p) => sum + (Number(p.pnl) || 0), 0)
  const winningTrades = closedPositions.filter((p) => Number(p.pnl) > 0).length
  const winRate = closedPositions.length > 0 ? (winningTrades / closedPositions.length) * 100 : 0

  // Get average z-score
  const { data: correlations } = await supabase
    .from("correlations")
    .select("current_zscore")
    .order("timestamp", { ascending: false })
    .limit(10)

  const avgZScore = correlations?.length
    ? correlations.reduce((sum, c) => sum + Math.abs(Number(c.current_zscore)), 0) / correlations.length
    : 0

  // Get critical alerts count
  const { count: criticalAlerts } = await supabase
    .from("alerts")
    .select("*", { count: "exact", head: true })
    .eq("severity", "critical")
    .eq("acknowledged", false)

  // Get current regime
  const { data: regime } = await supabase
    .from("regimes")
    .select("regime_type")
    .is("end_time", null)
    .order("start_time", { ascending: false })
    .limit(1)
    .single()

  return {
    totalPairs,
    activePairs,
    openPositions,
    totalPnl,
    winRate,
    avgZScore,
    criticalAlerts: criticalAlerts || 0,
    currentRegime: regime?.regime_type || "neutral",
  }
}

export async function getAllPairs() {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("pair_stats").select("*").order("total_pnl", { ascending: false })

  if (error) throw error
  return data as any[]
}

export async function getPairById(id: string) {
  const supabase = await getSupabaseServerClient()

  const { data: pair, error: pairError } = await supabase.from("pair_stats").select("*").eq("id", id).single()

  if (pairError) throw pairError

  // Get correlation history
  const { data: correlationHistory } = await supabase
    .from("correlations")
    .select("*")
    .eq("pair_id", id)
    .order("timestamp", { ascending: false })
    .limit(30)

  // Get position history
  const { data: positionHistory } = await supabase
    .from("position_details")
    .select("*")
    .eq("pair_id", id)
    .order("entry_time", { ascending: false })

  return {
    pair,
    correlationHistory: correlationHistory || [],
    positionHistory: positionHistory || [],
  }
}

export async function getAllPositions() {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("position_details").select("*").order("entry_time", { ascending: false })

  if (error) throw error
  return data as any[]
}

export async function getRecentPositions(limit = 10) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from("position_details")
    .select("*")
    .order("entry_time", { ascending: false })
    .limit(limit)

  if (error) throw error
  return data as any[]
}

export async function getAllAlerts() {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from("alerts")
    .select(`
      *,
      pairs (symbol_a, symbol_b)
    `)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data as any[]
}

export async function getRecentAlerts(limit = 5) {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from("alerts")
    .select(`
      *,
      pairs (symbol_a, symbol_b)
    `)
    .order("created_at", { ascending: false })
    .limit(limit)

  if (error) throw error
  return data as any[]
}

export async function acknowledgeAlert(alertId: string) {
  const supabase = await getSupabaseServerClient()

  const { error } = await supabase
    .from("alerts")
    .update({ acknowledged: true, acknowledged_at: new Date().toISOString() })
    .eq("id", alertId)

  if (error) throw error
}

export async function getCurrentRegime() {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from("regimes")
    .select("*")
    .is("end_time", null)
    .order("start_time", { ascending: false })
    .limit(1)
    .single()

  if (error) return null
  return data as Regime
}

export async function getAnalyticsData() {
  const supabase = await getSupabaseServerClient()

  // Get all closed positions for analytics
  const { data: positions } = await supabase
    .from("position_details")
    .select("*")
    .eq("status", "closed")
    .order("exit_time", { ascending: true })

  // Get regime history
  const { data: regimes } = await supabase
    .from("regimes")
    .select("*")
    .order("start_time", { ascending: false })
    .limit(100)

  return {
    positions: positions || [],
    regimes: regimes || [],
  }
}
