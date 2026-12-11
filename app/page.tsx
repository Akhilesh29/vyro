import Link from "next/link";
import { SessionRedirect } from "@/components/session-redirect";
import { Wordmark } from "@/components/ui";

const steps = [
  { number: "01", title: "Open the app", body: "One workout is already decided." },
  { number: "02", title: "Move for a few minutes", body: "Ten, twenty, or thirty. Then you are done." },
  { number: "03", title: "Miss a week", body: "Come back to a lighter session. Progress stays." },
];

export default function HomePage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[720px] flex-col items-center px-6 py-8 text-center sm:py-12">
      <SessionRedirect />
      <Wordmark />
      <main className="flex w-full flex-1 flex-col items-center justify-center py-16">
        <h1 className="text-[40px] font-medium leading-[1.02] min-[480px]:text-[52px] sm:text-[72px]">
          <span className="block">Fitness that adapts.</span>
          <span className="block">Never start over.</span>
        </h1>
        <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-muted">
          With Vyro, you open the app and get one workout built for today. If you miss days, the plan simply adjusts. No guilt, no resets.
        </p>
        <div className="mt-10 w-full max-w-[360px]">
          <Link className="btn press" href="/signup">
            Get started
          </Link>
          <Link className="mt-3 flex h-11 items-center justify-center text-sm" href="/login">
            I already have an account
          </Link>
        </div>
        <p className="mt-4 text-sm text-muted">About three minutes to your first workout.</p>
      </main>
      <section className="w-full border-t border-line py-12">
        <ol className="space-y-8">
          {steps.map((step) => (
            <li key={step.number}>
              <p className="text-sm text-muted">{step.number}</p>
              <h2 className="mt-1 text-2xl font-medium tracking-tight">{step.title}</h2>
              <p className="mt-1 text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="w-full border-t border-line py-12">
        <h2 className="text-3xl font-medium tracking-tight">No decisions. Just open and go.</h2>
        <p className="mt-6 text-muted">Missed days are fine.</p>
        <p className="mt-1 text-muted">Safe for your body.</p>
      </section>
      <footer className="w-full border-t border-line py-8 text-sm text-muted">
        <p>Vyro is not medical advice and does not diagnose, treat, or cure anything.</p>
        <div className="mt-4 flex justify-center gap-5">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
        <p className="mt-4">designed and developed by akhilesh ❤️</p>
        <a
          className="mt-5 inline-flex rounded-full border border-ink px-4 py-2 text-ink"
          href="https://buymeacoffee.com/akhilesh29"
          target="_blank"
          rel="noreferrer"
        >
          Buy me a coffee
        </a>
      </footer>
    </div>
  );
}
