import { PageHeader } from "@/components/app/page-header";
import { ProjectForm } from "@/components/forms/project-form";
import { Card, CardContent } from "@/components/ui/card";
import { dateInputValue } from "@/lib/utils";
import { updateProjectAction } from "@/server/actions";
import { requireUser } from "@/server/auth";
import { getProjectForUser } from "@/server/queries";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const user = await requireUser();
  const { projectId } = await params;
  const project = await getProjectForUser(projectId, user.id);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Edit project"
        description="Update project details while keeping activity and related tasks intact."
      />
      <Card>
        <CardContent className="p-6">
          <ProjectForm
            defaultValues={{
              name: project.name,
              description: project.description ?? "",
              status: project.status,
              priority: project.priority,
              dueDate: dateInputValue(project.dueDate),
            }}
            onSubmit={updateProjectAction.bind(null, project.id)}
            submitLabel="Save project"
          />
        </CardContent>
      </Card>
    </div>
  );
}
