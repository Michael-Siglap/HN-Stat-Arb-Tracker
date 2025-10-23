import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { PositionWithPair } from "@/types/database"
import { TrendingUp, TrendingDown, Clock, DollarSign, X } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface PositionDetailsCardProps {
  position: PositionWithPair
}

export function PositionDetailsCard({ position }: PositionDetailsCardProps) {
  const duration = position.exit_time
    ? new Date(position.exit_time).getTime() - new Date(position.entry_time).getTime()
    : Date.now() - new Date(position.entry_time).getTime()
  const hours = Math.floor(duration / (1000 * 60 * 60))
  const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-mono text-xl">
              {position.pair.symbol_a}/{position.pair.symbol_b}
            </CardTitle>
            <CardDescription className="mt-1">
              Opened {formatDistanceToNow(new Date(position.entry_time), { addSuffix: true })}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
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
            {position.status === "open" && (
              <Button variant="destructive" size="sm">
                <X className="w-4 h-4 mr-1" />
                Close
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* P&L Display */}
        <div className="p-4 rounded-lg bg-accent/50 border border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {position.status === "open" ? "Unrealized P&L" : "Realized P&L"}
              </span>
            </div>
            <div
              className={`text-2xl font-bold font-mono ${(position.pnl || 0) >= 0 ? "text-green-400" : "text-red-400"}`}
            >
              {position.pnl ? `$${position.pnl.toFixed(2)}` : "$0.00"}
            </div>
          </div>
        </div>

        {/* Entry/Exit Z-Scores */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-muted-foreground mb-1">Entry Z-Score</div>
            <div className="flex items-center gap-2">
              {position.entry_z_score > 0 ? (
                <TrendingUp className="w-4 h-4 text-green-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
              <span className="text-lg font-bold font-mono">{position.entry_z_score.toFixed(2)}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Exit Z-Score</div>
            <div className="flex items-center gap-2">
              {position.exit_z_score ? (
                <>
                  {position.exit_z_score > 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-400" />
                  )}
                  <span className="text-lg font-bold font-mono">{position.exit_z_score.toFixed(2)}</span>
                </>
              ) : (
                <span className="text-lg font-bold font-mono text-muted-foreground">-</span>
              )}
            </div>
          </div>
        </div>

        {/* Position Details */}
        <div className="pt-4 border-t border-border space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Quantity {position.pair.symbol_a}</span>
            <span className="font-mono font-semibold">{position.quantity_a}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Quantity {position.pair.symbol_b}</span>
            <span className="font-mono font-semibold">{position.quantity_b}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Entry Price {position.pair.symbol_a}</span>
            <span className="font-mono font-semibold">${position.entry_price_a.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Entry Price {position.pair.symbol_b}</span>
            <span className="font-mono font-semibold">${position.entry_price_b.toLocaleString()}</span>
          </div>
          {position.exit_price_a && position.exit_price_b && (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Exit Price {position.pair.symbol_a}</span>
                <span className="font-mono font-semibold">${position.exit_price_a.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Exit Price {position.pair.symbol_b}</span>
                <span className="font-mono font-semibold">${position.exit_price_b.toLocaleString()}</span>
              </div>
            </>
          )}
        </div>

        {/* Duration */}
        <div className="pt-4 border-t border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span>
              Duration: {hours}h {minutes}m
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
