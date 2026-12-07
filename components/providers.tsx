"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { hashPassword } from "@/lib/auth";
import { applyBrowser, commitDatabase, getServerSnapshot, getSnapshot, subscribe } from "@/lib/browser-db";
import { todayISO } from "@/lib/dates";
import { buildExportCsv } from "@/lib/export-csv";
import {
  addUser,
  deleteAccount,
  makeEasier,
  markNotified,
  markWelcome,
  saveProfile,
  saveWorkout,
  setReminder,
  setSession,
  setTheme,
  submitCheckin,
  swapExercise,
  track,
} from "@/lib/mutate";
import type { Checkin, Database, Energy, Minutes, Profile, Soreness, Theme, User, Workout } from "@/lib/types";

type Result = { ok: true; onboarded?: boolean } | { ok: false; error: string };

type VyroContextValue = {
  ready: boolean;
  theme: Theme;
  user: User | null;
  profile: Profile | null;
  workouts: Workout[];
  checkins: Checkin[];
  welcomeDate: string | null;
  setTheme: (theme: Theme) => void;
  signup: (input: { name: string; email: string; password: string }) => Promise<Result>;
  login: (input: { email: string; password: string }) => Promise<Result>;
  logout: () => void;
  saveOnboarding: (profile: Profile) => void;
  updateProfile: (profile: Profile) => void;
  submitCheckin: (input: { timeAvailable: Minutes; energy: Energy; soreness: Soreness }) => void;
  skipCheckin: () => void;
  markWelcome: () => void;
  updateWorkout: (workout: Workout) => void;
  makeEasier: (workoutId: string) => void;
  swapExercise: (workoutId: string, itemId: string) => void;
  setReminder: (time: string | null, enabled: boolean) => void;
  exportData: () => void;
  deleteAccount: () => void;
  track: (type: string, metadata?: Record<string, string | number | boolean | null>) => void;
};

const VyroContext = createContext<VyroContextValue | null>(null);

export function useVyro() {
  const value = useContext(VyroContext);
  if (!value) throw new Error("useVyro must be used inside Providers");
  return value;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const db = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const commit = (recipe: (current: Database) => Database) => {
    commitDatabase(recipe);
  };

  useEffect(() => {
    if (db) applyBrowser(db);
  }, [db]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!db?.sessionUserId) return;
    const profile = db.profiles[db.sessionUserId];
    if (!profile?.reminderEnabled || !profile.reminderTime) return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const userId = profile.userId;
    if (db.notifiedDates[userId] === todayISO()) return;
    const [hour, minute] = profile.reminderTime.split(":").map(Number);
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const target = hour * 60 + minute;
    const show = () => {
      const latest = getSnapshot();
      if (latest?.notifiedDates[userId] === todayISO()) return;
      const done = latest?.workouts.some(
        (workout) => workout.userId === userId && workout.date === todayISO() && workout.status === "completed",
      );
      if (done) return;
      const notification = new Notification("Vyro", { body: "Your workout is ready when you are.", silent: true });
      notification.onclick = () => {
        commit((state) => track(state, userId, "reminder_clicked"));
        window.focus();
      };
      commit((state) => markNotified(state, userId));
    };
    if (currentMinutes >= target && currentMinutes <= target + 90) {
      show();
      return;
    }
    const delay = (target - currentMinutes) * 60 * 1000;
    if (delay <= 0 || delay > 12 * 60 * 60 * 1000) return;
    const timer = window.setTimeout(show, delay);
    return () => window.clearTimeout(timer);
  }, [db?.sessionUserId, db?.profiles, db?.notifiedDates]);

  const user = db?.users.find((item) => item.id === db.sessionUserId) ?? null;
  const profile = user && db ? (db.profiles[user.id] ?? null) : null;
  const workouts = user && db ? db.workouts.filter((workout) => workout.userId === user.id) : [];
  const checkins = user && db ? db.checkins.filter((checkin) => checkin.userId === user.id) : [];

  const value: VyroContextValue = {
    ready: db !== null,
    theme: db?.theme ?? "light",
    user,
    profile,
    workouts,
    checkins,
    welcomeDate: user && db ? (db.welcomeDates[user.id] ?? null) : null,
    setTheme: (theme) => commit((state) => setTheme(state, theme)),
    signup: async ({ name, email, password }) => {
      const current = getSnapshot();
      if (!current) return { ok: false, error: "Still loading." };
      const normalized = email.trim().toLowerCase();
      if (current.users.some((item) => item.email === normalized)) {
        return { ok: false, error: "An account with that email already exists." };
      }
      const passwordHash = await hashPassword(normalized, password);
      const account: User = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalized,
        passwordHash,
        createdAt: new Date().toISOString(),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata",
        plan: "free",
      };
      commit((state) => addUser(state, account));
      return { ok: true };
    },
    login: async ({ email, password }) => {
      const current = getSnapshot();
      if (!current) return { ok: false, error: "Still loading." };
      const normalized = email.trim().toLowerCase();
      const account = current.users.find((item) => item.email === normalized);
      if (!account) return { ok: false, error: "That email and password do not match." };
      const passwordHash = await hashPassword(normalized, password);
      if (passwordHash !== account.passwordHash) return { ok: false, error: "That email and password do not match." };
      commit((state) => setSession(state, account.id));
      return { ok: true, onboarded: Boolean(getSnapshot()?.profiles[account.id]) };
    },
    logout: () => commit((state) => setSession(state, null)),
    saveOnboarding: (next) => commit((state) => saveProfile(state, next, "onboarding")),
    updateProfile: (next) => commit((state) => saveProfile(state, next, "edit")),
    submitCheckin: (input) => {
      if (!user) return;
      const checkin: Checkin = {
        id: crypto.randomUUID(),
        userId: user.id,
        date: todayISO(),
        skipped: false,
        ...input,
      };
      commit((state) => submitCheckin(state, checkin));
    },
    skipCheckin: () => {
      if (!user || !profile) return;
      const checkin: Checkin = {
        id: crypto.randomUUID(),
        userId: user.id,
        date: todayISO(),
        timeAvailable: profile.defaultTime,
        energy: "okay",
        soreness: "none",
        skipped: true,
      };
      commit((state) => submitCheckin(state, checkin));
    },
    markWelcome: () => {
      if (!user) return;
      commit((state) => markWelcome(state, user.id));
    },
    updateWorkout: (workout) => commit((state) => saveWorkout(state, workout)),
    makeEasier: (workoutId) => commit((state) => makeEasier(state, workoutId)),
    swapExercise: (workoutId, itemId) => commit((state) => swapExercise(state, workoutId, itemId)),
    setReminder: (time, enabled) => {
      if (!user) return;
      commit((state) => setReminder(state, user.id, time, enabled));
    },
    exportData: () => {
      if (!db || !user) return;
      const csv = buildExportCsv({
        exportedAt: new Date().toISOString(),
        user,
        profile,
        checkins,
        workouts,
        events: db.events.filter((event) => event.userId === user.id),
      });
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "vyro-data.csv";
      anchor.click();
      URL.revokeObjectURL(url);
    },
    deleteAccount: () => {
      if (!user) return;
      commit((state) => deleteAccount(state, user.id));
    },
    track: (type, metadata) => {
      if (!user) return;
      commit((state) => track(state, user.id, type, metadata));
    },
  };

  return <VyroContext.Provider value={value}>{children}</VyroContext.Provider>;
}
