"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Flame } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/client";

function getRegisterErrorMessage(message: string) {
  if (message.toLowerCase().includes("email rate limit exceeded")) {
    return "Too many auth emails were sent. Please wait a few minutes and try again.";
  }

  return message;
}

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    setIsLoading(false);

    if (signUpError) {
      setError(getRegisterErrorMessage(signUpError.message));
      return;
    }

    if (data.session) {
      router.replace("/");
      router.refresh();
      return;
    }

    setMessage("Account created. Check your email to confirm your account.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-10 text-foreground">
      <Card className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/25">
            <Flame className="size-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 text-3xl font-bold tracking-normal">Register</h1>
          <p className="mt-2 text-sm text-muted">
            Create your account and start the challenge.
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
            {isLoading ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link className="font-semibold text-primary" href="/login">
            Log in
          </Link>
        </p>
      </Card>
    </main>
  );
}
