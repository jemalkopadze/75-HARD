"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Flame } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";

function getResetErrorMessage(message: string) {
  if (message.toLowerCase().includes("email rate limit exceeded")) {
    return "Too many reset emails were sent. Please wait a few minutes before trying again.";
  }

  return message;
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }

    setIsLoading(true);

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email,
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      },
    );

    setIsLoading(false);

    if (resetError) {
      setError(getResetErrorMessage(resetError.message));
      return;
    }

    setMessage("Password reset link sent. Check your email.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
      <Card className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/25">
            <Flame className="size-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-3xl font-bold tracking-normal">
            Forgot Password
          </h1>
          <p className="mt-2 text-sm text-muted">
            Enter your email and we will send you a password reset link.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-muted">Email</span>
            <input
              className="w-full rounded-2xl border border-border bg-white/[0.03] px-4 py-3 text-foreground outline-none transition focus:border-primary"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>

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

          <Button className="w-full" disabled={isLoading} type="submit">
            {isLoading ? "Sending..." : "Send Reset Link"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted">
          <Link className="font-semibold text-primary" href="/login">
            Back to Login
          </Link>
        </p>
      </Card>
    </main>
  );
}
