import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PositionWithPair } from "@/types/database";
import { formatDistanceToNow } from "date-fns";
import { Clock, DollarSign, TrendingDown, TrendingUp, X } from "lucide-react";

interface PositionDetailsCardProps {
  position: PositionWithPair;
}

export function PositionDetailsCard({ position }: PositionDetailsCardProps) {
  const duration = position.exit_time
    ? new Date(position.exit_time).getTime() -
      new Date(position.entry_time).getTime()
    : Date.now() - new Date(position.entry_time).getTime();
  const hours = Math.floor(duration / (1000 * 60 * 60));
  const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));

  // Use correct column names from schema
  const symbol1 = position.symbol_1;
  const symbol2 = position.symbol_2;
  const isOpen = position.is_open;
  const pnl = isOpen
    ? position.unrealized_pnl || 0
    : position.realized_pnl || 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-mono text-xl">
              {symbol1}/{symbol2}
            </CardTitle>
            <CardDescription className="mt-1">
              Opened{" "}
              {formatDistanceToNow(new Date(position.entry_time), {
                addSuffix: true,
              })}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={
                isOpen
                  ? "bg-green-500/10 text-green-400 border-green-500/20"
                  : "bg-gray-500/10 text-gray-400 border-gray-500/20"
              }
            >
              {isOpen ? "open" : "closed"}
            </Badge>
            {isOpen && (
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
                {isOpen ? "Unrealized P&L" : "Realized P&L"}
              </span>
            </div>
            <div
              className={`text-2xl font-bold font-mono ${
                pnl >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              ${pnl.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Entry/Exit Z-Scores */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-muted-foreground mb-1">
              Entry Z-Score
            </div>
            <div className="flex items-center gap-2">
              {(position.entry_zscore || 0) > 0 ? (
                <TrendingUp className="w-4 h-4 text-green-400" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-400" />
              )}
              <span className="text-lg font-bold font-mono">
                {(position.entry_zscore || 0).toFixed(2)}
              </span>
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">
              Exit Z-Score
            </div>
            <div className="flex items-center gap-2">
              {position.exit_zscore ? (
                <>
                  {position.exit_zscore > 0 ? (
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-400" />
                  )}
                  <span className="text-lg font-bold font-mono">
                    {position.exit_zscore.toFixed(2)}
                  </span>
                </>
              ) : (
                <span className="text-lg font-bold font-mono text-muted-foreground">
                  -
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Position Details */}
        <div className="pt-4 border-t border-border space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Quantity {symbol1}</span>
            <span className="font-mono font-semibold">
              {position.quantity_1}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Quantity {symbol2}</span>
            <span className="font-mono font-semibold">
              {position.quantity_2}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Entry Price {symbol1}</span>
            <span className="font-mono font-semibold">
              ${(position.entry_price_1 || 0).toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Entry Price {symbol2}</span>
            <span className="font-mono font-semibold">
              ${(position.entry_price_2 || 0).toLocaleString()}
            </span>
          </div>
          {position.exit_price_1 && position.exit_price_2 && (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Exit Price {symbol1}
                </span>
                <span className="font-mono font-semibold">
                  ${position.exit_price_1.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Exit Price {symbol2}
                </span>
                <span className="font-mono font-semibold">
                  ${position.exit_price_2.toLocaleString()}
                </span>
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
  );
}
