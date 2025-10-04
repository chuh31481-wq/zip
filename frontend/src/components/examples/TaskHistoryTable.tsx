import { TaskHistoryTable, Task } from "../TaskHistoryTable";

export default function TaskHistoryTableExample() {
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
  ];

  return (
    <div className="p-8">
      <TaskHistoryTable
        tasks={mockTasks}
        onViewDetails={(id) => console.log("View details:", id)}
        onRetry={(id) => console.log("Retry task:", id)}
      />
    </div>
  );
}
