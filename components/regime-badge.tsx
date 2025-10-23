import { Badge } from "@/components/ui/badge"
import type { MarketRegime } from "@/types/database"
import { cn } from "@/lib/utils"

interface RegimeBadgeProps {
  regime: MarketRegime
  className?: string
}

export function RegimeBadge({ regime, className }: RegimeBadgeProps) {
  const variants = {
    trending: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    mean_reverting: "bg-green-500/10 text-green-400 border-green-500/20",
    volatile: "bg-red-500/10 text-red-400 border-red-500/20",
    stable: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  }

  const labels = {
    trending: "Trending",
    mean_reverting: "Mean Reverting",
    volatile: "Volatile",
    stable: "Stable",
  }

  return (
    <Badge variant="outline" className={cn(variants[regime], className)}>
      {labels[regime]}
    </Badge>
  )
}
