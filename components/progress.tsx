"use client";

import { addDays, monthKey, todayISO, weekdayNarrow } from "@/lib/dates";
import { activeSeconds } from "@/lib/engine";
import { regionLabel } from "@/lib/labels";
import type { Region } from "@/lib/types";
import { useVyro } from "./providers";

export function Progress() {
  const { workouts } = useVyro();
  const today = todayISO();
  const month = monthKey(today);
  const completed = workouts.filter((workout) => workout.status === "completed" && workout.date.startsWith(month));
  const minutes = Math.max(0, Math.round(completed.reduce((total, workout) => total + activeSeconds(workout), 0) / 60));
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6));
  const active = new Set(workouts.filter((workout) => workout.status === "completed").map((workout) => workout.date));
  const markers = new Map<Region, number>();
  for (const workout of completed) markers.set(workout.region, (markers.get(workout.region) ?? 0) + 1);
  const monthName = new Date().toLocaleDateString("en-IN", { month: "long" });

  return (
    <div>
      <p className="text-sm text-muted">{monthName}</p>
      <h1 className="mt-2 text-[40px] font-medium leading-none">Progress</h1>

      <div className="mt-10 grid grid-cols-2 gap-6">
        <div>
          <p className="num text-6xl font-medium leading-none">{completed.length}</p>
          <p className="mt-3 text-sm text-muted">Workouts this month</p>
        </div>
        <div>
          <p className="num text-6xl font-medium leading-none">{minutes}</p>
          <p className="mt-3 text-sm text-muted">Active minutes</p>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-sm text-muted">This week</h2>
        <div className="mt-4 flex items-end gap-2">
          {days.map((day) => {
            const moved = active.has(day);
            return (
              <div key={day} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-16 w-full items-end">
                  <div className={`w-full rounded-full ${moved ? "h-16 bg-ink" : "h-1.5 bg-line"}`} />
                </div>
                <span className="text-xs text-muted">{weekdayNarrow(day)}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-muted">Days you moved. Missed days stay blank. Nothing resets.</p>
      </section>

      {markers.size > 0 ? (
        <section className="mt-12">
          <h2 className="text-sm text-muted">What you trained</h2>
          <ul className="mt-3 border-t border-line">
            {[...markers.entries()].map(([region, count]) => (
              <li key={region} className="flex items-center justify-between border-b border-line py-3 text-[15px]">
                <span>{regionLabel[region]}</span>
                <span className="num font-medium">{count}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="mt-12 text-sm text-muted">When you finish a session, it will show up here.</p>
      )}
    </div>
  );
}
