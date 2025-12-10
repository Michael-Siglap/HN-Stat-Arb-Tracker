"use client";

import { RegimeBadge } from "@/components/regime-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PairWithStats } from "@/types/database";
import { TrendingDown, TrendingUp } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface PairDetailsCardProps {
  pair: PairWithStats;
}

// Generate sample time series data for now (can be replaced with real data later)
function generateSampleTimeSeriesData(days = 7) {
  const data = [];
  const now = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    data.push({
      timestamp: date.toISOString(),
      z_score: (Math.random() - 0.5) * 4,
    });
  }

  return data;
}

export function PairDetailsCard({ pair }: PairDetailsCardProps) {
  const timeSeriesData = generateSampleTimeSeriesData(7);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-mono text-xl">
              {pair.symbol_1}/{pair.symbol_2}
            </CardTitle>
            <CardDescription className="mt-1">
              {pair.total_positions || 0} positions • {pair.open_positions || 0}{" "}
              open
            </CardDescription>
          </div>
          <RegimeBadge regime={pair.current_regime} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-muted-foreground">Current Z-Score</div>
            <div className="flex items-center gap-1 mt-1">
              {(pair.last_z_score || 0) > 0 ? (
                <TrendingUp className="w-4 h-4 text-green-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
              <span className="text-lg font-bold font-mono">
                {(pair.last_z_score || 0).toFixed(2)}
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Correlation</div>
            <div className="text-lg font-bold font-mono mt-1">
              {(pair.current_correlation || 0).toFixed(3)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Hedge Ratio</div>
            <div className="text-lg font-bold font-mono mt-1">
              {(pair.hedge_ratio || 0).toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Half-Life</div>
            <div className="text-lg font-bold font-mono mt-1">
              {(pair.half_life || 0).toFixed(1)}h
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="pt-4 border-t border-border">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted-foreground">Total P&L</div>
              <div
                className={`text-lg font-bold font-mono mt-1 ${
                  (pair.total_pnl || 0) >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                ${(pair.total_pnl || 0).toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Win Rate</div>
              <div className="text-lg font-bold font-mono mt-1">
                {(pair.win_rate || 0).toFixed(0)}%
              </div>
            </div>
          </div>
        </div>

        {/* Z-Score Chart */}
        <div className="pt-4 border-t border-border">
          <div className="text-xs text-muted-foreground mb-2">
            Z-Score (7 days)
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={timeSeriesData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(value) =>
                  new Date(value).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })
                }
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
              />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--popover))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
                labelFormatter={(value) => new Date(value).toLocaleString()}
              />
              <Line
                type="monotone"
                dataKey="z_score"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={false}
              />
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
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
