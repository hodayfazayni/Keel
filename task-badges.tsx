import { Badge } from "@/components/ui/badge";
import type { TaskStatus, Priority } from "@prisma/client";

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  TO_DO: { label: "to-do", className: "bg-muted text-muted-foreground" },
  IN_PROGRESS: { label: "in progress", className: "bg-blue-100 text-blue-700" },
  DONE: { label: "done", className: "bg-green-100 text-green-700" },
};

const priorityConfig: Record<Priority, { label: string; className: string }> = {
  LOW: { label: "low", className: "bg-slate-100 text-slate-600" },
  MEDIUM: { label: "medium", className: "bg-amber-100 text-amber-700" },
  HIGH: { label: "high", className: "bg-orange-100 text-orange-700" },
  URGENT: { label: "urgent", className: "bg-red-100 text-red-700" },
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const config = statusConfig[status];
  return <Badge className={config.className}>{config.label}</Badge>;
}

export function TaskPriorityBadge({ priority }: { priority: Priority }) {
  const config = priorityConfig[priority];
  return <Badge className={config.className}>{config.label}</Badge>;
}
