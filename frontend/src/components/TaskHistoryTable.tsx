import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, RotateCw } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export type TaskStatus = "completed" | "running" | "failed" | "pending";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: Date;
  executionTime?: string;
}

interface TaskHistoryTableProps {
  tasks: Task[];
  onViewDetails: (taskId: string) => void;
  onRetry?: (taskId: string) => void;
}

export function TaskHistoryTable({ tasks, onViewDetails, onRetry }: TaskHistoryTableProps) {
  const getStatusVariant = (status: TaskStatus) => {
    const variants: Record<TaskStatus, string> = {
      completed: "default",
      running: "default",
      failed: "destructive",
      pending: "secondary",
    };
    return variants[status];
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Task</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead>Execution Time</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                No tasks yet. Create your first automation above.
              </TableCell>
            </TableRow>
          ) : (
            tasks.map((task) => (
              <TableRow key={task.id} data-testid={`row-task-${task.id}`}>
                <TableCell className="font-medium">{task.title}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(task.status) as any}>
                    {task.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDistanceToNow(task.createdAt, { addSuffix: true })}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {task.executionTime || "—"}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewDetails(task.id)}
                      data-testid={`button-view-${task.id}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    {task.status === "failed" && onRetry && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRetry(task.id)}
                        data-testid={`button-retry-${task.id}`}
                      >
                        <RotateCw className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
