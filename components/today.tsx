"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatLongDate, todayISO } from "@/lib/dates";
import { formatDose, missedDays } from "@/lib/engine";
import { getExercise } from "@/lib/exercises";
import { energyOptions, sorenessOptions, times } from "@/lib/labels";
import type { Energy, Minutes, Soreness } from "@/lib/types";
import { useVyro } from "./providers";
import { Button, Chip } from "./ui";

export function Today() {
  const { user, profile, workouts, checkins, welcomeDate, submitCheckin, skipCheckin, markWelcome, makeEasier, swapExercise, updateWorkout, track } = useVyro();
  const router = useRouter();
  const today = todayISO();
  const workout = workouts.find((item) => item.date === today);
  const checkin = checkins.find((item) => item.date === today);
  const missed = missedDays(workouts, today);
  const welcomed = welcomeDate === today;

  if (!user || !profile) return null;

  if (!workout && missed >= 3 && !welcomed) {
    return <Welcome name={user.name} onContinue={markWelcome} track={track} />;
  }

  if (!workout && !checkin) {
    return <CheckIn required={missed >= 7} onSubmit={submitCheckin} onSkip={skipCheckin} />;
  }

  if (!workout) return null;

  const minutes = workout.durationPlanned;

  function start() {
    if (workout && workout.status === "ready") {
      updateWorkout({ ...workout, status: "in_progress", startedAt: new Date().toISOString() });
    }
    if (workout) router.push(`/workout/${workout.id}`);
  }

  return (
    <div>
      <p className="text-sm text-muted">{formatLongDate(today)}</p>
      <h1 className="mt-3 text-[44px] font-medium leading-[1.05]">{workout.status === "completed" ? "You moved today." : workout.title}</h1>
      <p className="mt-3 text-muted">
        {workout.status === "completed" ? `${minutes} minutes. That is enough.` : workout.subtitle}
      </p>

      {workout.status === "completed" ? (
        <button type="button" className="mt-8 h-11 text-sm font-medium" onClick={() => router.push("/progress")}>
          See progress
        </button>
      ) : (
        <div className="mt-8">
          <Button onClick={start}>{workout.status === "in_progress" ? "Continue" : "Start"}</Button>
          {workout.eased ? (
            <p className="mt-4 text-center text-sm text-muted">This session is already easier.</p>
          ) : (
            <button type="button" className="mt-3 h-11 w-full text-sm text-muted" onClick={() => makeEasier(workout.id)}>
              Make it easier
            </button>
          )}
        </div>
      )}

      <ul className="mt-8 border-y border-line">
        {workout.items.map((item) => {
          const exercise = getExercise(item.exerciseId);
          const detail = item.result === "skipped" ? "Skipped" : item.result === "too_hard" ? "Stopped here" : formatDose(item);
          return (
            <li key={item.id} className="flex items-center justify-between gap-4 border-b border-line py-4 last:border-b-0">
              <div>
                <p className="font-medium">{exercise.name}</p>
                <p className="text-sm text-muted">{detail}</p>
              </div>
              {workout.status !== "completed" && !item.result ? (
                <button type="button" className="h-11 shrink-0 px-2 text-sm" onClick={() => swapExercise(workout.id, item.id)}>
                  Swap
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>

      <details className="mt-6">
        <summary className="text-sm text-muted">Why this session</summary>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed">
          {workout.generatedByRules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </details>

    </div>
  );
}

function Welcome({ name, onContinue, track }: { name: string; onContinue: () => void; track: (type: string) => void }) {
  const first = name.trim().split(" ")[0];
  const logged = useRef(false);
  useEffect(() => {
    if (logged.current) return;
    logged.current = true;
    track("comeback_shown");
  }, [track]);

  return (
    <div className="flex min-h-[70dvh] flex-col">
      <h1 className="text-[44px] font-medium leading-[1.05]">Welcome back{first ? `, ${first}` : ""}.</h1>
      <p className="mt-4 text-lg text-muted">You were away. That is fine.</p>
      <p className="mt-2 text-muted">Today is shorter and lighter. Nothing was reset.</p>
      <div className="mt-auto pt-10">
        <Button onClick={onContinue}>Continue</Button>
      </div>
    </div>
  );
}

function CheckIn({
  required,
  onSubmit,
  onSkip,
}: {
  required: boolean;
  onSubmit: (input: { timeAvailable: Minutes; energy: Energy; soreness: Soreness }) => void;
  onSkip: () => void;
}) {
  const [time, setTime] = useState<Minutes | null>(null);
  const [energy, setEnergy] = useState<Energy | null>(null);
  const [soreness, setSoreness] = useState<Soreness | null>(null);
  const ready = time !== null && energy !== null && soreness !== null;

  return (
    <div>
      <h1 className="text-[40px] font-medium leading-[1.05]">{required ? "Before we start" : "A quick check-in"}</h1>
      <p className="mt-3 text-muted">
        {required
          ? "You have been away for a while. Tell us how today feels, and we will keep this light."
          : "Optional. Skip it if you want to start."}
      </p>

      <fieldset className="mt-8">
        <legend className="text-sm text-muted">How much time today?</legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {times.map((option) => (
            <Chip key={option.id} selected={time === option.id} onClick={() => setTime(option.id)}>
              {option.id} min
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-sm text-muted">How is your energy?</legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {energyOptions.map((option) => (
            <Chip key={option.id} selected={energy === option.id} onClick={() => setEnergy(option.id)}>
              {option.title}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-sm text-muted">Any soreness?</legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {sorenessOptions.map((option) => (
            <Chip key={option.id} selected={soreness === option.id} onClick={() => setSoreness(option.id)}>
              {option.title}
            </Chip>
          ))}
        </div>
      </fieldset>

      <div className="mt-10">
        <Button
          disabled={!ready}
          onClick={() => {
            if (time === null || energy === null || soreness === null) return;
            onSubmit({ timeAvailable: time, energy, soreness });
          }}
        >
          Build today&apos;s workout
        </Button>
        {required ? null : (
          <button type="button" className="mt-3 h-11 w-full text-sm text-muted" onClick={onSkip}>
            Skip
          </button>
        )}
      </div>
    </div>
  );
}
