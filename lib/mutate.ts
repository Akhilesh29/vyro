import { todayISO } from "./dates";
import { easeWorkout, generateWorkout, swapWorkoutItem } from "./engine";
import type { Checkin, Database, Profile, Theme, User, Workout } from "./types";

export const STORAGE_KEY = "vyro.v1";

export function emptyDatabase(): Database {
  return {
    users: [],
    sessionUserId: null,
    profiles: {},
    checkins: [],
    workouts: [],
    events: [],
    theme: "dark",
    themeChosen: false,
    welcomeDates: {},
    notifiedDates: {},
  };
}

export function loadDatabase(raw: string | null): Database {
  if (!raw) return emptyDatabase();
  try {
    const parsed = JSON.parse(raw) as Database;
    const saved = parsed.theme === "light" || parsed.theme === "dark" ? parsed.theme : "dark";
    const next = { ...emptyDatabase(), ...parsed, theme: parsed.themeChosen ? saved : "dark" };
    if (next.sessionUserId && !next.users.some((user) => user.id === next.sessionUserId)) {
      next.sessionUserId = null;
    }
    return next;
  } catch {
    return emptyDatabase();
  }
}

export function track(db: Database, userId: string, type: string, metadata?: Record<string, string | number | boolean | null>) {
  if (type === "comeback_shown") {
    const today = todayISO();
    const seen = db.events.some(
      (event) => event.userId === userId && event.type === type && todayISO(new Date(event.createdAt)) === today,
    );
    if (seen) return db;
  }
  return {
    ...db,
    events: [
      ...db.events,
      { id: crypto.randomUUID(), userId, type, metadata, createdAt: new Date().toISOString() },
    ],
  };
}

export function setSession(db: Database, userId: string | null) {
  return { ...db, sessionUserId: userId };
}

export function addUser(db: Database, user: User) {
  return track({ ...db, users: [...db.users, user], sessionUserId: user.id }, user.id, "signup");
}

export function saveProfile(db: Database, profile: Profile, source: "onboarding" | "edit") {
  let next: Database = { ...db, profiles: { ...db.profiles, [profile.userId]: profile } };
  if (source === "onboarding") next = track(next, profile.userId, "onboarding_completed");
  return regenerateReady(next, profile.userId);
}

export function submitCheckin(db: Database, checkin: Checkin) {
  const next = upsertCheckin(track(db, checkin.userId, "checkin_submitted"), checkin);
  return rebuildToday(next, checkin.userId, checkin.skipped ? null : checkin);
}

export function markWelcome(db: Database, userId: string) {
  return { ...db, welcomeDates: { ...db.welcomeDates, [userId]: todayISO() } };
}

export function saveWorkout(db: Database, workout: Workout) {
  const previous = db.workouts.find((item) => item.id === workout.id);
  let next: Database = {
    ...db,
    workouts: db.workouts.some((item) => item.id === workout.id)
      ? db.workouts.map((item) => (item.id === workout.id ? workout : item))
      : [...db.workouts, workout],
  };
  if (previous?.status !== "in_progress" && workout.status === "in_progress") {
    next = track(next, workout.userId, "workout_started");
  }
  if (previous?.status !== "completed" && workout.status === "completed") {
    next = track(next, workout.userId, "workout_completed");
  }
  if (previous?.status !== "abandoned" && workout.status === "abandoned") {
    next = track(next, workout.userId, "workout_abandoned");
  }
  if (!previous?.rating && workout.rating) {
    next = track(next, workout.userId, "difficulty_rated", { rating: workout.rating });
  }
  return next;
}

export function makeEasier(db: Database, workoutId: string) {
  const workout = db.workouts.find((item) => item.id === workoutId);
  if (!workout) return db;
  return saveWorkout(db, easeWorkout(workout));
}

export function swapExercise(db: Database, workoutId: string, itemId: string) {
  const workout = db.workouts.find((item) => item.id === workoutId);
  const profile = workout ? db.profiles[workout.userId] : undefined;
  if (!workout || !profile) return db;
  const swapped = swapWorkoutItem(workout, itemId, profile);
  if (swapped === workout) return db;
  return track(saveWorkout(db, swapped), workout.userId, "exercise_swapped");
}

export function setTheme(db: Database, theme: Theme) {
  return { ...db, theme, themeChosen: true };
}

export function setReminder(db: Database, userId: string, time: string | null, enabled: boolean) {
  const profile = db.profiles[userId];
  if (!profile) return db;
  return {
    ...db,
    profiles: {
      ...db.profiles,
      [userId]: { ...profile, reminderTime: time, reminderEnabled: enabled, reminderAsked: true },
    },
  };
}

export function markNotified(db: Database, userId: string) {
  return { ...db, notifiedDates: { ...db.notifiedDates, [userId]: todayISO() } };
}

export function deleteAccount(db: Database, userId: string): Database {
  const profiles = { ...db.profiles };
  const welcomeDates = { ...db.welcomeDates };
  const notifiedDates = { ...db.notifiedDates };
  delete profiles[userId];
  delete welcomeDates[userId];
  delete notifiedDates[userId];
  return {
    ...db,
    users: db.users.filter((user) => user.id !== userId),
    sessionUserId: db.sessionUserId === userId ? null : db.sessionUserId,
    profiles,
    checkins: db.checkins.filter((checkin) => checkin.userId !== userId),
    workouts: db.workouts.filter((workout) => workout.userId !== userId),
    events: db.events.filter((event) => event.userId !== userId),
    welcomeDates,
    notifiedDates,
  };
}

function regenerateReady(db: Database, userId: string) {
  const date = todayISO();
  const existing = db.workouts.find((workout) => workout.userId === userId && workout.date === date && workout.status === "ready");
  if (!existing) return db;
  const checkin = db.checkins.find((item) => item.userId === userId && item.date === date);
  return rebuildToday(db, userId, checkin && !checkin.skipped ? checkin : null, existing.id);
}

function rebuildToday(db: Database, userId: string, checkin: Checkin | null, previousId?: string) {
  const profile = db.profiles[userId];
  if (!profile) return db;
  const date = todayISO();
  const existing = db.workouts.find((workout) => workout.userId === userId && workout.date === date);
  if (existing && existing.status !== "ready" && !previousId) return db;
  const history = db.workouts.filter((workout) => workout.userId === userId && workout.date !== date);
  const generated = generateWorkout({
    userId,
    date,
    profile,
    checkin,
    history,
  });
  const workout = { ...generated, id: previousId ?? existing?.id ?? crypto.randomUUID() };
  const workouts = db.workouts.some((item) => item.id === workout.id)
    ? db.workouts.map((item) => (item.id === workout.id ? workout : item))
    : [...db.workouts, workout];
  return track({ ...db, workouts }, userId, "workout_generated");
}

function upsertCheckin(db: Database, checkin: Checkin) {
  return {
    ...db,
    checkins: [...db.checkins.filter((item) => !(item.userId === checkin.userId && item.date === checkin.date)), checkin],
  };
}
