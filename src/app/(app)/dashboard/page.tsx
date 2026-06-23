import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  FolderKanban,
  Plus,
  Timer,
} from "lucide-react";

import { ActivityFeed } from "@/components/app/activity-feed";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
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
import { formatDate } from "@/lib/utils";
import { requireUser } from "@/server/auth";
import { getDashboardData } from "@/server/queries";

export default async function DashboardPage() {
  const user = await requireUser();
  const { projects, tasks, activities, metrics } = await getDashboardData(user.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="A concise view of project health, task flow, and recent delivery activity."
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link href="/projects/new">
                <Plus className="h-4 w-4" />
                Project
              </Link>
            </Button>
            <Button asChild>
              <Link href="/tasks/new">
                <Plus className="h-4 w-4" />
                Task
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total projects"
          value={metrics.totalProjects}
          helper={`${metrics.activeProjects} active`}
          icon={FolderKanban}
        />
        <StatCard
          label="Tracked tasks"
          value={metrics.totalTasks}
          helper={`${metrics.completedTasks} completed`}
          icon={CheckCircle2}
        />
        <StatCard
          label="Urgent items"
          value={metrics.urgentTasks}
          helper="Needs attention"
          icon={AlertTriangle}
        />
        <StatCard
          label="Upcoming"
          value={tasks.filter((task) => task.dueDate).length}
          helper="Tasks with deadlines"
          icon={Timer}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Active projects</CardTitle>
          </CardHeader>
          <CardContent>
            {projects.length === 0 ? (
              <EmptyState
                icon={FolderKanban}
                title="No projects yet"
                description="Create your first project to start tracking scope, tasks, and delivery activity."
                action={{ label: "Create project", href: "/projects/new" }}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Due</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell>
                        <Link
                          href={`/projects/${project.id}`}
                          className="font-medium text-slate-950 hover:text-blue-600"
                        >
                          {project.name}
                        </Link>
                        <p className="text-xs text-slate-500">{project.tasks.length} tasks</p>
                      </TableCell>
                      <TableCell>
                        <StatusBadge value={project.status} kind="project" />
                      </TableCell>
                      <TableCell>
                        <StatusBadge value={project.priority} kind="priority" />
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {formatDate(project.dueDate)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityFeed activities={activities} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming deadlines</CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="No tasks to track"
              description="Tasks with due dates will appear here once you start planning project work."
              action={{ label: "Create task", href: "/tasks/new" }}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Due</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.slice(0, 6).map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium text-slate-950">
                      {task.title}
                    </TableCell>
                    <TableCell>{task.project.name}</TableCell>
                    <TableCell>
                      <StatusBadge value={task.status} kind="task" />
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={task.priority} kind="priority" />
                    </TableCell>
                    <TableCell>{formatDate(task.dueDate)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
