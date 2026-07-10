"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteWeightEntryAction,
  saveTodayWeightAction,
  updateWeightEntryAction,
} from "@/app/actions/progressActions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { WeightEntry, WeightProgress } from "@/lib/progress";

type WeightTrackingCardProps = {
  weight: WeightProgress;
};

function formatWeight(value: number | null) {
  if (value === null) {
    return "";
  }

  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function validateWeightInput(value: string) {
  const nextWeight = Number(value);

  if (!value.trim() || !Number.isFinite(nextWeight) || nextWeight < 20 || nextWeight > 300) {
    return null;
  }

  return nextWeight;
}

export function WeightTrackingCard({ weight }: WeightTrackingCardProps) {
  const router = useRouter();
  const [weightValue, setWeightValue] = useState(formatWeight(weight.todayWeight));
  const [editingEntry, setEditingEntry] = useState<WeightEntry | null>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const hasChart = weight.chart.length > 1;
  const points = weight.chart
    .map((entry, index) => {
      const x = (index / (weight.chart.length - 1)) * 280 + 10;
      const weights = weight.chart.map((item) => item.weight);
      const min = Math.min(...weights);
      const max = Math.max(...weights);
      const range = max - min || 1;
      const y = 90 - ((entry.weight - min) / range) * 60 + 10;

      return `${x},${y}`;
    })
    .join(" ");

  function cancelEdit() {
    setEditingEntry(null);
    setWeightValue(formatWeight(weight.todayWeight));
    setError("");
  }

  function startEdit(entry: WeightEntry) {
    setEditingEntry(entry);
    setWeightValue(formatWeight(entry.weight));
    setError("");
  }

  function handleSave() {
    const nextWeight = validateWeightInput(weightValue);
    setError("");

    if (nextWeight === null) {
      setError("Please enter a valid weight between 20 and 300 kg.");
      return;
    }

    startTransition(async () => {
      try {
        if (editingEntry) {
          await updateWeightEntryAction(editingEntry.id, nextWeight);
          setEditingEntry(null);
        } else {
          await saveTodayWeightAction(nextWeight);
        }
        router.refresh();
      } catch (saveError) {
        setError(
          saveError instanceof Error
            ? saveError.message
            : "Could not save weight.",
        );
      }
    });
  }

  function handleDelete(entry: WeightEntry) {
    const confirmed = window.confirm(
      `Delete weight entry for ${formatDate(entry.date)}?`,
    );

    if (!confirmed) {
      return;
    }

    setError("");
    startTransition(async () => {
      try {
        await deleteWeightEntryAction(entry.id);
        if (editingEntry?.id === entry.id) {
          cancelEdit();
        }
        router.refresh();
      } catch (deleteError) {
        setError(
          deleteError instanceof Error
            ? deleteError.message
            : "Could not delete weight.",
        );
      }
    });
  }

  return (
    <Card className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">Weight tracking</p>
          <p className="mt-2 text-4xl font-bold tracking-normal text-foreground">
            {weight.currentKg === null ? "--" : weight.currentKg} kg
          </p>
        </div>
        <p className="rounded-2xl bg-accent-green/15 px-3 py-2 text-sm font-bold text-accent-green">
          {weight.changeKg} kg
        </p>
      </div>

      <p className="text-sm leading-6 text-muted">
        Track your weight daily to see your transformation.
      </p>

      <div className="grid gap-3">
        <label className="grid gap-2 text-sm font-semibold text-foreground">
          {editingEntry ? "Edit weight" : "Today's weight"}
          <div className="flex items-center rounded-2xl border border-border bg-white/[0.03] px-4 py-3 focus-within:border-primary">
            <input
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
              disabled={isPending}
              inputMode="decimal"
              onChange={(event) => setWeightValue(event.target.value)}
              placeholder="Enter today's weight"
              type="number"
              value={weightValue}
            />
            <span className="text-sm font-semibold text-muted">kg</span>
          </div>
        </label>

        {editingEntry ? (
          <p className="text-xs font-semibold text-primary">
            Editing weight for {formatDate(editingEntry.date)}
          </p>
        ) : null}

        <div className={editingEntry ? "grid grid-cols-2 gap-3" : "grid gap-3"}>
          <Button disabled={isPending} onClick={handleSave} type="button">
            {isPending
              ? "Saving..."
              : editingEntry
                ? "Update Weight"
                : "Save Weight"}
          </Button>
          {editingEntry ? (
            <Button
              className="bg-white/10 text-muted shadow-none hover:text-foreground focus-visible:outline-white/30"
              disabled={isPending}
              onClick={cancelEdit}
              type="button"
            >
              Cancel
            </Button>
          ) : null}
        </div>

        {error ? (
          <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-medium text-red-200">
            {error}
          </p>
        ) : null}
      </div>

      <div className="rounded-2xl border border-border bg-white/[0.03] p-3">
        <p className="text-base font-bold text-foreground">
          {weight.entriesCount}
        </p>
        <p className="mt-1 text-xs text-muted">Weight entries</p>
      </div>

      {hasChart ? (
        <svg className="h-32 w-full" viewBox="0 0 300 120" aria-hidden="true">
          <polyline
            fill="none"
            points={points}
            stroke="var(--primary)"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="4"
          />
          {weight.chart.map((entry, index) => {
            const x = (index / (weight.chart.length - 1)) * 280 + 10;
            const weights = weight.chart.map((item) => item.weight);
            const min = Math.min(...weights);
            const max = Math.max(...weights);
            const range = max - min || 1;
            const y = 90 - ((entry.weight - min) / range) * 60 + 10;

            return (
              <circle
                key={entry.id}
                cx={x}
                cy={y}
                fill="var(--primary)"
                r="4"
              />
            );
          })}
        </svg>
      ) : (
        <div className="flex h-32 items-center justify-center rounded-2xl bg-white/[0.03] px-4 text-center text-sm font-medium text-muted">
          {weight.entriesCount === 0
            ? "Add your first weight entry to see a chart."
            : "Add one more weight entry to build your chart."}
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-sm font-bold text-foreground">Weight History</h3>
        {weight.history.length === 0 ? (
          <p className="rounded-2xl border border-border bg-white/[0.03] p-3 text-sm text-muted">
            No weight entries yet.
          </p>
        ) : (
          <div className="space-y-3">
            {weight.history.map((entry) => (
              <div
                className="rounded-2xl border border-border bg-white/[0.03] p-3"
                key={entry.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {formatDate(entry.date)}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Day {entry.dayNumber}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-foreground">
                    {formatWeight(entry.weight)} kg
                  </p>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    className="rounded-2xl bg-white/10 px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-white/15 disabled:opacity-60"
                    disabled={isPending}
                    onClick={() => startEdit(entry)}
                    type="button"
                  >
                    Edit
                  </button>
                  <button
                    className="rounded-2xl bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20 disabled:opacity-60"
                    disabled={isPending}
                    onClick={() => handleDelete(entry)}
                    type="button"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
