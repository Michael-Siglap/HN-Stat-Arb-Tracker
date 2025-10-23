import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { mockAlerts, mockPairs } from "@/lib/mock-data"
import { BellOff, Check, X, AlertTriangle, Info } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function AlertsPage() {
  const allAlerts = mockAlerts
  const unacknowledgedAlerts = allAlerts.filter((a) => !a.acknowledged)
  const acknowledgedAlerts = allAlerts.filter((a) => a.acknowledged)
  const criticalAlerts = allAlerts.filter((a) => a.severity === "critical")
  const warningAlerts = allAlerts.filter((a) => a.severity === "warning")

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Alerts</h1>
          <p className="text-muted-foreground mt-1">Monitor and manage system alerts</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <BellOff className="w-4 h-4 mr-2" />
            Mute All
          </Button>
          <Button>
            <Check className="w-4 h-4 mr-2" />
            Acknowledge All
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allAlerts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">{unacknowledgedAlerts.length} unacknowledged</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Critical</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">{criticalAlerts.length}</div>
            <p className="text-xs text-red-400 mt-1">Requires immediate attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Warning</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">{warningAlerts.length}</div>
            <p className="text-xs text-yellow-400 mt-1">Monitor closely</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">
              {allAlerts.filter((a) => a.severity === "info").length}
            </div>
            <p className="text-xs text-blue-400 mt-1">Informational</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Alerts ({allAlerts.length})</TabsTrigger>
          <TabsTrigger value="unacknowledged">Unacknowledged ({unacknowledgedAlerts.length})</TabsTrigger>
          <TabsTrigger value="critical">Critical ({criticalAlerts.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <AlertsList alerts={allAlerts} />
        </TabsContent>

        <TabsContent value="unacknowledged" className="space-y-4">
          <AlertsList alerts={unacknowledgedAlerts} />
        </TabsContent>

        <TabsContent value="critical" className="space-y-4">
          <AlertsList alerts={criticalAlerts} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function AlertsList({ alerts }: { alerts: typeof mockAlerts }) {
  if (alerts.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">No alerts found</div>
        </CardContent>
      </Card>
    )
  }

  const severityConfig = {
    critical: {
      color: "bg-red-500/10 text-red-400 border-red-500/20",
      icon: AlertTriangle,
      iconColor: "text-red-400",
    },
    warning: {
      color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
      icon: AlertTriangle,
      iconColor: "text-yellow-400",
    },
    info: {
      color: "bg-blue-500/10 text-blue-400 border-blue-500/20",
      icon: Info,
      iconColor: "text-blue-400",
    },
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => {
        const pair = mockPairs.find((p) => p.id === alert.pair_id)
        const config = severityConfig[alert.severity]
        const Icon = config.icon

        return (
          <Card key={alert.id} className={alert.acknowledged ? "opacity-60" : ""}>
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-lg ${config.color}`}>
                  <Icon className={`w-5 h-5 ${config.iconColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className={config.color}>
                          {alert.severity}
                        </Badge>
                        <Badge variant="outline">{alert.alert_type.replace("_", " ")}</Badge>
                        {pair && (
                          <span className="font-mono text-sm font-semibold">
                            {pair.symbol_a}/{pair.symbol_b}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium mb-1">{alert.message}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Value: {alert.value.toFixed(2)}</span>
                        <span>Threshold: {alert.threshold.toFixed(2)}</span>
                        <span>{formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!alert.acknowledged && (
                        <>
                          <Button size="sm" variant="outline">
                            <Check className="w-4 h-4 mr-1" />
                            Acknowledge
                          </Button>
                          <Button size="sm" variant="ghost">
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      {alert.acknowledged && (
                        <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20">
                          <Check className="w-3 h-3 mr-1" />
                          Acknowledged
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
