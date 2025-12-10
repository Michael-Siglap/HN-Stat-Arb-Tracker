"use client";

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
import { getAllPairsClient } from "@/lib/data-service-client";
import { formatDistanceToNow } from "date-fns";
import { Activity, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Line, LineChart, ResponsiveContainer } from "recharts";

export default function LiveMonitorPage() {
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [isLive, setIsLive] = useState(false); // Changed to false since real-time isn't implemented
  const [pairs, setPairs] = useState<any[]>([]);

  // Simulate data fetching - in real implementation this would be real-time
  useEffect(() => {
    const fetchPairs = async () => {
      try {
        const pairsData = await getAllPairsClient();
        setPairs(pairsData);
      } catch (error) {
        console.error("Failed to fetch pairs:", error);
      }
    };

    fetchPairs();
  }, []);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Activity className="w-8 h-8 text-primary" />
            Live Monitor
          </h1>
          <p className="text-muted-foreground mt-1">
            Real-time z-score and correlation tracking
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isLive ? "bg-green-400 animate-pulse" : "bg-gray-400"
              }`}
            />
            <span className="text-sm text-muted-foreground">
              {isLive ? "Live" : "Paused"} • Updated{" "}
              {lastUpdate.toLocaleTimeString()}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsLive(!isLive)}
          >
            <RefreshCw
              className={`w-4 h-4 mr-2 ${isLive ? "animate-spin" : ""}`}
            />
            {isLive ? "Pause" : "Resume"}
          </Button>
        </div>
      </div>

      {/* Live Z-Score Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {pairs.map((pair) => {
          const isExtreme = Math.abs(pair.latest_zscore || 0) > 2;
          const isEntry = Math.abs(pair.latest_zscore || 0) > 1.5;

          return (
            <Card
              key={pair.id}
              className={
                isExtreme ? "border-red-500/50 shadow-lg shadow-red-500/10" : ""
              }
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-mono text-lg">
                    {pair.symbol_1}/{pair.symbol_2}
                  </CardTitle>
                  <RegimeBadge regime={pair.regime || "stable"} />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Z-Score Display */}
                <div className="flex items-center justify-between p-4 rounded-lg bg-accent/50">
                  <div className="flex items-center gap-2">
                    {(pair.latest_zscore || 0) > 0 ? (
                      <TrendingUp className="w-5 h-5 text-green-400" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-red-400" />
                    )}
                    <span className="text-sm text-muted-foreground">
                      Z-Score
                    </span>
                  </div>
                  <div
                    className={`text-2xl font-bold font-mono ${
                      isExtreme
                        ? "text-red-400 animate-pulse"
                        : isEntry
                        ? "text-yellow-400"
                        : ""
                    }`}
                  >
                    {(pair.latest_zscore || 0).toFixed(2)}
                  </div>
                </div>

                {/* Entry Signal */}
                {isEntry && (
                  <Badge
                    variant="outline"
                    className={
                      isExtreme
                        ? "w-full justify-center bg-red-500/10 text-red-400 border-red-500/20"
                        : "w-full justify-center bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                    }
                  >
                    {isExtreme ? "CRITICAL - Entry Signal" : "Entry Signal"}
                  </Badge>
                )}

                {/* Key Metrics */}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-muted-foreground">
                      Correlation
                    </div>
                    <div className="font-mono font-semibold mt-1">
                      {(pair.correlation || 0).toFixed(3)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      Hedge Ratio
                    </div>
                    <div className="font-mono font-semibold mt-1">
                      {(pair.hedge_ratio || 0).toFixed(2)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      Half-Life
                    </div>
                    <div className="font-mono font-semibold mt-1">
                      {(pair.half_life || 0).toFixed(1)}h
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">
                      Open Positions
                    </div>
                    <div className="font-mono font-semibold mt-1">
                      {pair.open_positions}
                    </div>
                  </div>
                </div>

                {/* Mini Chart */}
                <div className="pt-2">
                  <ResponsiveContainer width="100%" height={80}>
                    <LineChart data={[]}>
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
        })}
      </div>

      {/* Live Feed */}
      <Card>
        <CardHeader>
          <CardTitle>Live Activity Feed</CardTitle>
          <CardDescription>Real-time updates and events</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <LiveFeedItem
              time={new Date(Date.now() - 30000)}
              message="BTC/ETH z-score crossed -2.0 threshold"
              type="critical"
            />
            <LiveFeedItem
              time={new Date(Date.now() - 120000)}
              message="SOL/AVAX position opened at z-score 2.1"
              type="info"
            />
            <LiveFeedItem
              time={new Date(Date.now() - 180000)}
              message="MATIC/LINK correlation dropped to 0.82"
              type="warning"
            />
            <LiveFeedItem
              time={new Date(Date.now() - 240000)}
              message="Market regime changed to mean_reverting"
              type="info"
            />
            <LiveFeedItem
              time={new Date(Date.now() - 300000)}
              message="BTC/ETH position closed with P&L: $1,250.50"
              type="success"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LiveFeedItem({
  time,
  message,
  type,
}: {
  time: Date;
  message: string;
  type: string;
}) {
  const typeConfig = {
    critical: "bg-red-500/10 border-l-red-500",
    warning: "bg-yellow-500/10 border-l-yellow-500",
    info: "bg-blue-500/10 border-l-blue-500",
    success: "bg-green-500/10 border-l-green-500",
  };

  return (
    <div
      className={`p-3 rounded-lg border-l-4 ${
        typeConfig[type as keyof typeof typeConfig]
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">{message}</p>
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(time, { addSuffix: true })}
        </span>
      </div>
    </div>
  );
}
