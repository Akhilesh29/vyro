"use client";

import Link from "next/link";
import { useState } from "react";
import { leave } from "@/lib/browser-db";
import { equipmentOptions, goals, injuries, levels, times } from "@/lib/labels";
import type { Injury } from "@/lib/types";
import { useVyro } from "./providers";
import { Button, Chip } from "./ui";

export function Profile() {
  const { user, profile, theme, setTheme, updateProfile, setReminder, exportData, deleteAccount, logout } = useVyro();
  const [confirming, setConfirming] = useState(false);
  const [reminderNote, setReminderNote] = useState("");
  if (!user || !profile) return null;

  function save(next: Partial<Pick<NonNullable<typeof profile>, "goal" | "level" | "equipment" | "defaultTime" | "injuries">>) {
    if (!profile) return;
    updateProfile({ ...profile, ...next });
  }

  async function enableReminder(time: string) {
    if (typeof Notification !== "undefined") {
      const permission = await Notification.requestPermission();
      setReminderNote(
        permission === "granted"
          ? "We will send one note at that time."
          : "Notifications are blocked in this browser. The time is saved for when you open Vyro.",
      );
    } else {
      setReminderNote("This browser cannot send notifications. The time is saved on this device.");
    }
    setReminder(time, true);
  }

  return (
    <div>
      <h1 className="text-[40px] font-medium leading-none">Profile</h1>
      <p className="mt-3 text-muted">{user.name}</p>
      <p className="text-sm text-muted">{user.email}</p>
      <p className="mt-4 text-sm text-muted">Your data stays in this browser.</p>

      <Section title="Goal">
        <div className="flex flex-wrap gap-2">
          {goals.map((item) => (
            <Chip key={item.id} selected={profile.goal === item.id} onClick={() => save({ goal: item.id })}>
              {item.title}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Experience">
        <div className="flex flex-wrap gap-2">
          {levels.map((item) => (
            <Chip key={item.id} selected={profile.level === item.id} onClick={() => save({ level: item.id })}>
              {item.title}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Usual time">
        <div className="flex flex-wrap gap-2">
          {times.map((item) => (
            <Chip key={item.id} selected={profile.defaultTime === item.id} onClick={() => save({ defaultTime: item.id })}>
              {item.title}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Equipment">
        <div className="flex flex-wrap gap-2">
          {equipmentOptions.map((item) => (
            <Chip key={item.id} selected={profile.equipment === item.id} onClick={() => save({ equipment: item.id })}>
              {item.title}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Work around">
        <div className="flex flex-wrap gap-2">
          {injuries.map((item) => (
            <Chip
              key={item.id}
              selected={profile.injuries.includes(item.id)}
              onClick={() => {
                const next = profile.injuries.includes(item.id)
                  ? profile.injuries.filter((injury) => injury !== item.id)
                  : [...profile.injuries, item.id as Injury];
                save({ injuries: next });
              }}
            >
              {item.title}
            </Chip>
          ))}
          <Chip selected={profile.injuries.length === 0} onClick={() => save({ injuries: [] })}>
            None
          </Chip>
        </div>
        <p className="mt-3 text-sm text-muted">Future sessions leave out higher-stress moves for anything you select. A session you already started stays as it is.</p>
      </Section>

      <Section title="Appearance">
        <div className="flex gap-2">
          <Chip selected={theme === "light"} onClick={() => setTheme("light")}>
            Light
          </Chip>
          <Chip selected={theme === "dark"} onClick={() => setTheme("dark")}>
            Dark
          </Chip>
        </div>
      </Section>

      <Section title="Reminder">
        <label className="block text-sm text-muted" htmlFor="profile-reminder">
          Time
          <input
            id="profile-reminder"
            type="time"
            defaultValue={profile.reminderTime ?? "07:30"}
            key={profile.reminderTime ?? "07:30"}
            onChange={(event) => {
              if (profile.reminderEnabled) setReminder(event.target.value, true);
            }}
            className="mt-2 h-14 w-full rounded-2xl border border-line bg-bg px-4 text-ink"
          />
        </label>
        <div className="mt-4">
          {profile.reminderEnabled ? (
            <Button variant="secondary" onClick={() => setReminder(profile.reminderTime, false)}>
              Turn reminder off
            </Button>
          ) : (
            <Button
              onClick={() => {
                const input = document.getElementById("profile-reminder") as HTMLInputElement | null;
                enableReminder(input?.value || "07:30");
              }}
            >
              Turn reminder on
            </Button>
          )}
        </div>
        {reminderNote ? <p className="mt-3 text-sm">{reminderNote}</p> : null}
      </Section>

      <Section title="Your data">
        <Button variant="secondary" onClick={exportData}>
          Export as CSV
        </Button>
        {confirming ? (
          <div className="mt-4">
            <p className="text-sm">This removes your account and workouts from this browser.</p>
            <div className="mt-4">
              <Button
                onClick={() => {
                  deleteAccount();
                  leave("/");
                }}
              >
                Delete everything
              </Button>
              <button type="button" className="mt-2 h-11 w-full text-sm" onClick={() => setConfirming(false)}>
                Keep my account
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="mt-3 h-11 w-full text-sm text-muted" onClick={() => setConfirming(true)}>
            Delete account
          </button>
        )}
      </Section>

      <div className="mt-10 flex gap-5 text-sm">
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <button
          type="button"
          className="text-muted"
          onClick={() => {
            logout();
            leave("/");
          }}
        >
          Log out
        </button>
      </div>
      <p className="mt-8 text-sm leading-relaxed text-muted">
        Vyro is not medical advice. Stop if something hurts. If you are pregnant, in pain, or have a health condition, talk with a professional before you train.
      </p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-sm text-muted">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
