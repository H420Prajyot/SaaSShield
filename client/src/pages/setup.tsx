import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Check, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function Setup() {
  const { toast } = useToast();
  const [isComplete, setIsComplete] = useState(false);

  const setupMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('/api/setup', 'POST');
    },
    onSuccess: (data: any) => {
      setIsComplete(true);
      toast({
        title: "Setup Complete!",
        description: data.message,
      });
    },
    onError: (error) => {
      toast({
        title: "Setup Failed",
        description: error.message || "Failed to create demo data",
        variant: "destructive",
      });
    },
  });

  const handleSetup = () => {
    setupMutation.mutate();
  };

  if (isComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="h-6 w-6 text-green-600" />
            </div>
            <CardTitle>Setup Complete!</CardTitle>
            <CardDescription>
              Your VAPT portal demo environment is ready
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => window.location.href = "/"} className="w-full">
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
            <Shield className="h-6 w-6 text-primary-foreground" />
          </div>
          <CardTitle>Welcome to SecureVault</CardTitle>
          <CardDescription>
            Let's set up your VAPT portal with demo data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground">
            <p className="mb-2">This will create:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Demo organization (SecureVault Demo)</li>
              <li>Sample security project</li>
              <li>Web and API assets</li>
              <li>Example vulnerability findings</li>
              <li>Your account as admin role</li>
            </ul>
          </div>
          
          <Button 
            onClick={handleSetup} 
            disabled={setupMutation.isPending}
            className="w-full"
            data-testid="button-setup"
          >
            {setupMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Demo Data...
              </>
            ) : (
              "Create Demo Data"
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}