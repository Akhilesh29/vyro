"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SessionRedirect } from "@/components/session-redirect";
import { Button, Field, Splash, Wordmark } from "@/components/ui";
import { useVyro } from "@/components/providers";

export default function SignupPage() {
  const { ready, user, profile, signup } = useVyro();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; form?: string }>({});
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!ready || !user) return;
    router.replace(profile ? "/today" : "/onboarding");
  }, [ready, user, profile, router]);

  if (!ready || user) return <Splash />;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Add your name.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid email.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setPending(true);
    const result = await signup({ name, email, password });
    setPending(false);
    if (!result.ok) {
      setErrors({ form: result.error });
      return;
    }
    router.push("/onboarding");
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-6 py-8">
      <SessionRedirect />
      <Link href="/">
        <Wordmark />
      </Link>
      <main className="flex flex-1 flex-col justify-center py-10">
        <h1 className="text-[40px] font-medium leading-none">Create your account</h1>
        <p className="mt-3 text-muted">Then a few questions, and your first workout.</p>
        <form className="mt-8 space-y-5" onSubmit={onSubmit}>
          <Field label="Name" name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} />
          <Field label="Email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />
          <Field label="Password" name="password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
          {errors.form ? <p className="text-sm font-medium">{errors.form}</p> : null}
          <Button type="submit" disabled={pending}>
            {pending ? "Creating account" : "Continue"}
          </Button>
        </form>
        <p className="mt-6 text-sm text-muted">
          Already have an account?{" "}
          <Link className="text-ink" href="/login">
            Log in
          </Link>
        </p>
      </main>
    </div>
  );
}
