import { RegimeBadge } from "@/components/regime-badge";
import { StatCard } from "@/components/stat-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getAllPairs,
  getDashboardStats,
  getRecentAlerts,
  getRecentPositions,
} from "@/lib/data-service";
import { formatDistanceToNow } from "date-fns";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  DollarSign,
  GitCompare,
  Target,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  const recentPositions = await getRecentPositions(5);
  const recentAlerts = await getRecentAlerts(5);
  const allPairs = await getAllPairs();
  const topPairs = allPairs.slice(0, 4);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-muted-foreground mt-1">
            Real-time statistical arbitrage monitoring and analytics
          </p>
        </div>
        <div className="flex items-center gap-2">
          <RegimeBadge regime={stats.currentRegime} />
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Pairs"
          value={stats.totalPairs}
          description={`${stats.activePairs} active`}
          icon={GitCompare}
          change={`${stats.activePairs} active pairs`}
          changeType="neutral"
        />
        <StatCard
          title="Open Positions"
          value={stats.openPositions}
          icon={Activity}
          change="1 opened today"
          changeType="positive"
        />
        <StatCard
          title="Total P&L"
          value={`$${stats.totalPnL.toFixed(2)}`}
          icon={DollarSign}
          change="+12.5% from last week"
          changeType="positive"
        />
        <StatCard
          title="Win Rate"
          value={`${stats.winRate.toFixed(1)}%`}
          icon={Target}
          change="+2.3% from last month"
          changeType="positive"
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Avg Z-Score"
          value={stats.avgZScore.toFixed(2)}
          icon={BarChart3}
          change="Within normal range"
          changeType="neutral"
        />
        <StatCard
          title="Critical Alerts"
          value={stats.criticalAlerts}
          icon={AlertTriangle}
          change={stats.criticalAlerts > 0 ? "Requires attention" : "All clear"}
          changeType={stats.criticalAlerts > 0 ? "negative" : "positive"}
        />
        <StatCard
          title="Market Regime"
          value={stats.currentRegime.replace("_", " ")}
          icon={TrendingUp}
          change="Stable conditions"
          changeType="positive"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Performing Pairs */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Pairs</CardTitle>
            <CardDescription>Highest P&L pairs this period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topPairs.map((pair) => (
                <div
                  key={pair.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 font-mono font-semibold">
                      <span>{pair.symbol_1 || pair.asset_1}</span>
                      <span className="text-muted-foreground">/</span>
                      <span>{pair.symbol_2 || pair.asset_2}</span>
                    </div>
                    <RegimeBadge regime={pair.regime_consensus || "neutral"} />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        ${(pair.total_pnl || 0).toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {pair.is_cointegrated
                          ? "Cointegrated"
                          : "Not cointegrated"}
                      </div>
                    </div>
                    <div
                      className={`text-sm ${
                        (pair.latest_zscore || 0) > 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      Z: {(pair.latest_zscore || 0).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/pairs"
              className="block mt-4 text-sm text-primary hover:underline"
            >
              View all pairs →
            </Link>
          </CardContent>
        </Card>

        {/* Recent Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Alerts</CardTitle>
            <CardDescription>Latest system notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentAlerts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No recent alerts
                </div>
              ) : (
                recentAlerts.map((alert) => {
                  const severityColors = {
                    critical: "bg-red-500/10 text-red-400 border-red-500/20",
                    warning:
                      "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
                    info: "bg-blue-500/10 text-blue-400 border-blue-500/20",
                  };

                  return (
                    <div key={alert.id} className="flex items-start gap-3">
                      <Badge
                        variant="outline"
                        className={severityColors[alert.severity]}
                      >
                        {alert.severity}
                      </Badge>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{alert.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {formatDistanceToNow(new Date(alert.created_at), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                      {!alert.acknowledged && (
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                      )}
                    </div>
                  );
                })
              )}
            </div>
            <Link
              href="/alerts"
              className="block mt-4 text-sm text-primary hover:underline"
            >
              View all alerts →
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent Positions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Positions</CardTitle>
          <CardDescription>Latest trading activity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Pair
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Status
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    Entry Z
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    Exit Z
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    P&L
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentPositions.map((position) => (
                  <tr
                    key={position.id}
                    className="border-b border-border/50 hover:bg-accent/50"
                  >
                    <td className="py-3 px-4">
                      <div className="font-mono font-semibold text-sm">
                        {position.symbol_1 || position.asset_1}/
                        {position.symbol_2 || position.asset_2}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant="outline"
                        className={
                          position.is_open
                            ? "bg-green-500/10 text-green-400 border-green-500/20"
                            : "bg-gray-500/10 text-gray-400 border-gray-500/20"
                        }
                      >
                        {position.is_open ? "open" : "closed"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm">
                      {(position.entry_zscore || 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm">
                      {position.exit_zscore?.toFixed(2) || "-"}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono text-sm font-semibold ${
                        ((position.is_open
                          ? position.unrealized_pnl
                          : position.realized_pnl) || 0) >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      {position.is_open
                        ? position.unrealized_pnl
                          ? `$${position.unrealized_pnl.toFixed(2)}`
                          : "-"
                        : position.realized_pnl
                        ? `$${position.realized_pnl.toFixed(2)}`
                        : "-"}
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(position.entry_time), {
                        addSuffix: true,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Link
            href="/positions"
            className="block mt-4 text-sm text-primary hover:underline"
          >
            View all positions →
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
