import { Badge, type BadgeProps } from "@/components/ui/badge";
import { labelFor, priorities, projectStatuses, taskStatuses } from "@/lib/constants";

type BadgeKind = "project" | "task" | "priority";

const variantMap: Record<string, BadgeProps["variant"]> = {
  ACTIVE: "success",
  COMPLETED: "success",
  PLANNING: "default",
  ON_HOLD: "warning",
  BACKLOG: "neutral",
  TODO: "default",
  IN_PROGRESS: "purple",
  REVIEW: "warning",
  DONE: "success",
  LOW: "neutral",
  MEDIUM: "default",
  HIGH: "warning",
  URGENT: "danger",
};

export function StatusBadge({
  value,
  kind,
}: {
  value: string;
  kind: BadgeKind;
}) {
  const source =
    kind === "project" ? projectStatuses : kind === "task" ? taskStatuses : priorities;

  return <Badge variant={variantMap[value]}>{labelFor(source, value)}</Badge>;
}
