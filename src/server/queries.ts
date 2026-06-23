import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";

export async function getDashboardData(userId: string) {
  const [projects, tasks, activities] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: userId },
      include: {
        tasks: true,
      },
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
      take: 6,
    }),
    prisma.task.findMany({
      where: { project: { ownerId: userId } },
      include: {
        project: true,
        assignee: true,
      },
      orderBy: [{ dueDate: "asc" }, { updatedAt: "desc" }],
      take: 10,
    }),
    prisma.activity.findMany({
      where: { userId },
      include: {
        project: true,
        task: true,
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((task) => task.status === "DONE").length;
  const urgentTasks = tasks.filter((task) => task.priority === "URGENT").length;
  const activeProjects = projects.filter((project) => project.status === "ACTIVE");

  return {
    projects,
    tasks,
    activities,
    metrics: {
      totalProjects: projects.length,
      activeProjects: activeProjects.length,
      totalTasks,
      completedTasks,
      urgentTasks,
    },
  };
}

export async function getProjects(userId: string) {
  return prisma.project.findMany({
    where: { ownerId: userId },
    include: {
      tasks: true,
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getProjectForUser(projectId: string, userId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId },
    include: {
      tasks: {
        include: {
          assignee: true,
        },
        orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
      },
      activities: {
        include: {
          task: true,
        },
        orderBy: { createdAt: "desc" },
        take: 12,
      },
      owner: true,
    },
  });

  if (!project) {
    notFound();
  }

  return project;
}

export async function getTasks(
  userId: string,
  filters?: {
    status?: string;
    priority?: string;
    projectId?: string;
  },
) {
  return prisma.task.findMany({
    where: {
      project: { ownerId: userId },
      status: filters?.status ? (filters.status as never) : undefined,
      priority: filters?.priority ? (filters.priority as never) : undefined,
      projectId: filters?.projectId || undefined,
    },
    include: {
      project: true,
      assignee: true,
    },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }, { updatedAt: "desc" }],
  });
}

export async function getTaskForUser(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, project: { ownerId: userId } },
    include: {
      project: true,
      assignee: true,
    },
  });

  if (!task) {
    notFound();
  }

  return task;
}

export async function getAssignableContext(userId: string) {
  const [projects, user] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { name: "asc" },
    }),
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
  ]);

  return { projects, users: [user] };
}
