"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Project, User } from "@prisma/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import type { ActionResult } from "@/server/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { priorities, taskStatuses } from "@/lib/constants";
import { taskFormSchema, type TaskFormInput } from "@/lib/validations";

export function TaskForm({
  projects,
  usersByProject,
  defaultValues,
  onSubmit,
  submitLabel,
}: {
  projects: Project[];
  usersByProject: Record<string, Pick<User, "id" | "name" | "email">[]>;
  defaultValues?: Partial<TaskFormInput>;
  onSubmit: (values: TaskFormInput) => Promise<ActionResult>;
  submitLabel: string;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const form = useForm<TaskFormInput>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: defaultValues?.title ?? "",
      description: defaultValues?.description ?? "",
      status: defaultValues?.status ?? "TODO",
      priority: defaultValues?.priority ?? "MEDIUM",
      dueDate: defaultValues?.dueDate ?? "",
      projectId: defaultValues?.projectId ?? projects[0]?.id ?? "",
      assigneeId: defaultValues?.assigneeId ?? usersByProject[defaultValues?.projectId ?? projects[0]?.id ?? ""]?.[0]?.id ?? "",
    },
  });

  return (
    <form
      onSubmit={form.handleSubmit((values) => {
        setMessage("Saving changes...");
        startTransition(async () => {
          const result = await onSubmit(values);

          if (!result.ok) {
            setMessage(result.message ?? "Unable to save task.");
            return;
          }

          setMessage(result.message ?? "Saved.");
          if (result.redirectTo) {
            router.push(result.redirectTo);
            router.refresh();
          }
        });
      })}
      className="space-y-5"
    >
      <div className="space-y-2">
        <Label htmlFor="title">Task title</Label>
        <Input id="title" disabled={pending} {...form.register("title")} />
        {form.formState.errors.title ? (
          <p className="text-sm text-red-600">{form.formState.errors.title.message}</p>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" disabled={pending} {...form.register("description")} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Project</Label>
          <Select
            value={form.watch("projectId")}
            disabled={pending}
            onValueChange={(value) => {
              form.setValue("projectId", value);
              const nextUsers = usersByProject[value] ?? [];
              if (!nextUsers.some((user) => user.id === form.getValues("assigneeId"))) {
                form.setValue("assigneeId", nextUsers[0]?.id ?? "");
              }
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Choose a project" />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Assignee</Label>
          <Select
            value={form.watch("assigneeId")}
            disabled={pending}
            onValueChange={(value) => form.setValue("assigneeId", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(usersByProject[form.watch("projectId")] ?? []).map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.name ?? user.email}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={form.watch("status")}
            disabled={pending}
            onValueChange={(value) =>
              form.setValue("status", value as TaskFormInput["status"])
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {taskStatuses.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Priority</Label>
          <Select
            value={form.watch("priority")}
            disabled={pending}
            onValueChange={(value) =>
              form.setValue("priority", value as TaskFormInput["priority"])
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {priorities.map((priority) => (
                <SelectItem key={priority.value} value={priority.value}>
                  {priority.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="dueDate">Due date</Label>
          <Input id="dueDate" type="date" disabled={pending} {...form.register("dueDate")} />
        </div>
      </div>
      {projects.length === 0 ? (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Create a project before adding tasks.
        </p>
      ) : null}
      {message ? (
        <p
          className={
            message.includes("Unable")
              ? "text-sm text-red-600"
              : "text-sm text-slate-500"
          }
          aria-live="polite"
        >
          {message}
        </p>
      ) : null}
      <Button disabled={pending || projects.length === 0}>
        {pending ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
