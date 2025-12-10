import { RegimeBadge } from "@/components/regime-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAllPairs } from "@/lib/data-service";
import { Activity, BarChart3, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";

export default async function PairsPage() {
  const pairs = await getAllPairs();

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Pairs Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Monitor and manage trading pairs
          </p>
        </div>
        <Button>
          <Activity className="w-4 h-4 mr-2" />
          Add New Pair
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Pairs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pairs.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {pairs.filter((p) => p.is_active).length} active
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Correlation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {pairs.length > 0
                ? (
                    pairs.reduce((sum, p) => sum + (p.correlation || 0), 0) /
                    pairs.length
                  ).toFixed(3)
                : "0.000"}
            </div>
            <p className="text-xs text-green-400 mt-1">Strong cointegration</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Positions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {pairs.reduce(
                (sum, p) =>
                  sum + (p.closed_positions || 0) + (p.open_positions || 0),
                0
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {pairs.reduce((sum, p) => sum + (p.open_positions || 0), 0)}{" "}
              currently open
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Combined P&L
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-400">
              $
              {pairs.reduce((sum, p) => sum + (p.total_pnl || 0), 0).toFixed(2)}
            </div>
            <p className="text-xs text-green-400 mt-1">+15.2% this month</p>
          </CardContent>
        </Card>
      </div>

      {/* Pairs Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Trading Pairs</CardTitle>
          <CardDescription>
            Overview of all monitored pairs and their statistics
          </CardDescription>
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
                    Z-Score
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    Correlation
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    Hedge Ratio
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    Half-Life
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                    Regime
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    P&L
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    Win Rate
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {pairs.map((pair) => (
                  <tr
                    key={pair.id}
                    className="border-b border-border/50 hover:bg-accent/50"
                  >
                    <td className="py-3 px-4">
                      <div className="font-mono font-semibold">
                        {pair.symbol_1}/{pair.symbol_2}
                      </div>
                    </td>
                    <td className="py-3 px-4">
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
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {(pair.latest_zscore || 0) > 0 ? (
                          <TrendingUp className="w-3 h-3 text-green-400" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-red-400" />
                        )}
                        <span
                          className={`font-mono text-sm ${
                            Math.abs(pair.latest_zscore || 0) > 2
                              ? "font-bold text-yellow-400"
                              : ""
                          }`}
                        >
                          {(pair.latest_zscore || 0).toFixed(2)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm">
                      {(pair.correlation || 0).toFixed(3)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm">
                      {(pair.hedge_ratio || 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm">
                      {(pair.half_life || 0).toFixed(1)}h
                    </td>
                    <td className="py-3 px-4">
                      <RegimeBadge regime="stable" />
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono text-sm font-semibold ${
                        (pair.total_pnl || 0) >= 0
                          ? "text-green-400"
                          : "text-red-400"
                      }`}
                    >
                      ${(pair.total_pnl || 0).toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-sm">
                      0%
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link href={`/pairs/${pair.id}`}>
                        <Button variant="ghost" size="sm">
                          <BarChart3 className="w-4 h-4" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Note: Detailed pair cards require updated data mapping */}
      {/* 
      <div className="grid gap-6 lg:grid-cols-2">
        {pairs.slice(0, 2).map((pair) => (
          <PairDetailsCard key={pair.id} pair={pair} />
        ))}
      </div>
      */}
    </div>
  );
}
