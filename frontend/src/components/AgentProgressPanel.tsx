import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, Loader2, XCircle, ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";

export type AgentStep = {
  id: string;
  title: string;
  status: "pending" | "running" | "completed" | "failed";
  logs?: string[];
};

interface AgentProgressPanelProps {
  steps: AgentStep[];
  isVisible: boolean;
}

export function AgentProgressPanel({ steps, isVisible }: AgentProgressPanelProps) {
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());

  if (!isVisible) return null;

  const toggleStep = (stepId: string) => {
    setExpandedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepId)) {
        next.delete(stepId);
      } else {
        next.add(stepId);
      }
      return next;
    });
  };

  const getStatusIcon = (status: AgentStep["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-5 w-5 text-chart-3" />;
      case "running":
        return <Loader2 className="h-5 w-5 text-chart-2 animate-spin" />;
      case "failed":
        return <XCircle className="h-5 w-5 text-chart-5" />;
      default:
        return <div className="h-5 w-5 rounded-full border-2 border-muted" />;
    }
  };

  const getStatusBadge = (status: AgentStep["status"]) => {
    const variants: Record<AgentStep["status"], string> = {
      pending: "secondary",
      running: "default",
      completed: "default",
      failed: "destructive",
    };
    
    return (
      <Badge variant={variants[status] as any} className="text-xs">
        {status}
      </Badge>
    );
  };

  return (
    <Card data-testid="panel-agent-progress">
      <CardHeader>
        <CardTitle className="text-lg">Agent Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {steps.map((step, index) => (
            <div key={step.id} className="space-y-2">
              <div
                className="flex items-center gap-3 cursor-pointer hover-elevate rounded-md p-3 -m-3"
                onClick={() => step.logs && toggleStep(step.id)}
                data-testid={`step-${step.id}`}
              >
                {getStatusIcon(step.status)}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      Step {index + 1}: {step.title}
                    </span>
                    {getStatusBadge(step.status)}
                  </div>
                </div>
                {step.logs && (
                  expandedSteps.has(step.id) ? (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  )
                )}
              </div>
              {step.logs && expandedSteps.has(step.id) && (
                <ScrollArea className="h-32 w-full rounded-md bg-muted p-4">
                  <div className="space-y-1 font-mono text-xs">
                    {step.logs.map((log, i) => (
                      <div key={i} className="text-muted-foreground">
                        {log}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
