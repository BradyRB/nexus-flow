import { PageHeader } from "@/components/app/page-header";
import { TaskForm } from "@/components/forms/task-form";
import { Card, CardContent } from "@/components/ui/card";
import { createTaskAction } from "@/server/actions";
import { requireUser } from "@/server/auth";
import { getAssignableContext } from "@/server/queries";

export default async function NewTaskPage({
  searchParams,
}: {
  searchParams: Promise<{ projectId?: string }>;
}) {
  const user = await requireUser();
  const { projectId } = await searchParams;
  const { projects, usersByProject } = await getAssignableContext(user.id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Create task"
        description="Add a scoped piece of work with status, priority, owner, and due date."
      />
      <Card>
        <CardContent className="p-6">
          <TaskForm
            projects={projects}
            usersByProject={usersByProject}
            defaultValues={{ projectId }}
            onSubmit={createTaskAction}
            submitLabel="Create task"
          />
        </CardContent>
      </Card>
    </div>
  );
}
