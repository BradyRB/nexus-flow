"use client";

import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { profileSchema, type ProfileInput } from "@/lib/validations";
import { updateProfileAction } from "@/server/actions";

export function SettingsForm({ name }: { name?: string | null }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: name ?? "",
    },
  });

  return (
    <form
      onSubmit={form.handleSubmit((values) => {
        startTransition(async () => {
          const result = await updateProfileAction(values);
          setMessage(result.message ?? null);
        });
      })}
      className="space-y-4"
    >
      <div className="space-y-2">
        <Label htmlFor="name">Display name</Label>
        <Input id="name" {...form.register("name")} />
        {form.formState.errors.name ? (
          <p className="text-sm text-red-600">{form.formState.errors.name.message}</p>
        ) : null}
      </div>
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
      <Button disabled={pending}>{pending ? "Saving..." : "Save settings"}</Button>
    </form>
  );
}
