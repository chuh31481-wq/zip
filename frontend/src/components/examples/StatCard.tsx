import { StatCard } from "../StatCard";
import { Bot, Zap, Clock, CheckCircle } from "lucide-react";

export default function StatCardExample() {
  return (
    <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
        trend={{ value: 8, isPositive: false }}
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
  );
}
