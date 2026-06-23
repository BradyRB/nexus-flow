"use client";

import { Button } from "@/components/ui/button";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-6">
      <h2 className="text-base font-semibold text-red-900">Something went wrong.</h2>
      <p className="mt-1 text-sm text-red-700">
        The workspace could not load this view. Try again in a moment.
      </p>
      <Button className="mt-4" variant="secondary" onClick={() => reset()}>
        Retry
      </Button>
    </div>
  );
}
