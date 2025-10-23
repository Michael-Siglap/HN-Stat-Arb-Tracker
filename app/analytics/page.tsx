import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { mockPairsWithStats, mockPositions, generateTimeSeriesData } from "@/lib/mock-data"
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"
import { TrendingUp, DollarSign, Target, Activity } from "lucide-react"

export default function AnalyticsPage() {
  const timeSeriesData = generateTimeSeriesData(30)
  const pairs = mockPairsWithStats
  const positions = mockPositions

  // Calculate analytics metrics
  const totalPnL = positions.reduce((sum, p) => sum + (p.pnl || 0), 0)
  const closedPositions = positions.filter((p) => p.status === "closed")
  const winningPositions = closedPositions.filter((p) => (p.pnl || 0) > 0)
  const winRate = closedPositions.length > 0 ? (winningPositions.length / closedPositions.length) * 100 : 0

  // Regime distribution
  const regimeData = [
    {
      name: "Mean Reverting",
      value: pairs.filter((p) => p.current_regime === "mean_reverting").length,
      color: "#4ade80",
    },
    { name: "Trending", value: pairs.filter((p) => p.current_regime === "trending").length, color: "#60a5fa" },
    { name: "Volatile", value: pairs.filter((p) => p.current_regime === "volatile").length, color: "#f87171" },
    { name: "Stable", value: pairs.filter((p) => p.current_regime === "stable").length, color: "#facc15" },
  ]

  // P&L by pair
  const pnlByPair = pairs.map((pair) => ({
    name: `${pair.symbol_a}/${pair.symbol_b}`,
    pnl: pair.total_pnl,
    positions: pair.total_positions,
  }))

  // Cumulative P&L over time
  const cumulativePnL = timeSeriesData.map((item, index) => ({
    ...item,
    cumulative: timeSeriesData.slice(0, index + 1).reduce((sum, d) => sum + d.pnl, 0),
  }))

  // Win/Loss distribution
  const winLossData = [
    { name: "Wins", value: winningPositions.length, color: "#4ade80" },
    { name: "Losses", value: closedPositions.length - winningPositions.length, color: "#f87171" },
  ]

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground mt-1">Advanced performance metrics and insights</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Total P&L
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
              ${totalPnL.toFixed(2)}
            </div>
            <p className="text-xs text-green-400 mt-1">+18.5% this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Target className="w-4 h-4" />
              Win Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{winRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {winningPositions.length}/{closedPositions.length} wins
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Avg Position Size
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$12,450</div>
            <p className="text-xs text-muted-foreground mt-1">Per position</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Sharpe Ratio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.34</div>
            <p className="text-xs text-green-400 mt-1">Excellent risk-adjusted return</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics Tabs */}
      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="pairs">Pair Analysis</TabsTrigger>
          <TabsTrigger value="regime">Regime Analysis</TabsTrigger>
          <TabsTrigger value="risk">Risk Metrics</TabsTrigger>
        </TabsList>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Cumulative P&L */}
            <Card>
              <CardHeader>
                <CardTitle>Cumulative P&L</CardTitle>
                <CardDescription>30-day cumulative profit and loss</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={cumulativePnL}>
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
                    <Area
                      type="monotone"
                      dataKey="cumulative"
                      stroke="hsl(var(--primary))"
                      fill="hsl(var(--primary))"
                      fillOpacity={0.2}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Win/Loss Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Win/Loss Distribution</CardTitle>
                <CardDescription>Closed position outcomes</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={winLossData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {winLossData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Daily P&L */}
          <Card>
            <CardHeader>
              <CardTitle>Daily P&L</CardTitle>
              <CardDescription>Daily profit and loss over the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={timeSeriesData}>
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
                  <Bar dataKey="pnl" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pair Analysis Tab */}
        <TabsContent value="pairs" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* P&L by Pair */}
            <Card>
              <CardHeader>
                <CardTitle>P&L by Pair</CardTitle>
                <CardDescription>Total profit/loss for each trading pair</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={pnlByPair} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      width={80}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                    />
                    <Bar dataKey="pnl" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Correlation Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Correlation Distribution</CardTitle>
                <CardDescription>Current correlation coefficients across pairs</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={pairs.map((p) => ({
                      name: `${p.symbol_a}/${p.symbol_b}`,
                      correlation: p.current_correlation,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis domain={[0.7, 1]} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                    />
                    <Bar dataKey="correlation" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Pair Performance Table */}
          <Card>
            <CardHeader>
              <CardTitle>Pair Performance Summary</CardTitle>
              <CardDescription>Detailed statistics for each trading pair</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Pair</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Total P&L</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Win Rate</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Positions</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Avg P&L</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Correlation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pairs.map((pair) => (
                      <tr key={pair.id} className="border-b border-border/50 hover:bg-accent/50">
                        <td className="py-3 px-4 font-mono font-semibold">
                          {pair.symbol_a}/{pair.symbol_b}
                        </td>
                        <td
                          className={`py-3 px-4 text-right font-mono font-semibold ${
                            pair.total_pnl >= 0 ? "text-green-400" : "text-red-400"
                          }`}
                        >
                          ${pair.total_pnl.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono">{pair.win_rate.toFixed(1)}%</td>
                        <td className="py-3 px-4 text-right font-mono">{pair.total_positions}</td>
                        <td className="py-3 px-4 text-right font-mono">
                          ${(pair.total_pnl / pair.total_positions).toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono">{pair.current_correlation.toFixed(3)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Regime Analysis Tab */}
        <TabsContent value="regime" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Regime Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Market Regime Distribution</CardTitle>
                <CardDescription>Current regime classification across pairs</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={regimeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {regimeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "6px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Regime Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Performance by Regime</CardTitle>
                <CardDescription>Average P&L in different market conditions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {regimeData.map((regime) => {
                    const regimePairs = pairs.filter(
                      (p) => p.current_regime === regime.name.toLowerCase().replace(" ", "_"),
                    )
                    const avgPnL = regimePairs.reduce((sum, p) => sum + p.total_pnl, 0) / (regimePairs.length || 1)

                    return (
                      <div key={regime.name} className="flex items-center justify-between p-3 rounded-lg bg-accent/50">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: regime.color }} />
                          <span className="font-medium">{regime.name}</span>
                        </div>
                        <div className="text-right">
                          <div className={`font-mono font-semibold ${avgPnL >= 0 ? "text-green-400" : "text-red-400"}`}>
                            ${avgPnL.toFixed(2)}
                          </div>
                          <div className="text-xs text-muted-foreground">{regime.value} pairs</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Risk Metrics Tab */}
        <TabsContent value="risk" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Max Drawdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-400">-8.5%</div>
                <p className="text-xs text-muted-foreground mt-1">Peak to trough decline</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Volatility</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12.3%</div>
                <p className="text-xs text-muted-foreground mt-1">Annualized standard deviation</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Value at Risk (95%)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$1,245</div>
                <p className="text-xs text-muted-foreground mt-1">Daily VaR</p>
              </CardContent>
            </Card>
          </div>

          {/* Z-Score Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Z-Score Distribution</CardTitle>
              <CardDescription>Historical z-score frequency across all pairs</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={[
                    { range: "< -2", count: 8 },
                    { range: "-2 to -1", count: 15 },
                    { range: "-1 to 0", count: 32 },
                    { range: "0 to 1", count: 35 },
                    { range: "1 to 2", count: 18 },
                    { range: "> 2", count: 12 },
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="range" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "6px",
                    }}
                  />
                  <Bar dataKey="count" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
