import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RegimeBadge } from "@/components/regime-badge"
import { mockPairsWithStats, mockPositions, mockCorrelations, generateTimeSeriesData } from "@/lib/mock-data"
import { ArrowLeft, TrendingUp, TrendingDown } from "lucide-react"
import Link from "next/link"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import { formatDistanceToNow } from "date-fns"

export default function PairDetailPage({ params }: { params: { id: string } }) {
  const pair = mockPairsWithStats.find((p) => p.id === params.id)
  const positions = mockPositions.filter((p) => p.pair_id === params.id)
  const correlations = mockCorrelations.filter((c) => c.pair_id === params.id)
  const timeSeriesData = generateTimeSeriesData(30)

  if (!pair) {
    return <div className="container mx-auto p-6">Pair not found</div>
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/pairs">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight font-mono">
            {pair.symbol_a}/{pair.symbol_b}
          </h1>
          <p className="text-muted-foreground mt-1">Detailed pair analysis and statistics</p>
        </div>
        <RegimeBadge regime={pair.current_regime} />
        <Badge
          variant="outline"
          className={
            pair.is_active
              ? "bg-green-500/10 text-green-400 border-green-500/20"
              : "bg-gray-500/10 text-gray-400 border-gray-500/20"
          }
        >
          {pair.is_active ? "Active" : "Inactive"}
        </Badge>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Current Z-Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {pair.last_z_score > 0 ? (
                <TrendingUp className="w-5 h-5 text-green-400" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-400" />
              )}
              <span className="text-2xl font-bold font-mono">{pair.last_z_score.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Correlation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{pair.current_correlation.toFixed(3)}</div>
            <p className="text-xs text-green-400 mt-1">Strong cointegration</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hedge Ratio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{pair.hedge_ratio.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">1:{pair.hedge_ratio.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Half-Life</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{pair.half_life.toFixed(1)}h</div>
            <p className="text-xs text-muted-foreground mt-1">Mean reversion time</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Z-Score Time Series */}
        <Card>
          <CardHeader>
            <CardTitle>Z-Score History</CardTitle>
            <CardDescription>30-day z-score evolution with entry thresholds</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="timestamp"
                  tickFormatter={(value) =>
                    new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" })
                  }
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                />
                <Line type="monotone" dataKey="z_score" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                <Line
                  type="monotone"
                  dataKey={() => 2}
                  stroke="hsl(var(--destructive))"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey={() => -2}
                  stroke="hsl(var(--destructive))"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey={() => 0}
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth={1}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Correlation Time Series */}
        <Card>
          <CardHeader>
            <CardTitle>Correlation History</CardTitle>
            <CardDescription>30-day rolling correlation coefficient</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="timestamp"
                  tickFormatter={(value) =>
                    new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" })
                  }
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis domain={[0.7, 1]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "6px",
                  }}
                />
                <Line type="monotone" dataKey="correlation" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} />
                <Line
                  type="monotone"
                  dataKey={() => 0.85}
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Performance Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total P&L</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold font-mono ${pair.total_pnl >= 0 ? "text-green-400" : "text-red-400"}`}>
              ${pair.total_pnl.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{pair.total_positions} total positions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Win Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{pair.win_rate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {Math.round((pair.win_rate / 100) * positions.filter((p) => p.status === "closed").length)} winning trades
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Holding Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">{pair.avg_holding_time.toFixed(1)}h</div>
            <p className="text-xs text-muted-foreground mt-1">Mean position duration</p>
          </CardContent>
        </Card>
      </div>

      {/* Positions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Position History</CardTitle>
          <CardDescription>All positions for this pair</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Entry Z</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Exit Z</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Quantity A</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Quantity B</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">P&L</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Entry Time</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((position) => (
                  <tr key={position.id} className="border-b border-border/50 hover:bg-accent/50">
                    <td className="py-3 px-4">
                      <Badge
                        variant="outline"
                        className={
                          position.status === "open"
                            ? "bg-green-500/10 text-green-400 border-green-500/20"
                            : "bg-gray-500/10 text-gray-400 border-gray-500/20"
                        }
                      >
                        {position.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm">{position.entry_z_score.toFixed(2)}</td>
                    <td className="py-3 px-4 text-right font-mono text-sm">
                      {position.exit_z_score?.toFixed(2) || "-"}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm">{position.quantity_a}</td>
                    <td className="py-3 px-4 text-right font-mono text-sm">{position.quantity_b}</td>
                    <td
                      className={`py-3 px-4 text-right font-mono text-sm font-semibold ${
                        (position.pnl || 0) >= 0 ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      {position.pnl ? `$${position.pnl.toFixed(2)}` : "-"}
                    </td>
                    <td className="py-3 px-4 text-right text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(position.entry_time), { addSuffix: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
