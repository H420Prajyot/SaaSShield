import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface ChartsSectionProps {
  organizationId: string;
}

export function ChartsSection({ organizationId }: ChartsSectionProps) {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ["/api/organizations", organizationId, "metrics"],
    enabled: !!organizationId,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[...Array(2)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[...Array(4)].map((_, j) => (
                  <div key={j} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Skeleton className="w-4 h-4 rounded-full" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Skeleton className="w-32 h-2 rounded-full" />
                      <Skeleton className="h-4 w-6" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-muted-foreground">
              Failed to load chart data
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const severityColors = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-blue-500",
    info: "bg-gray-500"
  };

  const getTotalFindings = () => {
    return metrics.severityDistribution.reduce((sum, item) => sum + item.count, 0);
  };

  const getPercentageWidth = (count: number) => {
    const total = getTotalFindings();
    return total > 0 ? (count / total) * 100 : 0;
  };

  const getRemediationProgress = () => {
    const total = metrics.totalFindings;
    return total > 0 ? (metrics.remediatedFindings / total) * 100 : 0;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" data-testid="charts-section">
      {/* Severity Distribution Chart */}
      <Card data-testid="severity-distribution-chart">
        <CardHeader>
          <CardTitle>Findings by Severity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {metrics.severityDistribution.map((item) => (
              <div key={item.severity} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-4 h-4 rounded-full ${severityColors[item.severity as keyof typeof severityColors]}`}></div>
                  <span className="text-sm text-foreground capitalize">{item.severity}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-32 bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${severityColors[item.severity as keyof typeof severityColors]}`}
                      style={{ width: `${getPercentageWidth(item.count)}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-foreground w-6 text-right" data-testid={`severity-${item.severity}-count`}>
                    {item.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      
      {/* Remediation Progress */}
      <Card data-testid="remediation-progress-chart">
        <CardHeader>
          <CardTitle>Remediation Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Overall Progress</span>
              <span className="font-medium text-foreground" data-testid="overall-progress-percentage">
                {Math.round(getRemediationProgress())}%
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${getRemediationProgress()}%` }}
              ></div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-2xl font-bold text-green-600" data-testid="completed-count">
                  {metrics.remediatedFindings}
                </p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-2xl font-bold text-yellow-600" data-testid="pending-count">
                  {metrics.totalFindings - metrics.remediatedFindings}
                </p>
                <p className="text-sm text-muted-foreground">In Progress</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
