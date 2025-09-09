import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Eye, Edit, Globe, Shield } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";

interface RecentFindingsProps {
  organizationId: string;
}

export function RecentFindings({ organizationId }: RecentFindingsProps) {
  const { data: findings, isLoading } = useQuery({
    queryKey: ["/api/organizations", organizationId, "findings"],
    enabled: !!organizationId,
  });

  const getSeverityClass = (severity: string) => {
    const classes = {
      critical: "severity-critical",
      high: "severity-high", 
      medium: "severity-medium",
      low: "severity-low",
      info: "severity-info"
    };
    return classes[severity as keyof typeof classes] || "severity-info";
  };

  const getStatusClass = (status: string) => {
    const classes = {
      draft: "status-draft",
      published: "status-published",
      "in_progress": "status-in-progress",
      mitigated: "status-mitigated",
      verified: "status-verified",
      closed: "status-closed"
    };
    return classes[status as keyof typeof classes] || "status-draft";
  };

  const getAssetIcon = (assetType: string) => {
    switch (assetType) {
      case "web":
        return <Globe className="w-4 h-4 text-muted-foreground" />;
      case "infrastructure":
        return <Shield className="w-4 h-4 text-muted-foreground" />;
      default:
        return <Globe className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
  };

  if (isLoading) {
    return (
      <Card data-testid="recent-findings-loading">
        <CardHeader>
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-16" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-6 w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const recentFindings = findings?.slice(0, 5) || [];

  return (
    <Card data-testid="recent-findings">
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Recent Findings</h3>
          <Button variant="link" size="sm" data-testid="view-all-findings">
            View All
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        {recentFindings.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            No findings found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Finding
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Severity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Asset
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Assigned
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Updated
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentFindings.map((finding) => (
                  <tr key={finding.id} className="hover:bg-muted/50" data-testid={`finding-row-${finding.id}`}>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-sm font-medium text-foreground" data-testid={`finding-title-${finding.id}`}>
                          {finding.title}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {finding.cweId || `Finding-${finding.id.slice(0, 8)}`}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge 
                        variant="outline" 
                        className={`${getSeverityClass(finding.severity)} capitalize`}
                        data-testid={`severity-${finding.id}`}
                      >
                        {finding.severity}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        {getAssetIcon(finding.asset.type)}
                        <span className="text-sm text-foreground ml-2" data-testid={`asset-name-${finding.id}`}>
                          {finding.asset.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge 
                        variant="outline" 
                        className={`${getStatusClass(finding.status)} capitalize`}
                        data-testid={`status-${finding.id}`}
                      >
                        {finding.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      {finding.assignedUser ? (
                        <div className="flex items-center">
                          <Avatar className="h-6 w-6 mr-2">
                            <AvatarFallback className="bg-blue-100 text-blue-800 text-xs">
                              {getInitials(finding.assignedUser.firstName, finding.assignedUser.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-foreground" data-testid={`assignee-${finding.id}`}>
                            {finding.assignedUser.firstName && finding.assignedUser.lastName 
                              ? `${finding.assignedUser.firstName} ${finding.assignedUser.lastName}`
                              : finding.assignedUser.email
                            }
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground" data-testid={`updated-${finding.id}`}>
                      {formatDistanceToNow(new Date(finding.updatedAt), { addSuffix: true })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          data-testid={`view-finding-${finding.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          data-testid={`edit-finding-${finding.id}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
