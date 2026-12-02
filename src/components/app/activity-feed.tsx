import type { Activity, Project, Task } from "@prisma/client";
import { CircleDot } from "lucide-react";

import { formatDate } from "@/lib/utils";

type ActivityWithRelations = Activity & {
  project?: Project | null;
  task?: Task | null;
  user?: { name: string | null; email: string | null };
};

export function ActivityFeed({
  activities,
}: {
  activities: ActivityWithRelations[];
}) {
  if (activities.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-white p-6 text-sm text-slate-500">
        Activity will appear here as projects and tasks change.
      </div>
    );
  }

  return (
    <div className="divide-y divide-border rounded-lg border border-border bg-white">
      {activities.map((activity) => (
        <div key={activity.id} className="flex gap-3 p-4">
          <CircleDot className="mt-0.5 h-4 w-4 text-blue-600" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-800">{activity.message}</p>
            <p className="mt-1 text-xs text-slate-500">
              {activity.user?.name ?? activity.user?.email ?? "Member"} · {activity.project?.name ?? "Workspace"} · {formatDate(activity.createdAt)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
