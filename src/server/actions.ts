"use server";

import { AuthError } from "next-auth";
import bcrypt from "bcryptjs";

import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  loginSchema,
  profileSchema,
  projectFormSchema,
  signupSchema,
  taskFormSchema,
  type LoginInput,
  type ProfileInput,
  type ProjectFormInput,
  type SignupInput,
  type TaskFormInput,
} from "@/lib/validations";
import { requireUser } from "@/server/auth";

export type ActionResult = {
  ok: boolean;
  message?: string;
  redirectTo?: string;
};

function toDate(value?: string) {
  return value ? new Date(`${value}T12:00:00.000Z`) : null;
}

async function assertProjectOwner(projectId: string, userId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId },
    select: { id: true },
  });

  if (!project) {
    throw new Error("Project not found or access denied.");
  }
}

async function assertTaskOwner(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, project: { ownerId: userId } },
    select: { id: true, status: true, priority: true, projectId: true },
  });

  if (!task) {
    throw new Error("Task not found or access denied.");
  }

  return task;
}

export async function signupAction(values: SignupInput): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(values);

  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields and try again." };
  }

  const email = parsed.data.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    return { ok: false, message: "An account already exists for this email." };
  }

  const password = await bcrypt.hash(parsed.data.password, 10);

  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email,
      password,
    },
  });

  await signIn("credentials", {
    email,
    password: parsed.data.password,
    redirectTo: "/dashboard",
  });

  return { ok: true };
}

export async function loginAction(values: LoginInput, callbackUrl?: string): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(values);

  if (!parsed.success) {
    return { ok: false, message: "Enter a valid email and password." };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
      redirectTo: safeCallbackUrl(callbackUrl),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { ok: false, message: "Invalid email or password." };
    }

    throw error;
  }

  return { ok: true };
}

function safeCallbackUrl(value?: string) {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")
    ? value
    : "/dashboard";
}

export async function googleSignInAction(formData: FormData) {
  const callbackUrl = formData.get("callbackUrl");
  await signIn("google", { redirectTo: safeCallbackUrl(typeof callbackUrl === "string" ? callbackUrl : undefined) });
}

export async function linkGoogleAccountAction() {
  await requireUser();
  await signIn("google", { redirectTo: "/settings" });
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}

export async function createProjectAction(
  values: ProjectFormInput,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = projectFormSchema.parse(values);

  const project = await prisma.project.create({
    data: {
      name: parsed.name,
      description: parsed.description || null,
      status: parsed.status,
      priority: parsed.priority,
      dueDate: toDate(parsed.dueDate),
      ownerId: user.id,
      activities: {
        create: {
          type: "PROJECT_CREATED",
          message: `Created project "${parsed.name}".`,
          userId: user.id,
        },
      },
    },
  });

  return {
    ok: true,
    message: "Project created.",
    redirectTo: `/projects/${project.id}`,
  };
}

export async function updateProjectAction(
  projectId: string,
  values: ProjectFormInput,
): Promise<ActionResult> {
  const user = await requireUser();
  await assertProjectOwner(projectId, user.id);
  const parsed = projectFormSchema.parse(values);

  await prisma.project.update({
    where: { id: projectId },
    data: {
      name: parsed.name,
      description: parsed.description || null,
      status: parsed.status,
      priority: parsed.priority,
      dueDate: toDate(parsed.dueDate),
      activities: {
        create: {
          type: "PROJECT_UPDATED",
          message: `Updated project "${parsed.name}".`,
          userId: user.id,
        },
      },
    },
  });

  return {
    ok: true,
    message: "Project saved.",
    redirectTo: `/projects/${projectId}`,
  };
}

export async function deleteProjectAction(
  projectId: string,
): Promise<ActionResult> {
  const user = await requireUser();
  await assertProjectOwner(projectId, user.id);

  await prisma.project.delete({ where: { id: projectId } });

  return {
    ok: true,
    message: "Project deleted.",
    redirectTo: "/projects",
  };
}

export async function createTaskAction(values: TaskFormInput): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = taskFormSchema.parse(values);
  await assertProjectOwner(parsed.projectId, user.id);
  if (parsed.assigneeId && parsed.assigneeId !== user.id) {
    return { ok: false, message: "Invalid task assignee." };
  }

  const task = await prisma.task.create({
    data: {
      title: parsed.title,
      description: parsed.description || null,
      status: parsed.status,
      priority: parsed.priority,
      dueDate: toDate(parsed.dueDate),
      projectId: parsed.projectId,
      assigneeId: parsed.assigneeId || user.id,
      completedAt: parsed.status === "DONE" ? new Date() : null,
      activities: {
        create: {
          type: "TASK_CREATED",
          message: `Created task "${parsed.title}".`,
          userId: user.id,
          projectId: parsed.projectId,
        },
      },
    },
  });

  return {
    ok: true,
    message: "Task created.",
    redirectTo: `/projects/${task.projectId}`,
  };
}

export async function updateTaskAction(
  taskId: string,
  values: TaskFormInput,
): Promise<ActionResult> {
  const user = await requireUser();
  const existingTask = await assertTaskOwner(taskId, user.id);
  const parsed = taskFormSchema.parse(values);
  await assertProjectOwner(parsed.projectId, user.id);
  if (parsed.assigneeId && parsed.assigneeId !== user.id) {
    return { ok: false, message: "Invalid task assignee." };
  }

  const activityCreates = [];

  if (existingTask.status !== parsed.status) {
    activityCreates.push({
      type:
        parsed.status === "DONE"
          ? ("TASK_COMPLETED" as const)
          : ("TASK_STATUS_CHANGED" as const),
      message:
        parsed.status === "DONE"
          ? `Completed task "${parsed.title}".`
          : `Changed task "${parsed.title}" status.`,
      userId: user.id,
      projectId: parsed.projectId,
    });
  }

  if (existingTask.priority !== parsed.priority) {
    activityCreates.push({
      type: "TASK_PRIORITY_CHANGED" as const,
      message: `Changed task "${parsed.title}" priority.`,
      userId: user.id,
      projectId: parsed.projectId,
    });
  }

  await prisma.task.update({
    where: { id: taskId },
    data: {
      title: parsed.title,
      description: parsed.description || null,
      status: parsed.status,
      priority: parsed.priority,
      dueDate: toDate(parsed.dueDate),
      projectId: parsed.projectId,
      assigneeId: parsed.assigneeId || user.id,
      completedAt:
        parsed.status === "DONE"
          ? existingTask.status === "DONE"
            ? undefined
            : new Date()
          : null,
      activities:
        activityCreates.length > 0
          ? {
              create: activityCreates,
            }
          : undefined,
    },
  });

  return {
    ok: true,
    message: "Task saved.",
    redirectTo: `/projects/${parsed.projectId}`,
  };
}

export async function deleteTaskAction(taskId: string): Promise<ActionResult> {
  const user = await requireUser();
  await assertTaskOwner(taskId, user.id);

  await prisma.task.delete({ where: { id: taskId } });

  return {
    ok: true,
    message: "Task deleted.",
    redirectTo: "/tasks",
  };
}

export async function updateProfileAction(
  values: ProfileInput,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(values);

  if (!parsed.success) {
    return { ok: false, message: "Enter a valid display name." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name },
  });

  return { ok: true, message: "Profile updated." };
}
