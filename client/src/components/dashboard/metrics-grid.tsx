import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, Search, CheckCircle, Server } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface MetricsGridProps {
  organizationId: string;
}

export function MetricsGrid({ organizationId }: MetricsGridProps) {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ["/api/organizations", organizationId, "metrics"],
    enabled: !!organizationId,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="metrics-grid-loading">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-16" />
                </div>
                <Skeleton className="h-12 w-12 rounded-full" />
              </div>
              <div className="mt-4">
                <Skeleton className="h-4 w-32" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-muted-foreground">
              Failed to load metrics
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const criticalChange = "+1"; // This would come from historical data
  const totalChange = "-2";
  const remediatedChange = "+5";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="metrics-grid">
      {/* Critical Findings Card */}
      <Card data-testid="metric-critical-findings">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Critical Findings</p>
              <p className="text-2xl font-bold text-destructive" data-testid="critical-count">
                {metrics.criticalFindings}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-red-600 font-medium">{criticalChange}</span>
            <span className="text-muted-foreground ml-1">from last week</span>
          </div>
        </CardContent>
      </Card>
      
      {/* Total Findings Card */}
      <Card data-testid="metric-total-findings">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Findings</p>
              <p className="text-2xl font-bold text-foreground" data-testid="total-count">
                {metrics.totalFindings}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Search className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">{totalChange}</span>
            <span className="text-muted-foreground ml-1">from last week</span>
          </div>
        </CardContent>
      </Card>
      
      {/* Remediated Card */}
      <Card data-testid="metric-remediated">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Remediated</p>
              <p className="text-2xl font-bold text-green-600" data-testid="remediated-count">
                {metrics.remediatedFindings}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-600 font-medium">{remediatedChange}</span>
            <span className="text-muted-foreground ml-1">from last week</span>
          </div>
        </CardContent>
      </Card>
      
      {/* Assets Scanned Card */}
      <Card data-testid="metric-assets-scanned">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Assets Scanned</p>
              <p className="text-2xl font-bold text-foreground" data-testid="assets-scanned-count">
                {metrics.assetsScanned}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Server className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-muted-foreground">of</span>
            <span className="text-foreground font-medium ml-1" data-testid="total-assets-count">
              {metrics.totalAssets}
            </span>
            <span className="text-muted-foreground ml-1">total assets</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
