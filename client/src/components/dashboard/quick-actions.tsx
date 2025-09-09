import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FileText, Download, Upload, MessageSquare } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

interface QuickActionsProps {
  organizationId: string;
}

export function QuickActions({ organizationId }: QuickActionsProps) {
  const { data: assets, isLoading: assetsLoading } = useQuery({
    queryKey: ["/api/organizations", organizationId, "assets"],
    enabled: !!organizationId,
  });

  // Mock recent activity data - in real app this would come from API
  const recentActivity = [
    {
      id: "1",
      type: "comment",
      author: { firstName: "Sarah", lastName: "Johnson", initials: "SJ" },
      action: "commented on",
      target: "SQL Injection",
      timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    },
    {
      id: "2", 
      type: "evidence",
      author: { firstName: "Mike", lastName: "Johnson", initials: "MJ" },
      action: "uploaded evidence for",
      target: "XSS Finding",
      timestamp: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
    },
  ];

  const getAssetHealthCounts = () => {
    if (!assets) return { secure: 0, atRisk: 0, critical: 0 };

    // This is simplified - in real app would check findings per asset
    const total = assets.length;
    const secure = Math.floor(total * 0.7);
    const atRisk = Math.floor(total * 0.2);
    const critical = total - secure - atRisk;

    return { secure, atRisk, critical };
  };

  const assetHealth = getAssetHealthCounts();

  if (assetsLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[...Array(3)].map((_, j) => (
                  <div key={j} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Skeleton className="w-2 h-2 rounded-full" />
                      <Skeleton className="h-4 w-16" />
                    </div>
                    <Skeleton className="h-4 w-6" />
                  </div>
                ))}
              </div>
              <Skeleton className="w-full h-10 mt-4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="quick-actions">
      {/* Asset Health */}
      <Card data-testid="asset-health-card">
        <CardHeader>
          <CardTitle>Asset Health</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-foreground">Secure</span>
              </div>
              <span className="text-sm font-medium text-foreground" data-testid="secure-assets-count">
                {assetHealth.secure}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-sm text-foreground">At Risk</span>
              </div>
              <span className="text-sm font-medium text-foreground" data-testid="at-risk-assets-count">
                {assetHealth.atRisk}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span className="text-sm text-foreground">Critical</span>
              </div>
              <span className="text-sm font-medium text-foreground" data-testid="critical-assets-count">
                {assetHealth.critical}
              </span>
            </div>
          </div>
          <Button className="w-full mt-4" data-testid="view-asset-inventory">
            View Asset Inventory
          </Button>
        </CardContent>
      </Card>
      
      {/* Recent Activity */}
      <Card data-testid="recent-activity-card">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3" data-testid={`activity-${activity.id}`}>
                <Avatar className="h-6 w-6 flex-shrink-0">
                  <AvatarFallback className="bg-blue-100 text-blue-800 text-xs">
                    {activity.author.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{activity.author.firstName} {activity.author.lastName}</span>
                    <span className="text-muted-foreground"> {activity.action} </span>
                    <span className="font-medium">{activity.target}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <Button variant="secondary" className="w-full mt-4" data-testid="view-all-activity">
            View All Activity
          </Button>
        </CardContent>
      </Card>
      
      {/* Export Reports */}
      <Card data-testid="export-reports-card">
        <CardHeader>
          <CardTitle>Export Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Button 
              variant="outline" 
              className="w-full justify-between"
              data-testid="export-executive-summary"
            >
              <div className="flex items-center space-x-3">
                <FileText className="h-4 w-4 text-red-500" />
                <span className="text-sm font-medium">Executive Summary</span>
              </div>
              <Download className="h-4 w-4 text-muted-foreground" />
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full justify-between"
              data-testid="export-detailed-findings"
            >
              <div className="flex items-center space-x-3">
                <Upload className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">Detailed Findings</span>
              </div>
              <Download className="h-4 w-4 text-muted-foreground" />
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full justify-between"
              data-testid="export-api-data"
            >
              <div className="flex items-center space-x-3">
                <MessageSquare className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">API Export</span>
              </div>
              <Download className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
