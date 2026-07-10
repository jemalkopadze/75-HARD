"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { Flame } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectedFrom = searchParams.get("redirectedFrom") ?? "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setIsLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.replace(redirectedFrom);
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
      <Card className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/25">
            <Flame className="size-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-3xl font-bold tracking-normal">Log in</h1>
          <p className="mt-2 text-sm text-muted">
            Continue your 75 Hard challenge.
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

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-muted">Password</span>
            <input
              className="w-full rounded-2xl border border-border bg-white/[0.03] px-4 py-3 text-foreground outline-none transition focus:border-primary"
              minLength={6}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>

          <div className="text-right">
            <Link className="text-sm font-semibold text-primary" href="/forgot-password">
              Forgot password?
            </Link>
          </div>

          {error ? (
            <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-medium text-red-200">
              {error}
            </p>
          ) : null}

          <Button className="w-full" disabled={isLoading} type="submit">
            {isLoading ? "Logging in..." : "Log In"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted">
          No account yet?{" "}
          <Link className="font-semibold text-primary" href="/register">
            Register
          </Link>
        </p>
      </Card>
    </main>
  );
}
