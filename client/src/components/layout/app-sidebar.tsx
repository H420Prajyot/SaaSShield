import { Shield, BarChart3, Bug, Server, FolderOpen, Users, FileText, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";

interface User {
  id: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  organizations: Array<{
    id: string;
    name: string;
    role: string;
  }>;
}

interface AppSidebarProps {
  user: User;
  currentOrg: {
    id: string;
    name: string;
    role: string;
  };
}

export function AppSidebar({ user, currentOrg }: AppSidebarProps) {
  const [location] = useLocation();

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || 'U';
  };

  const getDisplayName = (firstName?: string, lastName?: string, email?: string) => {
    if (firstName && lastName) return `${firstName} ${lastName}`;
    if (firstName) return firstName;
    if (email) return email;
    return 'User';
  };

  const getRoleDisplay = (role: string) => {
    const roleMap: { [key: string]: string } = {
      'analyst': 'Security Analyst',
      'client_admin': 'Client Admin',
      'remediator': 'Remediator',
      'read_only': 'Read Only'
    };
    return roleMap[role] || role;
  };

  const navigationItems = [
    { path: "/", icon: BarChart3, label: "Dashboard", badge: null },
    { path: "/findings", icon: Bug, label: "Findings", badge: "3" },
    { path: "/assets", icon: Server, label: "Assets", badge: "47" },
    { path: "/projects", icon: FolderOpen, label: "Projects", badge: null },
  ];

  const managementItems = [
    { path: "/team", icon: Users, label: "Team" },
    { path: "/reports", icon: FileText, label: "Reports" },
    { path: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col" data-testid="app-sidebar">
      {/* Logo/Brand */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Shield className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">SecureVault</h1>
            <p className="text-xs text-muted-foreground">VAPT Portal</p>
          </div>
        </div>
      </div>
      
      {/* User Info */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center space-x-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.profileImageUrl} />
            <AvatarFallback className="bg-accent text-accent-foreground text-sm">
              {getInitials(user.firstName, user.lastName)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate" data-testid="user-name">
              {getDisplayName(user.firstName, user.lastName, user.email)}
            </p>
            <p className="text-xs text-muted-foreground" data-testid="user-role">
              {getRoleDisplay(currentOrg.role)}
            </p>
          </div>
        </div>
        <div className="mt-2">
          <Badge variant="default" className="text-xs" data-testid="organization-name">
            {currentOrg.name}
          </Badge>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto sidebar-scroll">
        <div className="space-y-1">
          {navigationItems.map((item) => {
            const isActive = location === item.path;
            return (
              <Link href={item.path} key={item.path}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={`w-full justify-start ${isActive ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-accent hover:text-accent-foreground'}`}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  {item.label}
                  {item.badge && (
                    <span className={`ml-auto text-xs rounded-full px-2 py-1 ${
                      isActive 
                        ? 'bg-destructive text-destructive-foreground' 
                        : 'bg-muted text-muted-foreground'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </Button>
              </Link>
            );
          })}
        </div>
        
        <div className="pt-4">
          <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Management
          </p>
          <div className="mt-2 space-y-1">
            {managementItems.map((item) => {
              const isActive = location === item.path;
              return (
                <Link href={item.path} key={item.path}>
                  <Button
                    variant="ghost"
                    className={`w-full justify-start ${isActive ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-accent hover:text-accent-foreground'}`}
                    data-testid={`nav-${item.label.toLowerCase()}`}
                  >
                    <item.icon className="w-5 h-5 mr-3" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
      
      {/* Footer */}
      <div className="p-4 border-t border-border">
        <Button
          variant="ghost"
          className="w-full justify-start text-foreground hover:bg-accent hover:text-accent-foreground"
          onClick={() => window.location.href = "/api/logout"}
          data-testid="button-sign-out"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}
