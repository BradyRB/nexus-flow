import Link from "next/link";
import { CheckSquare, Edit3, Plus } from "lucide-react";

import { ActivityFeed } from "@/components/app/activity-feed";
import { DeleteButton } from "@/components/app/delete-button";
import { PageHeader } from "@/components/app/page-header";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, initials } from "@/lib/utils";
import { deleteProjectAction } from "@/server/actions";
import { requireUser } from "@/server/auth";
import { getProjectForUser } from "@/server/queries";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const user = await requireUser();
  const { projectId } = await params;
  const project = await getProjectForUser(projectId, user.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.name}
        description={`${project.team?.name ?? "Personal"} · ${project.description || "No project description yet."}`}
        actions={
          <>
            <Button asChild variant="secondary">
              <Link href={`/projects/${project.id}/edit`}>
                <Edit3 className="h-4 w-4" />
                Edit
              </Link>
            </Button>
            <DeleteButton
              title="Delete project?"
              description="This will permanently delete the project and all related tasks."
              action={deleteProjectAction.bind(null, project.id)}
            />
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Status</p>
            <div className="mt-2">
              <StatusBadge value={project.status} kind="project" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Priority</p>
            <div className="mt-2">
              <StatusBadge value={project.priority} kind="priority" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Created by</p>
            <p className="mt-2 font-medium text-slate-950">
              {project.owner.name ?? project.owner.email}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-slate-500">Due date</p>
            <p className="mt-2 font-medium text-slate-950">
              {formatDate(project.dueDate)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Related tasks</CardTitle>
            <Button asChild size="sm">
              <Link href={`/tasks/new?projectId=${project.id}`}>
                <Plus className="h-4 w-4" />
                Task
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {project.tasks.length === 0 ? (
              <EmptyState
                icon={CheckSquare}
                title="No tasks for this project"
                description="Break the project into trackable work with status, priority, and ownership."
                action={{ label: "Create task", href: `/tasks/new?projectId=${project.id}` }}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Assignee</TableHead>
                    <TableHead>Due</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {project.tasks.map((task) => (
                    <TableRow key={task.id}>
                      <TableCell>
                        <Link
                          href={`/tasks/${task.id}/edit`}
                          className="font-medium text-slate-950 hover:text-blue-600"
                        >
                          {task.title}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <StatusBadge value={task.status} kind="task" />
                      </TableCell>
                      <TableCell>
                        <StatusBadge value={task.priority} kind="priority" />
                      </TableCell>
                      <TableCell>
                        {initials(task.assignee?.name, task.assignee?.email)}
                      </TableCell>
                      <TableCell>{formatDate(task.dueDate)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Activity feed</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityFeed activities={project.activities} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
