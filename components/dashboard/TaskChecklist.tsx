"use client";

import { useState, useTransition } from "react";
import { Card } from "@/components/ui/Card";
import { TaskItem, type DashboardTask } from "@/components/dashboard/TaskItem";
import { toggleTaskAction } from "@/app/actions/challengeActions";
import type { TaskField } from "@/lib/challenge";

type TaskChecklistProps = {
  tasks: DashboardTask[];
  locked?: boolean;
};

export function TaskChecklist({ tasks, locked = false }: TaskChecklistProps) {
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleToggle(field: TaskField, completed: boolean) {
    setError("");
    startTransition(async () => {
      try {
        await toggleTaskAction(field, completed);
      } catch (taskError) {
        setError(
          taskError instanceof Error ? taskError.message : "Could not save task.",
        );
      }
    });
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold tracking-normal text-foreground">
          Today&apos;s tasks
        </h2>
        {isPending ? (
          <p className="text-xs font-semibold text-primary">Saving...</p>
        ) : locked ? (
          <p className="text-xs font-semibold text-accent-green">Passed</p>
        ) : null}
      </div>
      <ul className="space-y-3">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            disabled={isPending || locked}
            onToggle={handleToggle}
            task={task}
          />
        ))}
      </ul>
      {locked ? (
        <p className="rounded-2xl border border-accent-green/30 bg-accent-green/10 p-3 text-sm font-medium text-green-100">
          This day is complete. The next day opens tomorrow.
        </p>
      ) : null}
      {error ? (
        <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-medium text-red-200">
          {error}
        </p>
      ) : null}
    </Card>
  );
}
