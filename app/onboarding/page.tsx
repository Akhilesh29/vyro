"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { leave } from "@/lib/browser-db";
import { useVyro } from "@/components/providers";
import { Button, Choice, Splash, Wordmark } from "@/components/ui";
import { equipmentOptions, goals, injuries, levels, times } from "@/lib/labels";
import type { Equipment, Goal, Injury, Level, Minutes, Profile } from "@/lib/types";

const draftKey = "vyro.onboarding.draft";

type Answers = {
  heart?: boolean;
  chestPain?: boolean;
  dizziness?: boolean;
};

const questions: { key: keyof Answers; label: string }[] = [
  { key: "heart", label: "Has a doctor ever said you have a heart condition and should only exercise as they advise?" },
  { key: "chestPain", label: "Do you feel chest pain when you are active, or when you are resting?" },
  { key: "dizziness", label: "Do you lose balance because of dizziness, or ever lose consciousness?" },
];

export default function OnboardingPage() {
  const { ready, user, profile, saveOnboarding, logout } = useVyro();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [time, setTime] = useState<Minutes | null>(null);
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [limits, setLimits] = useState<Injury[] | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [accepted, setAccepted] = useState(false);
  const [caution, setCaution] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!ready || sessionStorage.getItem("vyro.leave") === "1") return;
    if (!user) router.replace("/signup");
    else if (profile) router.replace("/today");
  }, [ready, user, profile, router]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const raw = sessionStorage.getItem(draftKey);
    if (raw) {
      try {
        const draft = JSON.parse(raw) as {
          step?: number;
          goal?: Goal;
          level?: Level;
          time?: Minutes;
          equipment?: Equipment;
          limits?: Injury[] | null;
          answers?: Answers;
          accepted?: boolean;
          caution?: boolean;
        };
        if (draft.step !== undefined) setStep(draft.step);
        if (draft.goal) setGoal(draft.goal);
        if (draft.level) setLevel(draft.level);
        if (draft.time) setTime(draft.time);
        if (draft.equipment) setEquipment(draft.equipment);
        if (draft.limits !== undefined) setLimits(draft.limits);
        if (draft.answers) setAnswers(draft.answers);
        if (draft.accepted) setAccepted(true);
        if (draft.caution) setCaution(true);
      } catch {
        sessionStorage.removeItem(draftKey);
      }
    }
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(draftKey, JSON.stringify({ step, goal, level, time, equipment, limits, answers, accepted, caution }));
  }, [hydrated, step, goal, level, time, equipment, limits, answers, accepted, caution]);

  if (!ready || !user || profile || !hydrated) return <Splash />;

  const needsCaution = Boolean(answers.heart || answers.chestPain || answers.dizziness);
  const screeningReady =
    answers.heart !== undefined &&
    answers.chestPain !== undefined &&
    answers.dizziness !== undefined &&
    accepted &&
    (!needsCaution || caution);

  const canContinue =
    (step === 0 && goal !== null) ||
    (step === 1 && level !== null) ||
    (step === 2 && time !== null) ||
    (step === 3 && equipment !== null) ||
    (step === 4 && limits !== null && screeningReady);

  function finish() {
    if (!user || !goal || !level || !time || !equipment || !limits || !screeningReady) return;
    const next: Profile = {
      userId: user.id,
      goal,
      level,
      equipment,
      defaultTime: time,
      injuries: limits,
      screening: {
        acceptedAt: new Date().toISOString(),
        heart: Boolean(answers.heart),
        chestPain: Boolean(answers.chestPain),
        dizziness: Boolean(answers.dizziness),
      },
      reminderTime: null,
      reminderEnabled: false,
      reminderAsked: false,
    };
    saveOnboarding(next);
    sessionStorage.removeItem(draftKey);
    router.push("/today");
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[520px] flex-col px-5 pb-8 pt-6">
      <div className="flex items-center justify-between">
        <Wordmark />
        <button
          type="button"
          className="h-11 text-sm text-muted"
          onClick={() => {
            if (step === 0) {
              logout();
              leave("/");
              return;
            }
            setStep((value) => value - 1);
          }}
        >
          {step === 0 ? "Log out" : "Back"}
        </button>
      </div>
      <div className="mt-6 flex gap-1.5" aria-hidden>
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className={`h-0.5 flex-1 ${index <= step ? "bg-ink" : "bg-line"}`} />
        ))}
      </div>
      <p className="sr-only">
        Step {step + 1} of 5
      </p>

      <div className="pt-8">
        {step === 0 ? (
          <Step title="What do you want from this?" body="We use this to choose the kind of session, not to judge it.">
            {goals.map((item) => (
              <Choice key={item.id} selected={goal === item.id} title={item.title} hint={item.hint} onClick={() => setGoal(item.id)} />
            ))}
          </Step>
        ) : null}
        {step === 1 ? (
          <Step title="What is your experience?" body="Start wherever you are. You can change this later.">
            {levels.map((item) => (
              <Choice key={item.id} selected={level === item.id} title={item.title} hint={item.hint} onClick={() => setLevel(item.id)} />
            ))}
          </Step>
        ) : null}
        {step === 2 ? (
          <Step title="How long do you usually have?" body="Today can still be shorter or longer.">
            {times.map((item) => (
              <Choice key={item.id} selected={time === item.id} title={item.title} hint={item.hint} onClick={() => setTime(item.id)} />
            ))}
          </Step>
        ) : null}
        {step === 3 ? (
          <Step title="What do you have?" body="Home is enough.">
            {equipmentOptions.map((item) => (
              <Choice key={item.id} selected={equipment === item.id} title={item.title} hint={item.hint} onClick={() => setEquipment(item.id)} />
            ))}
          </Step>
        ) : null}
        {step === 4 ? (
          <div>
            <h1 className="text-[36px] font-medium leading-[1.1]">Anything we should work around?</h1>
            <p className="mt-3 text-muted">We will leave out moves that load that area. You can change this later.</p>
            <div className="mt-6 space-y-3">
              {injuries.map((item) => (
                <Choice
                  key={item.id}
                  selected={Boolean(limits?.includes(item.id))}
                  title={item.title}
                  onClick={() => setLimits((current) => {
                    const list = current ?? [];
                    return list.includes(item.id) ? list.filter((injury) => injury !== item.id) : [...list, item.id];
                  })}
                />
              ))}
              <Choice selected={limits !== null && limits.length === 0} title="None of these" onClick={() => setLimits([])} />
            </div>

            <h2 className="mt-10 text-2xl font-medium tracking-tight">A short health check</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Vyro is not medical advice and does not diagnose or treat anything.
            </p>
            <div className="mt-6 space-y-6">
              {questions.map((question) => (
                <fieldset key={question.key}>
                  <legend className="text-[15px] leading-snug">{question.label}</legend>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Choice selected={answers[question.key] === true} title="Yes" onClick={() => setAnswers((current) => ({ ...current, [question.key]: true }))} />
                    <Choice selected={answers[question.key] === false} title="No" onClick={() => setAnswers((current) => ({ ...current, [question.key]: false }))} />
                  </div>
                </fieldset>
              ))}
            </div>
            {needsCaution ? (
              <p className="mt-6 text-sm leading-relaxed">
                Thank you for saying so. Please talk with a doctor before you train. You can still use gentle sessions, and stop if something feels wrong.
              </p>
            ) : null}
            <label className="mt-6 flex items-start gap-3 text-sm leading-relaxed">
              <input type="checkbox" className="mt-1 h-5 w-5" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
              <span>I understand Vyro is not medical advice. I will stop if I feel pain. If I have a condition, pain, or I am pregnant, I will talk with a professional.</span>
            </label>
            {needsCaution ? (
              <label className="mt-4 flex items-start gap-3 text-sm leading-relaxed">
                <input type="checkbox" className="mt-1 h-5 w-5" checked={caution} onChange={(event) => setCaution(event.target.checked)} />
                <span>I will keep this gentle and talk with a doctor.</span>
              </label>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-auto pt-8">
        <Button
          disabled={!canContinue}
          onClick={() => {
            if (!canContinue) return;
            if (step < 4) setStep((value) => value + 1);
            else finish();
          }}
        >
          {step === 4 ? "See today's workout" : "Continue"}
        </Button>
      </div>
    </div>
  );
}

function Step({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="text-[36px] font-medium leading-[1.1]">{title}</h1>
      <p className="mt-3 text-muted">{body}</p>
      <div className="mt-6 space-y-3">{children}</div>
    </div>
  );
}
