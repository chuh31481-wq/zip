import { TaskHistoryTable, Task } from "@/components/TaskHistoryTable";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";

export default function TaskHistory() {
  const [searchQuery, setSearchQuery] = useState("");

  const allTasks: Task[] = [
    {
      id: "1",
      title: "Automate Shopify order fulfillment",
      status: "completed",
      createdAt: new Date(Date.now() - 3600000),
      executionTime: "2.3s",
    },
    {
      id: "2",
      title: "Send WhatsApp notifications for new leads",
      status: "running",
      createdAt: new Date(Date.now() - 300000),
    },
    {
      id: "3",
      title: "Process customer feedback from emails",
      status: "failed",
      createdAt: new Date(Date.now() - 7200000),
      executionTime: "1.8s",
    },
    {
      id: "4",
      title: "Generate weekly sales reports",
      status: "completed",
      createdAt: new Date(Date.now() - 86400000),
      executionTime: "4.1s",
    },
    {
      id: "5",
      title: "Sync inventory across platforms",
      status: "completed",
      createdAt: new Date(Date.now() - 172800000),
      executionTime: "3.2s",
    },
    {
      id: "6",
      title: "Analyze customer sentiment from reviews",
      status: "completed",
      createdAt: new Date(Date.now() - 259200000),
      executionTime: "5.7s",
    },
  ];

  const filteredTasks = allTasks.filter((task) =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Task History</h1>
        <p className="text-muted-foreground mt-2">
          View and manage all your automation tasks.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-tasks"
        />
      </div>

      <TaskHistoryTable
        tasks={filteredTasks}
        onViewDetails={(id) => console.log("View details:", id)}
        onRetry={(id) => console.log("Retry task:", id)}
      />
    </div>
  );
}
