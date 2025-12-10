import { PositionDetailsCard } from "@/components/position-details-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getRecentPositions } from "@/lib/data-service";
import { TrendingDown, TrendingUp } from "lucide-react";

export default async function PositionsPage() {
  const allPositions = await getRecentPositions(50);
  const openPositions = allPositions.filter((p) => p.is_open === true);
  const closedPositions = allPositions.filter((p) => p.is_open === false);

  const totalPnL = allPositions.reduce(
    (sum, p) => sum + (p.realized_pnl || 0) + (p.unrealized_pnl || 0),
    0
  );
  const openPnL = openPositions.reduce(
    (sum, p) => sum + (p.unrealized_pnl || 0),
    0
  );
  const closedPnL = closedPositions.reduce(
    (sum, p) => sum + (p.realized_pnl || 0),
    0
  );
  const winningPositions = closedPositions.filter(
    (p) => (p.realized_pnl || 0) > 0
  );
  const winRate =
    closedPositions.length > 0
      ? (winningPositions.length / closedPositions.length) * 100
      : 0;

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Positions Monitor
          </h1>
          <p className="text-muted-foreground mt-1">
            Track and manage all trading positions
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Positions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allPositions.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {openPositions.length} currently open
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total P&L
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                totalPnL >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              ${totalPnL.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">All time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Open P&L
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                openPnL >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              ${openPnL.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Unrealized</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Closed P&L
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                closedPnL >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              ${closedPnL.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Realized</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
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
      </div>

      {/* Positions Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">
            All Positions ({allPositions.length})
          </TabsTrigger>
          <TabsTrigger value="open">Open ({openPositions.length})</TabsTrigger>
          <TabsTrigger value="closed">
            Closed ({closedPositions.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Positions</CardTitle>
              <CardDescription>Complete position history</CardDescription>
            </CardHeader>
            <CardContent>
              <PositionsTable positions={allPositions} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="open" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Open Positions</CardTitle>
              <CardDescription>
                Currently active positions with unrealized P&L
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PositionsTable positions={openPositions} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="closed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Closed Positions</CardTitle>
              <CardDescription>
                Historical positions with realized P&L
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PositionsTable positions={closedPositions} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Detailed Position Cards */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold">Open Position Details</h2>
        <div className="grid gap-6 lg:grid-cols-2">
          {openPositions.map((position) => (
            <PositionDetailsCard key={position.id} position={position} />
          ))}
        </div>
      </div>
    </div>
  );
}

function PositionsTable({ positions }: { positions: any[] }) {
  if (positions.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No positions found
      </div>
    );
  }

  return (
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
              Qty A
            </th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
              Qty B
            </th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
              Entry Price A
            </th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
              Entry Price B
            </th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
              P&L
            </th>
            <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">
              Duration
            </th>
          </tr>
        </thead>
        <tbody>
          {positions.map((position) => {
            const duration = position.exit_time
              ? new Date(position.exit_time).getTime() -
                new Date(position.entry_time).getTime()
              : Date.now() - new Date(position.entry_time).getTime();
            const hours = Math.floor(duration / (1000 * 60 * 60));
            const pnl = position.is_open
              ? position.unrealized_pnl || 0
              : position.realized_pnl || 0;

            return (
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
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {(position.entry_zscore || 0) > 0 ? (
                      <TrendingUp className="w-3 h-3 text-green-400" />
                    ) : (
                      <TrendingDown className="w-3 h-3 text-red-400" />
                    )}
                    <span className="font-mono text-sm">
                      {(position.entry_zscore || 0).toFixed(2)}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4 text-right font-mono text-sm">
                  {position.exit_zscore?.toFixed(2) || "-"}
                </td>
                <td className="py-3 px-4 text-right font-mono text-sm">
                  {position.quantity_1 || 0}
                </td>
                <td className="py-3 px-4 text-right font-mono text-sm">
                  {position.quantity_2 || 0}
                </td>
                <td className="py-3 px-4 text-right font-mono text-sm">
                  ${(position.entry_price_1 || 0).toLocaleString()}
                </td>
                <td className="py-3 px-4 text-right font-mono text-sm">
                  ${(position.entry_price_2 || 0).toLocaleString()}
                </td>
                <td
                  className={`py-3 px-4 text-right font-mono text-sm font-semibold ${
                    pnl >= 0 ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {pnl !== 0 ? `$${pnl.toFixed(2)}` : "-"}
                </td>
                <td className="py-3 px-4 text-right text-sm text-muted-foreground">
                  {hours}h
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
