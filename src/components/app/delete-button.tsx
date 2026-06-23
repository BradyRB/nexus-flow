"use client";

import { useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import type { ActionResult } from "@/server/actions";
import { Button } from "@/components/ui/button";

export function DeleteButton({
  title,
  description,
  action,
  compact = false,
}: {
  title: string;
  description: string;
  action: () => Promise<ActionResult>;
  compact?: boolean;
}) {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [hidden, hideOptimistically] = useOptimistic(false, () => true);
  const [pending, startTransition] = useTransition();

  if (hidden) {
    return compact ? null : (
      <p className="text-sm text-slate-500" aria-live="polite">
        Deleting...
      </p>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      <Button
        type="button"
        variant={compact ? "ghost" : "destructive"}
        size={compact ? "icon" : "sm"}
        aria-label={title}
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`${title}\n\n${description}`)) {
            return;
          }

          setMessage("Deleting...");
          startTransition(async () => {
            hideOptimistically(true);
            const result = await action();

            if (!result.ok) {
              setMessage(result.message ?? "Unable to delete.");
              router.refresh();
              return;
            }

            if (result.redirectTo) {
              router.push(result.redirectTo);
            }
            router.refresh();
          });
        }}
      >
        <Trash2 className="h-4 w-4" />
        {compact ? null : pending ? "Deleting..." : "Delete"}
      </Button>
      {message && !compact ? (
        <span className="text-sm text-slate-500" aria-live="polite">
          {message}
        </span>
      ) : null}
    </div>
  );
}
