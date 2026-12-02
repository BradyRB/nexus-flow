import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { Priority, TaskStatus } from "@prisma/client";
import { accessibleProjects } from "@/server/access";

export async function getDashboardData(userId: string) {
  const [projects, tasks, activities, totalProjects, activeCount, totalTasks, completedTasks, urgentTasks, upcomingTasks] = await Promise.all([
    prisma.project.findMany({
      where: { ...accessibleProjects(userId), status: "ACTIVE" },
      include: {
        tasks: true,
      },
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
      take: 6,
    }),
    prisma.task.findMany({
      where: { project: accessibleProjects(userId), dueDate: { not: null }, status: { not: "DONE" } },
      include: {
        project: true,
        assignee: true,
      },
      orderBy: [{ dueDate: "asc" }, { updatedAt: "desc" }],
      take: 10,
    }),
    prisma.activity.findMany({
      where: { project: accessibleProjects(userId) },
      include: {
        project: true,
        task: true,
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.project.count({ where: accessibleProjects(userId) }),
    prisma.project.count({ where: { ...accessibleProjects(userId), status: "ACTIVE" } }),
    prisma.task.count({ where: { project: accessibleProjects(userId) } }),
    prisma.task.count({ where: { project: accessibleProjects(userId), status: "DONE" } }),
    prisma.task.count({ where: { project: accessibleProjects(userId), priority: "URGENT" } }),
    prisma.task.count({ where: { project: accessibleProjects(userId), dueDate: { not: null }, status: { not: "DONE" } } }),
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
    where: accessibleProjects(userId),
    include: {
      tasks: true,
      team: { select: { id: true, name: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getProjectForUser(projectId: string, userId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ...accessibleProjects(userId) },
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
          user: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 12,
      },
      owner: true,
      team: { select: { id: true, name: true } },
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
      project: accessibleProjects(userId),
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
    where: { id: taskId, project: accessibleProjects(userId) },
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
  const [projects, user, memberships] = await Promise.all([
    prisma.project.findMany({
      where: accessibleProjects(userId),
      orderBy: { name: "asc" },
    }),
    prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, name: true, email: true } }),
    prisma.teamMember.findMany({
      where: { userId },
      select: { teamId: true, team: { select: { members: { select: { user: { select: { id: true, name: true, email: true } } } } } } },
    }),
  ]);

  const usersByProject = Object.fromEntries(projects.map((project) => [
    project.id,
    project.teamId ? (memberships.find((membership) => membership.teamId === project.teamId)?.team.members.map((member) => member.user) ?? []).sort((a, b) => Number(b.id === userId) - Number(a.id === userId)) : [user],
  ]));
  return { projects, usersByProject };
}
