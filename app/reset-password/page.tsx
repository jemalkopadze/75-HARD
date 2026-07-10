"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [hasSession, setHasSession] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        setError("Reset session expired. Please request a new password reset link.");
      } else {
        setHasSession(true);
      }
      setIsCheckingSession(false);
    });
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!password || !confirmPassword) {
      setError("Both password fields are required.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords must match.");
      return;
    }

    setIsLoading(true);

    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setIsLoading(false);
      setError("Reset session expired. Please request a new password reset link.");
      return;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });

    setIsLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage("Password updated successfully.");
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
      <Card className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/25">
            <Flame className="size-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-3xl font-bold tracking-normal">
            Reset Password
          </h1>
          <p className="mt-2 text-sm text-muted">
            Enter your new password.
          </p>
        </div>

        {isCheckingSession ? (
          <p className="rounded-2xl border border-border bg-white/[0.03] p-3 text-sm font-medium text-muted">
            Checking reset session...
          </p>
        ) : null}

        {hasSession ? (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block space-y-2">
              <span className="text-sm font-semibold text-muted">
                New password
              </span>
              <input
                className="w-full rounded-2xl border border-border bg-white/[0.03] px-4 py-3 text-foreground outline-none transition focus:border-primary"
                minLength={6}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-muted">
                Confirm password
              </span>
              <input
                className="w-full rounded-2xl border border-border bg-white/[0.03] px-4 py-3 text-foreground outline-none transition focus:border-primary"
                minLength={6}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </label>

            <Button className="w-full" disabled={isLoading} type="submit">
              {isLoading ? "Updating..." : "Update Password"}
            </Button>
          </form>
        ) : null}

          {error ? (
            <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-medium text-red-200">
              {error}
            </p>
          ) : null}

          {message ? (
            <p className="rounded-2xl border border-accent-green/30 bg-accent-green/10 p-3 text-sm font-medium text-accent-green">
              {message}
            </p>
          ) : null}

        {message ? (
          <p className="text-center text-sm text-muted">
            <Link className="font-semibold text-primary" href="/login">
              Go to Login
            </Link>
          </p>
        ) : null}
      </Card>
    </main>
  );
}
