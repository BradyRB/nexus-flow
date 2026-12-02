"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Copy, Link2, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { teamNameSchema } from "@/lib/validations";
import { acceptTeamInviteAction, createTeamAction, createTeamInviteAction } from "@/server/teams";

export function CreateTeamForm() {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const router = useRouter();
  const form = useForm<{ name: string }>({ resolver: zodResolver(teamNameSchema), defaultValues: { name: "" } });
  return <form className="flex flex-wrap items-end gap-3" onSubmit={form.handleSubmit((values) => startTransition(async () => {
    try {
      const result = await createTeamAction(values);
      if (result.redirectTo) router.push(result.redirectTo);
      else setMessage(result.message ?? "Unable to create team.");
    } catch { setMessage("Unable to create team. Try again."); }
  }))}>
    <div className="min-w-52 flex-1 space-y-2"><Label htmlFor="team-name">Team name</Label><Input id="team-name" disabled={pending} {...form.register("name")} />{form.formState.errors.name ? <p className="text-sm text-red-700">{form.formState.errors.name.message}</p> : null}</div>
    <Button disabled={pending}>{pending ? "Creating..." : "Create team"}</Button>
    {message ? <p role="alert" className="w-full text-sm text-red-700">{message}</p> : null}
  </form>;
}

export function InviteControl({ teamId }: { teamId: string }) {
  const [pending, startTransition] = useTransition();
  const [link, setLink] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();
  return <div className="space-y-3">
    <Button variant="secondary" disabled={pending} onClick={() => startTransition(async () => {
      try {
        const result = await createTeamInviteAction(teamId);
        setLink(`${window.location.origin}/join/${result.token}`);
        setMessage("");
        router.refresh();
      } catch { setMessage("Could not create an invitation."); }
    })}><Link2 className="h-4 w-4" />{pending ? "Creating..." : "Create invitation link"}</Button>
    {link ? <div className="flex flex-wrap gap-2"><Input aria-label="Invitation link" readOnly value={link} className="min-w-0 flex-1" /><Button type="button" variant="secondary" size="icon" title="Copy invitation link" aria-label="Copy invitation link" onClick={async () => { try { await navigator.clipboard.writeText(link); setMessage("Link copied."); } catch { setMessage("Select and copy the link above."); } }}><Copy className="h-4 w-4" /></Button><p className="w-full text-xs text-slate-500">Anyone with this link can join once. It expires in 7 days. Copy it now; it will not be shown again.</p></div> : null}
    {message ? <p role="status" className="text-sm text-slate-600">{message}</p> : null}
  </div>;
}

export function AcceptInvite({ token }: { token: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const router = useRouter();
  return <div className="space-y-3"><Button disabled={pending} onClick={() => startTransition(async () => {
    try {
      const result = await acceptTeamInviteAction(token);
      if (result.redirectTo) router.push(result.redirectTo);
      else setMessage(result.message ?? "Unable to accept invitation.");
    } catch { setMessage("Unable to accept invitation. Try again."); }
  })}>{pending ? "Joining..." : "Join team"}</Button>{message ? <p role="alert" className="text-sm text-red-700">{message}</p> : null}</div>;
}

export function TeamActionButton({ label, confirm, action }: { label: string; confirm: string; action: () => Promise<void | { redirectTo?: string }> }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const router = useRouter();
  return <div className="flex items-center gap-2"><Button variant="ghost" size="sm" title={label} disabled={pending} onClick={() => {
    if (!window.confirm(confirm)) return;
    startTransition(async () => {
      try { const result = await action(); if (result?.redirectTo) router.push(result.redirectTo); else router.refresh(); }
      catch { setMessage("Action failed. Try again."); }
    });
  }}><UserMinus className="h-4 w-4" />{pending ? "Please wait..." : label}</Button>{message ? <span role="alert" className="text-sm text-red-700">{message}</span> : null}</div>;
}
