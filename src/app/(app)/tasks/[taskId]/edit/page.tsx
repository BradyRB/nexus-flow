import { PageHeader } from "@/components/app/page-header";
import { TaskForm } from "@/components/forms/task-form";
import { Card, CardContent } from "@/components/ui/card";
import { dateInputValue } from "@/lib/utils";
import { updateTaskAction } from "@/server/actions";
import { requireUser } from "@/server/auth";
import { getAssignableContext, getTaskForUser } from "@/server/queries";

export default async function EditTaskPage({
  params,
}: {
  params: Promise<{ taskId: string }>;
}) {
  const user = await requireUser();
  const { taskId } = await params;
  const [task, context] = await Promise.all([
    getTaskForUser(taskId, user.id),
    getAssignableContext(user.id),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Edit task"
        description="Adjust task scope, priority, status, assignment, and deadline."
      />
      <Card>
        <CardContent className="p-6">
          <TaskForm
            projects={context.projects.filter((project) => project.teamId === task.project.teamId && (project.teamId !== null || project.ownerId === task.project.ownerId))}
            usersByProject={context.usersByProject}
            defaultValues={{
              title: task.title,
              description: task.description ?? "",
              status: task.status,
              priority: task.priority,
              dueDate: dateInputValue(task.dueDate),
              projectId: task.projectId,
              assigneeId: task.assigneeId ?? user.id,
            }}
            onSubmit={updateTaskAction.bind(null, task.id)}
            submitLabel="Save task"
          />
        </CardContent>
      </Card>
    </div>
  );
}
