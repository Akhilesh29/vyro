"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getExercise } from "@/lib/exercises";
import type { Rating, Workout, WorkoutItem } from "@/lib/types";
import { useVyro } from "./providers";
import { Button, Splash, Wordmark } from "./ui";

export function Player({ id }: { id: string }) {
  const { ready, user, profile, workouts } = useVyro();
  const router = useRouter();
  const workout = workouts.find((item) => item.id === id);

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/login");
    else if (!profile) router.replace("/onboarding");
    else if (!workout) router.replace("/today");
  }, [ready, user, profile, workout, router]);

  if (!ready || !user || !profile || !workout) return <Splash />;
  return <Session key={workout.id} workout={workout} reminderDefault={profile.reminderTime ?? "07:30"} asked={profile.reminderAsked} />;
}

function Session({ workout, reminderDefault, asked }: { workout: Workout; reminderDefault: string; asked: boolean }) {
  const { updateWorkout, setReminder } = useVyro();
  const router = useRouter();
  const start = resume(workout);
  const workoutRef = useRef<Workout>(workout);
  const [index, setIndex] = useState(start.index);
  const [setNo, setSetNo] = useState(start.setNo);
  const [phase, setPhase] = useState(start.phase);
  const [restKind, setRestKind] = useState<"set" | "exercise">("set");
  const [remaining, setRemaining] = useState<number | null>(start.remaining);
  const [reminderTime, setReminderTime] = useState(reminderDefault);
  const [note, setNote] = useState("");
  const indexRef = useRef(start.index);
  const setNoRef = useRef(start.setNo);
  const restKindRef = useRef<"set" | "exercise">("set");
  indexRef.current = index;
  setNoRef.current = setNo;
  workoutRef.current = workout;

  useEffect(() => {
    if (workout.status !== "ready") return;
    updateWorkout({ ...workout, status: "in_progress", startedAt: new Date().toISOString() });
    // Mark the session started once. Later workout updates should not restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workout.id]);

  const item = workout.items[index];

  useEffect(() => {
    if (!item || remaining == null) return;
    const timing = phase === "rest" || (phase === "work" && item.mode === "time");
    if (!timing) return;
    const deadline = Date.now() + remaining * 1000;
    let settled = false;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0 && !settled) {
        settled = true;
        window.clearInterval(timer);
        if (phase === "rest") leaveRest();
        else finishSet();
      }
    }, 200);
    return () => window.clearInterval(timer);
    // Restart the clock when the exercise, set, or phase changes, not on every tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index, setNo, item?.id, item?.mode]);

  function write(next: Workout) {
    workoutRef.current = next;
    updateWorkout(next);
  }

  function finishSet() {
    const current = workoutRef.current;
    const itemIndex = indexRef.current;
    const entry = current?.items[itemIndex];
    const setNumber = setNoRef.current;
    if (!current || !entry || entry.result) return;
    if ((entry.setsDone ?? 0) >= setNumber) return;
    if (setNumber < entry.sets) {
      const items = current.items.map((itemEntry, itemPosition) =>
        itemPosition === itemIndex ? { ...itemEntry, setsDone: setNumber } : itemEntry,
      );
      write({ ...current, items, status: "in_progress" });
      restKindRef.current = "set";
      setRestKind("set");
      setPhase("rest");
      setRemaining(entry.restSeconds);
      return;
    }
    const items = current.items.map((itemEntry, itemPosition) =>
      itemPosition === itemIndex ? { ...itemEntry, result: "done" as const, setsDone: itemEntry.sets } : itemEntry,
    );
    const nextIndex = items.findIndex((itemEntry, itemPosition) => itemPosition > itemIndex && !itemEntry.result);
    const finished = nextIndex === -1;
    write({
      ...current,
      items,
      status: finished ? "completed" : "in_progress",
      completedAt: finished ? new Date().toISOString() : current.completedAt,
    });
    if (finished) {
      setPhase("rate");
      setRemaining(null);
      return;
    }
    restKindRef.current = "exercise";
    setRestKind("exercise");
    setPhase("rest");
    setRemaining(entry.restSeconds);
  }

  function leaveRest() {
    const current = workoutRef.current;
    if (!current) return;
    if (restKindRef.current === "set") {
      const entry = current.items[indexRef.current];
      if (!entry) return;
      const nextSet = setNoRef.current + 1;
      setSetNo(nextSet);
      setPhase("work");
      setRemaining(entry.mode === "time" ? entry.repsOrSeconds : null);
      return;
    }
    const nextIndex = current.items.findIndex((entry, itemPosition) => itemPosition > indexRef.current && !entry.result);
    const upcoming = current.items[nextIndex];
    if (!upcoming) {
      setPhase("rate");
      setRemaining(null);
      return;
    }
    setIndex(nextIndex);
    setSetNo((upcoming.setsDone ?? 0) + 1);
    setPhase("work");
    setRemaining(upcoming.mode === "time" ? upcoming.repsOrSeconds : null);
  }

  function settle(itemIndex: number, result: WorkoutItem["result"], ease: boolean) {
    const current = workoutRef.current;
    if (!current) return;
    let items = current.items.map((entry, itemPosition) =>
      itemPosition === itemIndex ? { ...entry, result, setsDone: entry.sets } : entry,
    );
    if (ease) {
      items = items.map((entry, itemPosition) => {
        if (itemPosition <= itemIndex || entry.result) return entry;
        const amount =
          entry.mode === "reps"
            ? Math.max(6, Math.round(entry.repsOrSeconds * 0.75))
            : Math.max(20, Math.round(entry.repsOrSeconds * 0.75));
        return { ...entry, sets: 1, repsOrSeconds: amount, restSeconds: Math.max(entry.restSeconds, 30) };
      });
    }
    const nextIndex = items.findIndex((entry, itemPosition) => itemPosition > itemIndex && !entry.result);
    const next: Workout = {
      ...current,
      items,
      eased: current.eased || ease,
      title: ease && !current.comeback ? "Easier session" : current.title,
      status: nextIndex === -1 ? "completed" : "in_progress",
      completedAt: nextIndex === -1 ? new Date().toISOString() : current.completedAt,
    };
    write(next);
    if (nextIndex === -1) {
      setPhase("rate");
      setRemaining(null);
      return;
    }
    const upcoming = items[nextIndex];
    setIndex(nextIndex);
    setSetNo(1);
    setPhase("work");
    setRemaining(upcoming.mode === "time" ? upcoming.repsOrSeconds : null);
  }

  function endSession() {
    const current = workoutRef.current;
    if (current && current.status !== "completed") write({ ...current, status: "abandoned" });
    router.push("/today");
  }

  function rate(rating: Rating) {
    const current = workoutRef.current;
    if (!current) return;
    write({ ...current, rating, status: "completed", completedAt: current.completedAt ?? new Date().toISOString() });
    if (!asked) setPhase("remind");
    else router.push("/today");
  }

  async function enableReminder() {
    if (typeof Notification !== "undefined") {
      const permission = await Notification.requestPermission();
      setNote(permission === "granted" ? "" : "Notifications are blocked in this browser. The time is saved for when you open Vyro.");
      if (permission !== "granted") {
        setReminder(reminderTime, true);
        return;
      }
    }
    setReminder(reminderTime, true);
    router.push("/today");
  }

  if (!item && phase === "work") return <Splash />;

  const exercise = item ? getExercise(item.exerciseId) : null;
  const doneCount = workout.items.filter((entry) => entry.result).length;
  const progress = workout.items.length ? Math.round((doneCount / workout.items.length) * 100) : 0;
  const upcomingIndex = workout.items.findIndex((entry, itemPosition) => itemPosition > index && !entry.result);
  const nextExercise =
    phase === "rest"
      ? restKind === "set"
        ? exercise
        : upcomingIndex >= 0
          ? getExercise(workout.items[upcomingIndex].exerciseId)
          : null
      : null;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-[520px] items-center justify-between px-5 pt-6">
        {phase === "work" || phase === "rest" ? (
          <button type="button" className="h-11 px-1 text-sm text-muted" onClick={endSession}>
            End
          </button>
        ) : (
          <Wordmark />
        )}
        {phase === "work" || phase === "rest" ? (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted">
              {Math.min(index + 1, workout.items.length)} of {workout.items.length}
            </span>
            <ProgressRing progress={progress} />
          </div>
        ) : (
          <span />
        )}
      </header>

      {phase === "work" && item && exercise ? (
        <section key={item.id + setNo} className="rise mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center px-6">
          <p className="sr-only">
            {exercise.name}. {exercise.cue}. {item.mode === "reps" ? `${item.repsOrSeconds} reps` : `${remaining ?? item.repsOrSeconds} seconds`}.
          </p>
          {item.sets > 1 ? (
            <p className="text-sm text-muted">
              Set {setNo} of {item.sets}
            </p>
          ) : null}
          <h1 className="mt-2 text-[40px] font-medium leading-none">{exercise.name}</h1>
          <p className="mt-4 max-w-sm text-[17px] leading-snug">{exercise.cue}</p>
          <p className="num mt-10 text-[92px] leading-none" aria-hidden>
            {item.mode === "reps" ? item.repsOrSeconds : (remaining ?? item.repsOrSeconds)}
          </p>
          <p className="text-sm text-muted">{item.mode === "reps" ? "reps" : "seconds"}</p>
          <details className="mt-8 max-w-sm">
            <summary className="text-sm text-muted">How to do it</summary>
            <p className="mt-2 text-sm leading-relaxed">{exercise.how}</p>
          </details>
        </section>
      ) : null}

      {phase === "rest" ? (
        <section className="rise mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center px-6">
          <p className="text-sm text-muted">Rest</p>
          <p className="num mt-4 text-[92px] leading-none" aria-live="polite">
            {remaining ?? 0}
          </p>
          <p className="text-sm text-muted">seconds</p>
          {nextExercise ? (
            <div className="mt-10">
              <p className="text-sm text-muted">{restKind === "set" ? "Next set" : "Next"}</p>
              <p className="mt-1 text-2xl font-medium tracking-tight">{nextExercise.name}</p>
            </div>
          ) : null}
        </section>
      ) : null}

      {phase === "rate" || phase === "saved" ? (
        <section className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center px-6">
          <h1 className="text-[44px] font-medium leading-none">You moved today.</h1>
          <p className="mt-4 text-muted">{workout.durationPlanned} minutes. That is enough.</p>
          {phase === "rate" ? (
            <div className="mt-10">
              <p className="text-sm text-muted">How did that feel?</p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <RateButton label="Too easy" onClick={() => rate("too_easy")} />
                <RateButton label="Just right" onClick={() => rate("just_right")} />
                <RateButton label="Too hard" onClick={() => rate("too_hard")} />
              </div>
            </div>
          ) : (
            <button type="button" className="mt-10 h-11 text-left text-sm font-medium" onClick={() => router.push("/today")}>
              Back to today
            </button>
          )}
        </section>
      ) : null}

      {phase === "remind" ? (
        <section className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center px-6">
          <h1 className="text-[44px] font-medium leading-none">A quiet reminder?</h1>
          <p className="mt-4 max-w-sm text-muted">One note a day, at a time you choose. Nothing else.</p>
          <label className="mt-8 block text-sm text-muted" htmlFor="reminder-time">
            Time
            <input
              id="reminder-time"
              type="time"
              value={reminderTime}
              onChange={(event) => setReminderTime(event.target.value)}
              className="mt-2 h-14 w-full rounded-2xl border border-line bg-bg px-4 text-ink"
            />
          </label>
          {note ? <p className="mt-4 text-sm font-medium">{note}</p> : null}
        </section>
      ) : null}

      <footer className="mx-auto w-full max-w-[520px] px-5 pb-8">
        {phase === "work" && item ? (
          <>
            <Button onClick={finishSet}>Done</Button>
            <div className="mt-2 flex justify-center gap-6">
              <button type="button" className="h-11 px-3 text-sm text-muted" onClick={() => settle(index, "skipped", false)}>
                Skip
              </button>
              <button type="button" className="h-11 px-3 text-sm text-muted" onClick={() => settle(index, "too_hard", true)}>
                Too hard
              </button>
            </div>
          </>
        ) : null}
        {phase === "rest" ? (
          <button type="button" className="h-11 w-full text-sm text-muted" onClick={leaveRest}>
            Skip rest
          </button>
        ) : null}
        {phase === "rate" ? (
          <button
            type="button"
            className="h-11 w-full text-sm text-muted"
            onClick={() => (asked ? router.push("/today") : setPhase("remind"))}
          >
            Not now
          </button>
        ) : null}
        {phase === "remind" ? (
          <>
            <Button onClick={enableReminder}>Remind me</Button>
            <button
              type="button"
              className="mt-2 h-11 w-full text-sm text-muted"
              onClick={() => {
                setReminder(null, false);
                router.push("/today");
              }}
            >
              Not now
            </button>
          </>
        ) : null}
        {phase === "work" || phase === "rest" ? <p className="mt-4 text-center text-xs text-muted">Stop if something hurts.</p> : null}
      </footer>
    </div>
  );
}

