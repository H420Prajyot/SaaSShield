import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";

const findingFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().min(1, "Description is required"),
  severity: z.enum(["critical", "high", "medium", "low", "info"]),
  status: z.enum(["draft", "published"]).default("draft"),
  cvssScore: z.string().optional(),
  cweId: z.string().optional(),
  owaspCategory: z.string().optional(),
  reproductionSteps: z.string().optional(),
  remediation: z.string().optional(),
  assetId: z.string().min(1, "Asset is required"),
  projectId: z.string().min(1, "Project is required"),
  assignedTo: z.string().optional(),
  references: z.array(z.string()).default([]),
});

type FindingFormValues = z.infer<typeof findingFormSchema>;

interface FindingFormProps {
  organizationId: string;
  finding?: any;
  onSuccess: () => void;
}

export function FindingForm({ organizationId, finding, onSuccess }: FindingFormProps) {
  const { toast } = useToast();
  const [newReference, setNewReference] = useState("");

  // Fetch assets and projects
  const { data: assets } = useQuery({
    queryKey: ["/api/organizations", organizationId, "assets"],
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
      }
    },
  });

  const { data: projects } = useQuery({
    queryKey: ["/api/organizations", organizationId, "projects"],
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
      }
    },
  });

  const form = useForm<FindingFormValues>({
    resolver: zodResolver(findingFormSchema),
    defaultValues: {
      title: finding?.title || "",
      description: finding?.description || "",
      severity: finding?.severity || "medium",
      status: finding?.status || "draft",
      cvssScore: finding?.cvssScore || "",
      cweId: finding?.cweId || "",
      owaspCategory: finding?.owaspCategory || "",
      reproductionSteps: finding?.reproductionSteps || "",
      remediation: finding?.remediation || "",
      assetId: finding?.assetId || "",
      projectId: finding?.projectId || "",
      assignedTo: finding?.assignedTo || "",
      references: finding?.references || [],
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FindingFormValues) => {
      const payload = {
        ...data,
        organizationId,
      };
      
      if (finding) {
        await apiRequest("PATCH", `/api/organizations/${organizationId}/findings/${finding.id}`, payload);
      } else {
        await apiRequest("POST", `/api/organizations/${organizationId}/findings`, payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/organizations", organizationId, "findings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/organizations", organizationId, "metrics"] });
      toast({
        title: "Success",
        description: finding ? "Finding updated successfully" : "Finding created successfully",
      });
      onSuccess();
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
        description: finding ? "Failed to update finding" : "Failed to create finding",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FindingFormValues) => {
    createMutation.mutate(data);
  };

  const addReference = () => {
    if (newReference.trim()) {
      const currentRefs = form.getValues("references");
      form.setValue("references", [...currentRefs, newReference.trim()]);
      setNewReference("");
    }
  };

  const removeReference = (index: number) => {
    const currentRefs = form.getValues("references");
    form.setValue("references", currentRefs.filter((_, i) => i !== index));
  };

  // Filter assets by selected project
  const selectedProjectId = form.watch("projectId");
  const filteredAssets = assets?.filter((asset: any) => asset.projectId === selectedProjectId) || [];

  return (
    <div data-testid="finding-form">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter finding title"
                        {...field}
                        data-testid="input-finding-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Detailed description of the finding"
                        className="min-h-[100px]"
                        {...field}
                        data-testid="textarea-finding-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="severity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Severity *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-finding-severity">
                            <SelectValue placeholder="Select severity" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="critical">Critical</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="info">Info</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-finding-status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="published">Published</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Asset and Project Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Asset and Project</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="projectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-finding-project">
                          <SelectValue placeholder="Select project" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {projects?.map((project: any) => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="assetId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Asset *</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                      disabled={!selectedProjectId}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-finding-asset">
                          <SelectValue 
                            placeholder={selectedProjectId ? "Select asset" : "Select project first"} 
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {filteredAssets.map((asset: any) => (
                          <SelectItem key={asset.id} value={asset.id}>
                            {asset.name} ({asset.type})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Technical Details */}
          <Card>
            <CardHeader>
              <CardTitle>Technical Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="cvssScore"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CVSS Score</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., 9.8"
                          {...field}
                          data-testid="input-cvss-score"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cweId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>CWE ID</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., CWE-89"
                          {...field}
                          data-testid="input-cwe-id"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="owaspCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>OWASP Category</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., A03:2021"
                          {...field}
                          data-testid="input-owasp-category"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="reproductionSteps"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reproduction Steps</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Step-by-step instructions to reproduce the finding"
                        className="min-h-[80px]"
                        {...field}
                        data-testid="textarea-reproduction-steps"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="remediation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Remediation</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Recommended remediation steps"
                        className="min-h-[80px]"
                        {...field}
                        data-testid="textarea-remediation"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* References */}
          <Card>
            <CardHeader>
              <CardTitle>References</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newReference}
                  onChange={(e) => setNewReference(e.target.value)}
                  placeholder="Add reference URL or text"
                  data-testid="input-new-reference"
                />
                <Button
                  type="button"
                  onClick={addReference}
                  disabled={!newReference.trim()}
                  data-testid="button-add-reference"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                {form.watch("references").map((ref, index) => (
                  <Badge key={index} variant="secondary" className="pr-1">
                    <span className="mr-1">{ref}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0"
                      onClick={() => removeReference(index)}
                      data-testid={`button-remove-reference-${index}`}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={onSuccess}
              data-testid="button-cancel-finding"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              data-testid="button-save-finding"
            >
              {createMutation.isPending
                ? finding ? "Updating..." : "Creating..."
                : finding ? "Update Finding" : "Create Finding"
              }
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
