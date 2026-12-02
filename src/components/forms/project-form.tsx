"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
import { priorities, projectStatuses } from "@/lib/constants";
import {
  projectFormSchema,
  type ProjectFormInput,
} from "@/lib/validations";

export function ProjectForm({
  defaultValues,
  onSubmit,
  submitLabel,
  teams,
}: {
  defaultValues?: Partial<ProjectFormInput>;
  onSubmit: (values: ProjectFormInput) => Promise<ActionResult>;
  submitLabel: string;
  teams?: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const form = useForm<ProjectFormInput>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      description: defaultValues?.description ?? "",
      status: defaultValues?.status ?? "PLANNING",
      priority: defaultValues?.priority ?? "MEDIUM",
      dueDate: defaultValues?.dueDate ?? "",
      teamId: defaultValues?.teamId ?? "",
    },
  });

  return (
    <form
      onSubmit={form.handleSubmit((values) => {
        setMessage("Saving changes...");
        startTransition(async () => {
          const result = await onSubmit(values);

          if (!result.ok) {
            setMessage(result.message ?? "Unable to save project.");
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
        <Label htmlFor="name">Project name</Label>
        <Input id="name" disabled={pending} {...form.register("name")} />
        {form.formState.errors.name ? (
          <p className="text-sm text-red-600">{form.formState.errors.name.message}</p>
        ) : null}
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" disabled={pending} {...form.register("description")} />
      </div>
      {teams && teams.length > 0 ? (
        <div className="space-y-2">
          <Label>Workspace</Label>
          <Select value={form.watch("teamId") || "personal"} disabled={pending} onValueChange={(value) => form.setValue("teamId", value === "personal" ? "" : value)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="personal">Personal</SelectItem>
              {teams.map((team) => <SelectItem key={team.id} value={team.id}>{team.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <p className="text-xs text-slate-500">Team members can view and manage this project and its tasks.</p>
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            value={form.watch("status")}
            disabled={pending}
            onValueChange={(value) =>
              form.setValue("status", value as ProjectFormInput["status"])
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {projectStatuses.map((status) => (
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
              form.setValue("priority", value as ProjectFormInput["priority"])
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
      <Button disabled={pending}>{pending ? "Saving..." : submitLabel}</Button>
    </form>
  );
}
