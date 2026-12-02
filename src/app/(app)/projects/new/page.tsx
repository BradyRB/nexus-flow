import { PageHeader } from "@/components/app/page-header";
import { ProjectForm } from "@/components/forms/project-form";
import { Card, CardContent } from "@/components/ui/card";
import { createProjectAction } from "@/server/actions";
import { requireUser } from "@/server/auth";
import { prisma } from "@/lib/prisma";

export default async function NewProjectPage({ searchParams }: { searchParams: Promise<{ teamId?: string }> }) {
  const user = await requireUser();
  const { teamId } = await searchParams;
  const memberships = await prisma.teamMember.findMany({ where: { userId: user.id }, select: { team: { select: { id: true, name: true } } }, orderBy: { team: { name: "asc" } } });
  const selectedTeam = memberships.some(({ team }) => team.id === teamId) ? teamId : "";
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Create project"
        description="Define the project goal, delivery priority, status, and deadline."
      />
      <Card>
        <CardContent className="p-6">
          <ProjectForm teams={memberships.map(({ team }) => team)} defaultValues={{ teamId: selectedTeam }} onSubmit={createProjectAction} submitLabel="Create project" />
        </CardContent>
      </Card>
    </div>
  );
}
