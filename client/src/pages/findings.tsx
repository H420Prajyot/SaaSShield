import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { FindingForm } from "@/components/findings/finding-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, Search, Filter, Eye, Edit, Globe, Shield, AlertTriangle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function Findings() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFinding, setEditingFinding] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !user.organizations?.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold mb-2">No Organization Access</h2>
          <p className="text-muted-foreground mb-4">
            You need to be a member of an organization to access findings.
          </p>
          <Button onClick={() => window.location.href = "/api/logout"}>
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  const currentOrg = user.organizations[0];

  const { data: findings, isLoading: findingsLoading } = useQuery({
    queryKey: ["/api/organizations", currentOrg.id, "findings"],
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to load findings",
        variant: "destructive",
      });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ findingId, status }: { findingId: string; status: string }) => {
      await apiRequest("PATCH", `/api/organizations/${currentOrg.id}/findings/${findingId}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations", currentOrg.id, "findings"] });
      toast({
        title: "Success",
        description: "Finding status updated successfully",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update finding status",
        variant: "destructive",
      });
    },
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

  const filteredFindings = findings?.filter((finding: any) => {
    const matchesSearch = finding.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         finding.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = severityFilter === "all" || finding.severity === severityFilter;
    const matchesStatus = statusFilter === "all" || finding.status === statusFilter;
    return matchesSearch && matchesSeverity && matchesStatus;
  }) || [];

  const handleStatusChange = (findingId: string, newStatus: string) => {
    updateStatusMutation.mutate({ findingId, status: newStatus });
  };

  return (
    <div className="flex h-screen overflow-hidden" data-testid="findings-container">
      <AppSidebar user={user} currentOrg={currentOrg} />
      
      <main className="flex-1 overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
                Findings
              </h2>
              <p className="text-sm text-muted-foreground">
                Manage vulnerability findings and track remediation progress
              </p>
            </div>
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-new-finding">
                  <Plus className="w-4 h-4 mr-2" />
                  New Finding
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingFinding ? "Edit Finding" : "Create New Finding"}</DialogTitle>
                </DialogHeader>
                <FindingForm
                  organizationId={currentOrg.id}
                  finding={editingFinding}
                  onSuccess={() => {
                    setIsFormOpen(false);
                    setEditingFinding(null);
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </header>

        {/* Filters and Search */}
        <div className="p-6 border-b border-border bg-card">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search findings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-findings"
              />
            </div>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger className="w-40" data-testid="select-severity-filter">
                <SelectValue placeholder="All Severities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="info">Info</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40" data-testid="select-status-filter">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="mitigated">Mitigated</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Findings Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <Card data-testid="findings-table">
            <CardContent className="p-0">
              {findingsLoading ? (
                <div className="p-6 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                  <p className="mt-2 text-muted-foreground">Loading findings...</p>
                </div>
              ) : filteredFindings.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground" data-testid="empty-findings">
                  {searchTerm || severityFilter !== "all" || statusFilter !== "all" 
                    ? "No findings match your filters" 
                    : "No findings found"}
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
                      {filteredFindings.map((finding: any) => (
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
                            <Select
                              value={finding.status}
                              onValueChange={(value) => handleStatusChange(finding.id, value)}
                              data-testid={`status-select-${finding.id}`}
                            >
                              <SelectTrigger className={`w-32 border-0 ${getStatusClass(finding.status)}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="draft">Draft</SelectItem>
                                <SelectItem value="published">Published</SelectItem>
                                <SelectItem value="in_progress">In Progress</SelectItem>
                                <SelectItem value="mitigated">Mitigated</SelectItem>
                                <SelectItem value="verified">Verified</SelectItem>
                                <SelectItem value="closed">Closed</SelectItem>
                              </SelectContent>
                            </Select>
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
                                onClick={() => {
                                  setEditingFinding(finding);
                                  setIsFormOpen(true);
                                }}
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
        </div>
      </main>
    </div>
  );
}
