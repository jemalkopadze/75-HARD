"use client";

import { useState, useTransition } from "react";
import { completeDayAction } from "@/app/actions/challengeActions";
import { Button } from "@/components/ui/Button";

type CompleteDayButtonProps = {
  canComplete: boolean;
  isCompleted: boolean;
};

export function CompleteDayButton({
  canComplete,
  isCompleted,
}: CompleteDayButtonProps) {
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const isDisabled = isPending || isCompleted;

  function handleCompleteDay() {
    setError("");

    if (!canComplete) {
      setError("Complete all required tasks first.");
      return;
    }

    startTransition(async () => {
      try {
        await completeDayAction();
      } catch (completeError) {
        setError(
          completeError instanceof Error
            ? completeError.message
            : "Could not complete day.",
        );
      }
    });
  }

  return (
    <div className="space-y-3">
      <Button
        className={`w-full ${
          isDisabled ? "cursor-not-allowed opacity-60 hover:brightness-100" : ""
        }`}
        disabled={isDisabled}
        onClick={handleCompleteDay}
        type="button"
      >
        {isPending
          ? "Completing..."
          : isCompleted
            ? "Day Complete"
            : "Complete Day"}
      </Button>
      {error ? (
        <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-medium text-red-200">
          {error}
        </p>
      ) : null}
    </div>
  );
}
