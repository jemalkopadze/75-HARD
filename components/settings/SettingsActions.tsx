"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, RotateCcw } from "lucide-react";
import { restartChallengeAction } from "@/app/actions/settingsActions";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";

export function SettingsActions() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [restartError, setRestartError] = useState("");

  async function handleLogout() {
    setIsLoggingOut(true);

    const supabase = createClient();
    await supabase.auth.signOut();

    router.replace("/login");
    router.refresh();
  }

  async function handleRestartChallenge() {
    const confirmed = window.confirm(
      "Restart your challenge? Your current active challenge will be marked as failed and a new challenge will start today.",
    );

    if (!confirmed) {
      return;
    }

    setRestartError("");
    setIsRestarting(true);

    try {
      await restartChallengeAction();
      router.replace("/");
      router.refresh();
    } catch (error) {
      setRestartError(
        error instanceof Error ? error.message : "Could not restart challenge.",
      );
      setIsRestarting(false);
    }
  }

  return (
    <div className="grid gap-3">
      <Button
        className="w-full bg-red-500 shadow-red-500/20 focus-visible:outline-red-500"
        disabled={isRestarting}
        onClick={handleRestartChallenge}
        type="button"
      >
        <RotateCcw className="mr-2 inline size-4" aria-hidden="true" />
        {isRestarting ? "Restarting..." : "Restart Challenge"}
      </Button>
      {restartError ? (
        <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-medium text-red-200">
          {restartError}
        </p>
      ) : null}
      <Button
        className="w-full bg-white/10 text-muted shadow-none hover:text-foreground focus-visible:outline-white/30"
        disabled={isLoggingOut}
        onClick={handleLogout}
        type="button"
      >
        <LogOut className="mr-2 inline size-4" aria-hidden="true" />
        {isLoggingOut ? "Logging out..." : "Log Out"}
      </Button>
    </div>
  );
}
