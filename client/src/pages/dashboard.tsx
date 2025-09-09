import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MetricsGrid } from "@/components/dashboard/metrics-grid";
import { ChartsSection } from "@/components/dashboard/charts-section";
import { RecentFindings } from "@/components/dashboard/recent-findings";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { Button } from "@/components/ui/button";
import { Plus, Bell } from "lucide-react";
import type { UserWithOrganizations } from "@shared/schema";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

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

  const userWithOrgs = user as UserWithOrganizations;
  
  if (!userWithOrgs || !userWithOrgs.organizations?.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold mb-2">No Organization Access</h2>
          <p className="text-muted-foreground mb-4">
            You need to be a member of an organization to access the dashboard.
          </p>
          <Button onClick={() => window.location.href = "/api/logout"}>
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  const currentOrg = userWithOrgs.organizations[0]; // Use first organization for now

  return (
    <div className="flex h-screen overflow-hidden" data-testid="dashboard-container">
      <AppSidebar user={userWithOrgs} currentOrg={currentOrg} />
      
      <main className="flex-1 overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
                Security Dashboard
              </h2>
              <p className="text-sm text-muted-foreground">
                Monitor vulnerabilities and track remediation progress
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button data-testid="button-new-finding">
                <Plus className="w-4 h-4 mr-2" />
                New Finding
              </Button>
              <div className="relative">
                <Button variant="ghost" size="icon" data-testid="button-notifications">
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    2
                  </span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <MetricsGrid organizationId={currentOrg.id} />
          <ChartsSection organizationId={currentOrg.id} />
          <RecentFindings organizationId={currentOrg.id} />
          <QuickActions organizationId={currentOrg.id} />
        </div>
      </main>
    </div>
  );
}
