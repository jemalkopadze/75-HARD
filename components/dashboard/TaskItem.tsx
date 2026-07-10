"use client";

import { Check } from "lucide-react";
import type { TaskField } from "@/lib/challenge";

export type DashboardTask = {
  id: number | TaskField;
  label: string;
  completed?: boolean;
  field?: TaskField;
  optional?: boolean;
};

type TaskItemProps = {
  task: DashboardTask;
  disabled?: boolean;
  onToggle?: (field: TaskField, completed: boolean) => void;
};

export function TaskItem({ task, disabled = false, onToggle }: TaskItemProps) {
  const isCompleted = task.completed ?? true;
  const canToggle = Boolean(task.field && onToggle);

  return (
    <li>
      <button
        className={`flex w-full items-center gap-3 rounded-2xl border border-border bg-white/[0.03] p-4 text-left transition ${
          canToggle && !disabled ? "hover:border-primary/50 hover:bg-white/[0.05]" : ""
        }`}
        disabled={!canToggle || disabled}
        onClick={() => {
          if (task.field) {
            onToggle?.(task.field, !isCompleted);
          }
        }}
        type="button"
        aria-label={`${isCompleted ? "Mark incomplete" : "Mark complete"} ${task.label}`}
      >
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full transition ${
            isCompleted
              ? "bg-accent-green/15 text-accent-green"
              : "bg-white/10 text-muted"
          }`}
        >
          {isCompleted ? <Check className="size-5" aria-hidden="true" /> : null}
        </span>
        <span className="flex flex-1 items-center justify-between gap-3">
          <span className="text-sm font-semibold text-foreground">
            {task.label}
          </span>
          {task.optional ? (
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-muted">
              Optional
            </span>
          ) : null}
        </span>
      </button>
    </li>
  );
}
