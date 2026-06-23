import Link from "next/link";
import { CheckSquare, Edit3, Plus } from "lucide-react";

import { DeleteButton } from "@/components/app/delete-button";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { priorities, taskStatuses } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import { deleteTaskAction } from "@/server/actions";
import { requireUser } from "@/server/auth";
import { getProjects, getTasks } from "@/server/queries";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    priority?: string;
    projectId?: string;
  }>;
}) {
  const user = await requireUser();
  const filters = await searchParams;
  const [tasks, projects] = await Promise.all([
    getTasks(user.id, filters),
    getProjects(user.id),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tasks"
        description="Track work across backlog, todo, in progress, review, and done."
        actions={
          <Button asChild>
            <Link href="/tasks/new">
              <Plus className="h-4 w-4" />
              New task
            </Link>
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2 rounded-lg border border-border bg-white p-3">
        <FilterLink href="/tasks" label="All" active={!filters.status && !filters.priority} />
        {taskStatuses.map((status) => (
          <FilterLink
            key={status.value}
            href={`/tasks?status=${status.value}`}
            label={status.label}
            active={filters.status === status.value}
          />
        ))}
        {priorities.map((priority) => (
          <FilterLink
            key={priority.value}
            href={`/tasks?priority=${priority.value}`}
            label={priority.label}
            active={filters.priority === priority.value}
          />
        ))}
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={projects.length === 0 ? "Create a project first" : "No tasks found"}
          description={
            projects.length === 0
              ? "Tasks belong to projects, so start with a project before planning work."
              : "Create a task or adjust filters to see more work."
          }
          action={{
            label: projects.length === 0 ? "Create project" : "Create task",
            href: projects.length === 0 ? "/projects/new" : "/tasks/new",
          }}
        />
      ) : (
        <div className="rounded-lg border border-border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Assignee</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell>
                    <Link
                      href={`/tasks/${task.id}/edit`}
                      className="font-medium text-slate-950 hover:text-blue-600"
                    >
                      {task.title}
                    </Link>
                    <p className="max-w-md truncate text-xs text-slate-500">
                      {task.description || "No description"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/projects/${task.projectId}`}
                      className="text-slate-700 hover:text-blue-600"
                    >
                      {task.project.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <StatusBadge value={task.status} kind="task" />
                  </TableCell>
                  <TableCell>
                    <StatusBadge value={task.priority} kind="priority" />
                  </TableCell>
                  <TableCell>{task.assignee?.name ?? task.assignee?.email}</TableCell>
                  <TableCell>{formatDate(task.dueDate)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button asChild variant="ghost" size="icon">
                        <Link href={`/tasks/${task.id}/edit`} aria-label="Edit task">
                          <Edit3 className="h-4 w-4" />
                        </Link>
                      </Button>
                      <DeleteButton
                        compact
                        title="Delete task?"
                        description="This task will be permanently removed from its project."
                        action={deleteTaskAction.bind(null, task.id)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function FilterLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={
        active
          ? "rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700"
          : "rounded-full border border-border bg-white px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
      }
    >
      {label}
    </Link>
  );
}
