import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, FileText, BarChart3, Bug, Lock } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Shield className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">SecureVault</h1>
                <p className="text-xs text-muted-foreground">VAPT Portal</p>
              </div>
            </div>
            <Button 
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-login"
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="mb-8">
            <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Lock className="w-4 h-4 mr-2" />
              Enterprise Security Platform
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
              Vulnerability Assessment & 
              <span className="text-primary"> Penetration Testing</span> Portal
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Streamline your security operations with comprehensive vulnerability management, 
              collaboration tools, and automated reporting for your entire organization.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button 
              size="lg" 
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-get-started"
            >
              Get Started
            </Button>
            <Button variant="outline" size="lg" data-testid="button-learn-more">
              Learn More
            </Button>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="text-left">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Bug className="h-6 w-6 text-blue-600" />
                </div>
                <CardTitle>Vulnerability Tracking</CardTitle>
                <CardDescription>
                  Comprehensive lifecycle management from discovery to remediation with CVSS scoring and CWE mapping.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-left">
              <CardHeader>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <CardTitle>Team Collaboration</CardTitle>
                <CardDescription>
                  Real-time collaboration with comments, file sharing, and role-based access control for your security team.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-left">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
                <CardTitle>Automated Reporting</CardTitle>
                <CardDescription>
                  Generate executive summaries and detailed reports with one-click PDF exports and compliance mapping.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-left">
              <CardHeader>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="h-6 w-6 text-orange-600" />
                </div>
                <CardTitle>Dashboard Analytics</CardTitle>
                <CardDescription>
                  Real-time metrics and visualizations to track remediation progress and security posture trends.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-left">
              <CardHeader>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-red-600" />
                </div>
                <CardTitle>Asset Management</CardTitle>
                <CardDescription>
                  Centralized inventory of web, mobile, infrastructure, and cloud assets with security health monitoring.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="text-left">
              <CardHeader>
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <Lock className="h-6 w-6 text-indigo-600" />
                </div>
                <CardTitle>Enterprise Security</CardTitle>
                <CardDescription>
                  Multi-tenant architecture with SSO integration, audit trails, and enterprise-grade security controls.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground text-sm">
            © 2024 SecureVault. Built for enterprise security teams.
          </p>
        </div>
      </footer>
    </div>
  );
}
