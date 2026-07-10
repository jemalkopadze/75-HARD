"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function InstallAppCard() {
  const [showInstructions, setShowInstructions] = useState(false);

  return (
    <Card className="space-y-4 lg:hidden">
      <div className="flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <Download className="size-6" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-normal text-foreground">
            Install 75 Hard
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">
            Add this app to your home screen for quick access.
          </p>
        </div>
      </div>

      <Button
        className="w-full"
        onClick={() => setShowInstructions((value) => !value)}
        type="button"
      >
        How to install
      </Button>

      {showInstructions ? (
        <div className="space-y-3 rounded-2xl border border-border bg-white/[0.03] p-4 text-sm text-muted">
          <div>
            <p className="font-semibold text-foreground">iPhone Safari</p>
            <p className="mt-1">Tap Share, then tap Add to Home Screen.</p>
          </div>
          <div>
            <p className="font-semibold text-foreground">Android Chrome</p>
            <p className="mt-1">Tap menu, then tap Install app or Add to Home screen.</p>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
