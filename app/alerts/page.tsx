import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getRecentAlerts } from "@/lib/data-service";
import { BellOff, Check } from "lucide-react";

// Since alerts are not yet implemented, we'll show empty state
export default async function AlertsPage() {
  const allAlerts = await getRecentAlerts(100); // Returns [] for now

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Alerts</h1>
          <p className="text-muted-foreground mt-1">
            Monitor and manage system alerts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" disabled>
            <BellOff className="w-4 h-4 mr-2" />
            Mute All
          </Button>
          <Button disabled>
            <Check className="w-4 h-4 mr-2" />
            Acknowledge All
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground mt-1">
              0 unacknowledged
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Critical
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">0</div>
            <p className="text-xs text-red-400 mt-1">
              Requires immediate attention
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Warning
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-400">0</div>
            <p className="text-xs text-yellow-400 mt-1">Monitor closely</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Info
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-400">0</div>
            <p className="text-xs text-blue-400 mt-1">Informational</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Alerts (0)</TabsTrigger>
          <TabsTrigger value="unacknowledged">Unacknowledged (0)</TabsTrigger>
          <TabsTrigger value="critical">Critical (0)</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <EmptyAlertsMessage />
        </TabsContent>

        <TabsContent value="unacknowledged" className="space-y-4">
          <EmptyAlertsMessage />
        </TabsContent>

        <TabsContent value="critical" className="space-y-4">
          <EmptyAlertsMessage />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EmptyAlertsMessage() {
  return (
    <Card>
      <CardContent className="py-12">
        <div className="text-center">
          <BellOff className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No alerts</h3>
          <p className="text-gray-500">
            Alerts system is not yet implemented. Real-time alerts will appear
            here when activated.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
