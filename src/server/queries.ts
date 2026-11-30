import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { Priority, TaskStatus } from "@prisma/client";

export async function getDashboardData(userId: string) {
  const [projects, tasks, activities, totalProjects, activeCount, totalTasks, completedTasks, urgentTasks, upcomingTasks] = await Promise.all([
    prisma.project.findMany({
      where: { ownerId: userId, status: "ACTIVE" },
      include: {
        tasks: true,
      },
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
      take: 6,
    }),
    prisma.task.findMany({
      where: { project: { ownerId: userId }, dueDate: { not: null }, status: { not: "DONE" } },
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
    prisma.project.count({ where: { ownerId: userId } }),
    prisma.project.count({ where: { ownerId: userId, status: "ACTIVE" } }),
    prisma.task.count({ where: { project: { ownerId: userId } } }),
    prisma.task.count({ where: { project: { ownerId: userId }, status: "DONE" } }),
    prisma.task.count({ where: { project: { ownerId: userId }, priority: "URGENT" } }),
    prisma.task.count({ where: { project: { ownerId: userId }, dueDate: { not: null }, status: { not: "DONE" } } }),
  ]);

  return {
    projects,
    tasks,
    activities,
    metrics: {
      totalProjects,
      activeProjects: activeCount,
      totalTasks,
      completedTasks,
      urgentTasks,
      upcomingTasks,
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
      status: filters?.status && Object.values(TaskStatus).includes(filters.status as TaskStatus) ? filters.status as TaskStatus : undefined,
      priority: filters?.priority && Object.values(Priority).includes(filters.priority as Priority) ? filters.priority as Priority : undefined,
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
    prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, name: true, email: true } }),
  ]);

  return { projects, users: [user] };
}
