"use client";

import { useMemo, useState } from "react";
import { exercises } from "@/lib/exercises";
import type { Equipment } from "@/lib/types";
import { Chip } from "./ui";

const filters: { id: "all" | Equipment; label: string }[] = [
  { id: "all", label: "All" },
  { id: "none", label: "Bodyweight" },
  { id: "bands", label: "Bands" },
  { id: "dumbbells", label: "Dumbbells" },
];

export function Library() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]["id"]>("all");
  const [open, setOpen] = useState<string | null>(null);
  const list = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return exercises.filter((exercise) => {
      if (filter !== "all" && exercise.equipment !== filter) return false;
      if (!needle) return true;
      return `${exercise.name} ${exercise.cue} ${exercise.muscles.join(" ")}`.toLowerCase().includes(needle);
    });
  }, [query, filter]);

  return (
    <div>
      <h1 className="text-[40px] font-medium leading-none">Library</h1>
      <p className="mt-3 text-muted">Today&apos;s session is on the Today tab. This list is only a reference.</p>
      <label className="mt-8 block text-sm text-muted" htmlFor="library-search">
        Search
        <input
          id="library-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Squat, hips, stretch"
          className="mt-2 h-14 w-full rounded-2xl border border-line bg-bg px-4 text-ink outline-none"
        />
      </label>
      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map((item) => (
          <Chip key={item.id} selected={filter === item.id} onClick={() => setFilter(item.id)}>
            {item.label}
          </Chip>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">{list.length} exercises</p>
      {list.length === 0 ? <p className="mt-6 text-sm">Nothing matches that.</p> : null}
      <ul className="mt-2 border-t border-line">
        {list.map((exercise) => {
          const expanded = open === exercise.id;
          return (
            <li key={exercise.id} className="border-b border-line">
              <button
                type="button"
                className="flex w-full items-start justify-between gap-4 py-4 text-left"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : exercise.id)}
              >
                <span>
                  <span className="block font-medium">{exercise.name}</span>
                  <span className="mt-1 block text-sm text-muted">{exercise.cue}</span>
                </span>
                <span className="pt-1 text-sm text-muted">{expanded ? "Hide" : "Show"}</span>
              </button>
              {expanded ? (
                <div className="pb-4 text-sm leading-relaxed">
                  <p>{exercise.how}</p>
                  <p className="mt-2 text-muted">
                    {exercise.equipment === "none" ? "No equipment" : exercise.equipment === "bands" ? "Band" : "Dumbbells"}
                    {exercise.stress.length ? ` · Higher stress: ${exercise.stress.map(labelJoint).join(", ")}` : ""}
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function labelJoint(joint: string) {
  if (joint === "lower_back") return "lower back";
  return joint;
}
