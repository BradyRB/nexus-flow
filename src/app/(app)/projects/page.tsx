import Link from "next/link";
import { Edit3, ExternalLink, FolderKanban, Plus } from "lucide-react";

import { ClickableTableRow } from "@/components/app/clickable-table-row";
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
import { formatDate } from "@/lib/utils";
import { deleteProjectAction } from "@/server/actions";
import { requireUser } from "@/server/auth";
import { getProjects } from "@/server/queries";

export default async function ProjectsPage() {
  const user = await requireUser();
  const projects = await getProjects(user.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects"
        description="Manage project status, priority, ownership, and delivery dates."
        actions={
          <Button asChild>
            <Link href="/projects/new">
              <Plus className="h-4 w-4" />
              New project
            </Link>
          </Button>
        }
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Create your first project"
          description="Projects keep tasks, deadlines, and activity organized around a delivery goal."
          action={{ label: "Create project", href: "/projects/new" }}
        />
      ) : (
        <div className="rounded-lg border border-border bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Tasks</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => (
                <ClickableTableRow
                  key={project.id}
                  href={`/projects/${project.id}`}
                >
                  <TableCell>
                    <Link
                      href={`/projects/${project.id}`}
                      className="font-medium text-slate-950 hover:text-blue-600"
                    >
                      {project.name}
                    </Link>
                    <p className="max-w-md truncate text-xs text-slate-500">
                      {project.description || "No description"}
                    </p>
                    <p className="text-xs text-slate-500">{project.team?.name ?? "Personal"}</p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge value={project.status} kind="project" />
                  </TableCell>
                  <TableCell>
                    <StatusBadge value={project.priority} kind="priority" />
                  </TableCell>
                  <TableCell>{project.tasks.length}</TableCell>
                  <TableCell>{formatDate(project.dueDate)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button asChild variant="ghost" size="icon">
                        <Link href={`/projects/${project.id}`} aria-label="Open project">
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      </Button>
                      <Button asChild variant="ghost" size="icon">
                        <Link href={`/projects/${project.id}/edit`} aria-label="Edit project">
                          <Edit3 className="h-4 w-4" />
                        </Link>
                      </Button>
                      <DeleteButton
                        compact
                        title="Delete project?"
                        description="This will permanently delete the project and all of its tasks."
                        action={deleteProjectAction.bind(null, project.id)}
                      />
                    </div>
                  </TableCell>
                </ClickableTableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
