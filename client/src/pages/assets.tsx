import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AssetForm } from "@/components/assets/asset-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Plus, Search, Globe, Smartphone, Server, Cloud, Shield, AlertTriangle, CheckCircle, Edit } from "lucide-react";

export default function Assets() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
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
            You need to be a member of an organization to access assets.
          </p>
          <Button onClick={() => window.location.href = "/api/logout"}>
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  const currentOrg = user.organizations[0];

  const { data: assets, isLoading: assetsLoading } = useQuery({
    queryKey: ["/api/organizations", currentOrg.id, "assets"],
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
        description: "Failed to load assets",
        variant: "destructive",
      });
    },
  });

  const { data: projects } = useQuery({
    queryKey: ["/api/organizations", currentOrg.id, "projects"],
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
    },
  });

  const getAssetIcon = (type: string) => {
    switch (type) {
      case "web":
        return <Globe className="w-5 h-5 text-blue-600" />;
      case "mobile":
        return <Smartphone className="w-5 h-5 text-green-600" />;
      case "infrastructure":
        return <Server className="w-5 h-5 text-purple-600" />;
      case "cloud":
        return <Cloud className="w-5 h-5 text-orange-600" />;
      default:
        return <Globe className="w-5 h-5 text-gray-600" />;
    }
  };

  const getAssetIconBackground = (type: string) => {
    switch (type) {
      case "web":
        return "bg-blue-100";
      case "mobile":
        return "bg-green-100";
      case "infrastructure":
        return "bg-purple-100";
      case "cloud":
        return "bg-orange-100";
      default:
        return "bg-gray-100";
    }
  };

  // Mock health status based on asset type for demo
  const getAssetHealth = (asset: any) => {
    // In real app, this would be based on findings associated with the asset
    if (asset.type === "infrastructure") return { status: "critical", icon: AlertTriangle, color: "text-red-600" };
    if (asset.type === "web") return { status: "warning", icon: AlertTriangle, color: "text-yellow-600" };
    return { status: "healthy", icon: CheckCircle, color: "text-green-600" };
  };

  const filteredAssets = assets?.filter((asset: any) => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || asset.type === typeFilter;
    const matchesStatus = statusFilter === "all" || asset.isActive === (statusFilter === "active");
    return matchesSearch && matchesType && matchesStatus;
  }) || [];

  const assetStats = {
    total: assets?.length || 0,
    active: assets?.filter((a: any) => a.isActive).length || 0,
    web: assets?.filter((a: any) => a.type === "web").length || 0,
    mobile: assets?.filter((a: any) => a.type === "mobile").length || 0,
    infrastructure: assets?.filter((a: any) => a.type === "infrastructure").length || 0,
    cloud: assets?.filter((a: any) => a.type === "cloud").length || 0,
  };

  return (
    <div className="flex h-screen overflow-hidden" data-testid="assets-container">
      <AppSidebar user={user} currentOrg={currentOrg} />
      
      <main className="flex-1 overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground" data-testid="page-title">
                Asset Inventory
              </h2>
              <p className="text-sm text-muted-foreground">
                Manage and monitor your digital assets across all environments
              </p>
            </div>
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-new-asset">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Asset
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingAsset ? "Edit Asset" : "Add New Asset"}</DialogTitle>
                </DialogHeader>
                <AssetForm
                  organizationId={currentOrg.id}
                  projects={projects || []}
                  asset={editingAsset}
                  onSuccess={() => {
                    setIsFormOpen(false);
                    setEditingAsset(null);
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="p-6 border-b border-border bg-card">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground" data-testid="total-assets-count">
                {assetStats.total}
              </div>
              <div className="text-sm text-muted-foreground">Total Assets</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600" data-testid="active-assets-count">
                {assetStats.active}
              </div>
              <div className="text-sm text-muted-foreground">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600" data-testid="web-assets-count">
                {assetStats.web}
              </div>
              <div className="text-sm text-muted-foreground">Web</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600" data-testid="mobile-assets-count">
                {assetStats.mobile}
              </div>
              <div className="text-sm text-muted-foreground">Mobile</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600" data-testid="infra-assets-count">
                {assetStats.infrastructure}
              </div>
              <div className="text-sm text-muted-foreground">Infrastructure</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600" data-testid="cloud-assets-count">
                {assetStats.cloud}
              </div>
              <div className="text-sm text-muted-foreground">Cloud</div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-assets"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40" data-testid="select-type-filter">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="web">Web</SelectItem>
                <SelectItem value="mobile">Mobile</SelectItem>
                <SelectItem value="infrastructure">Infrastructure</SelectItem>
                <SelectItem value="cloud">Cloud</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40" data-testid="select-status-filter">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Assets Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {assetsLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-muted-foreground">Loading assets...</p>
            </div>
          ) : filteredAssets.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground" data-testid="empty-assets">
              {searchTerm || typeFilter !== "all" || statusFilter !== "all"
                ? "No assets match your filters"
                : "No assets found"}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="assets-grid">
              {filteredAssets.map((asset: any) => {
                const health = getAssetHealth(asset);
                return (
                  <Card key={asset.id} className="hover:shadow-lg transition-shadow" data-testid={`asset-card-${asset.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${getAssetIconBackground(asset.type)}`}>
                            {getAssetIcon(asset.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-foreground truncate" data-testid={`asset-name-${asset.id}`}>
                              {asset.name}
                            </h3>
                            <Badge variant="outline" className="capitalize text-xs">
                              {asset.type}
                            </Badge>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <health.icon className={`w-4 h-4 ${health.color}`} />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingAsset(asset);
                              setIsFormOpen(true);
                            }}
                            data-testid={`edit-asset-${asset.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {asset.url && (
                        <div className="mb-3">
                          <p className="text-sm text-muted-foreground">URL</p>
                          <a
                            href={asset.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline truncate block"
                            data-testid={`asset-url-${asset.id}`}
                          >
                            {asset.url}
                          </a>
                        </div>
                      )}
                      
                      {asset.description && (
                        <div className="mb-3">
                          <p className="text-sm text-muted-foreground">Description</p>
                          <p className="text-sm text-foreground" data-testid={`asset-description-${asset.id}`}>
                            {asset.description}
                          </p>
                        </div>
                      )}

                      {asset.tags && asset.tags.length > 0 && (
                        <div className="mb-3">
                          <p className="text-sm text-muted-foreground mb-1">Tags</p>
                          <div className="flex flex-wrap gap-1">
                            {asset.tags.map((tag: string, index: number) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Status</span>
                        <Badge variant={asset.isActive ? "default" : "secondary"}>
                          {asset.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
