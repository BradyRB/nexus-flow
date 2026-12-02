import type { Prisma } from "@prisma/client";

export function accessibleProjects(userId: string): Prisma.ProjectWhereInput {
  return {
    OR: [
      { ownerId: userId, teamId: null },
      { team: { members: { some: { userId } } } },
    ],
  };
}
