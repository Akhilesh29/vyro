"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useVyro } from "@/components/providers";
import { SessionRedirect } from "@/components/session-redirect";
import { Button, Field, Splash, Wordmark } from "@/components/ui";

export default function LoginPage() {
  const { ready, user, profile, login } = useVyro();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!ready || !user) return;
    router.replace(profile ? "/today" : "/onboarding");
  }, [ready, user, profile, router]);

  if (!ready || user) return <Splash />;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    const result = await login({ email, password });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push(result.onboarded ? "/today" : "/onboarding");
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-6 py-8">
      <SessionRedirect />
      <Link href="/">
        <Wordmark />
      </Link>
      <main className="flex flex-1 flex-col justify-center py-10">
        <h1 className="text-[40px] font-medium leading-none">Welcome back</h1>
        <p className="mt-3 text-muted">Your progress is still here.</p>
        <form className="mt-8 space-y-5" onSubmit={onSubmit}>
          <Field label="Email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <Field label="Password" name="password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          {error ? <p className="text-sm font-medium">{error}</p> : null}
          <Button type="submit" disabled={pending}>
            {pending ? "Logging in" : "Log in"}
          </Button>
        </form>
        <p className="mt-6 text-sm text-muted">
          New to Vyro?{" "}
          <Link className="text-ink" href="/signup">
            Create an account
          </Link>
        </p>
      </main>
    </div>
  );
}
