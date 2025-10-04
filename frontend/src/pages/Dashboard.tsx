import { useState } from "react";
import { StatCard } from "@/components/StatCard";
import { PromptBox } from "@/components/PromptBox";
import { AgentProgressPanel, AgentStep } from "@/components/AgentProgressPanel";
import { TaskHistoryTable, Task } from "@/components/TaskHistoryTable";
import { Bot, CheckCircle, Clock, Zap } from "lucide-react";

export default function Dashboard() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [agentSteps, setAgentSteps] = useState<AgentStep[]>([]);

  const handlePromptSubmit = (prompt: string) => {
    console.log("Prompt submitted:", prompt);
    setIsProcessing(true);
    setShowProgress(true);

    const steps: AgentStep[] = [
      { id: "1", title: "Analyzing business goal", status: "running" },
      { id: "2", title: "Planning execution steps", status: "pending" },
      { id: "3", title: "Writing automation code", status: "pending" },
      { id: "4", title: "Testing & validation", status: "pending" },
      { id: "5", title: "Deploying automation", status: "pending" },
    ];

    setAgentSteps(steps);

    setTimeout(() => {
      steps[0].status = "completed";
      steps[0].logs = [
        "[09:12:34] Parsing user prompt...",
        "[09:12:35] Identified automation type",
        "[09:12:36] Required integrations identified",
      ];
      steps[1].status = "running";
      setAgentSteps([...steps]);
    }, 2000);

    setTimeout(() => {
      steps[1].status = "completed";
      steps[1].logs = ["[09:12:37] Creating workflow blueprint..."];
      steps[2].status = "running";
      setAgentSteps([...steps]);
    }, 4000);

    setTimeout(() => {
      setIsProcessing(false);
      steps[2].status = "completed";
      steps[3].status = "completed";
      steps[4].status = "completed";
      setAgentSteps([...steps]);
    }, 6000);
  };

  const mockTasks: Task[] = [
    {
      id: "1",
      title: "Automate Shopify order fulfillment",
      status: "completed",
      createdAt: new Date(Date.now() - 3600000),
      executionTime: "2.3s",
    },
    {
      id: "2",
      title: "Send WhatsApp notifications",
      status: "completed",
      createdAt: new Date(Date.now() - 7200000),
      executionTime: "1.8s",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Welcome to Manus-X. Create your business automation below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Active Agents"
          value={12}
          icon={Bot}
          trend={{ value: 20, isPositive: true }}
          testId="card-active-agents"
        />
        <StatCard
          title="Tasks Completed"
          value={847}
          icon={CheckCircle}
          trend={{ value: 15, isPositive: true }}
          testId="card-tasks-completed"
        />
        <StatCard
          title="Avg. Execution Time"
          value="2.3s"
          icon={Clock}
          testId="card-execution-time"
        />
        <StatCard
          title="API Calls"
          value="24.5K"
          icon={Zap}
          trend={{ value: 32, isPositive: true }}
          testId="card-api-calls"
        />
      </div>

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">Create Automation</h2>
          <PromptBox onSubmit={handlePromptSubmit} isProcessing={isProcessing} />
        </div>

        {showProgress && (
          <AgentProgressPanel steps={agentSteps} isVisible={showProgress} />
        )}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Tasks</h2>
        <TaskHistoryTable
          tasks={mockTasks}
          onViewDetails={(id) => console.log("View details:", id)}
          onRetry={(id) => console.log("Retry task:", id)}
        />
      </div>
    </div>
  );
}