function ProgressRing({ progress }: { progress: number }) {
  return (
    <svg viewBox="0 0 36 36" className="h-8 w-8" aria-hidden>
      <circle cx="18" cy="18" r="15" fill="none" stroke="var(--c-line)" strokeWidth="2" />
      <circle
        cx="18"
        cy="18"
        r="15"
        fill="none"
        stroke="var(--c-ink)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={`${progress} 100`}
        pathLength="100"
        transform="rotate(-90 18 18)"
      />
    </svg>
  );
}

function resume(workout: Workout): { phase: "work" | "rest" | "rate" | "remind" | "saved"; index: number; setNo: number; remaining: number | null } {
  if (workout.status === "completed") {
    return { phase: workout.rating ? "saved" : "rate", index: 0, setNo: 1, remaining: null };
  }
  const index = Math.max(0, workout.items.findIndex((item) => !item.result));
  const item = workout.items[index];
  if (!item) return { phase: "rate", index: 0, setNo: 1, remaining: null };
  return {
    phase: "work",
    index,
    setNo: (item.setsDone ?? 0) + 1,
    remaining: item.mode === "time" ? item.repsOrSeconds : null,
  };
}

function RateButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="press h-12 rounded-full border border-line px-2 text-sm">
      {label}
    </button>
  );
}
