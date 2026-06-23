import { PageHeader } from "@/components/app/page-header";
import { ProjectForm } from "@/components/forms/project-form";
import { Card, CardContent } from "@/components/ui/card";
import { createProjectAction } from "@/server/actions";

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Create project"
        description="Define the project goal, delivery priority, status, and deadline."
      />
      <Card>
        <CardContent className="p-6">
          <ProjectForm onSubmit={createProjectAction} submitLabel="Create project" />
        </CardContent>
      </Card>
    </div>
  );
}
