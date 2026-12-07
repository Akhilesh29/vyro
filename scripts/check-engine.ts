import { addDays, todayISO } from "../lib/dates";
import { generateWorkout, swapWorkoutItem } from "../lib/engine";
import { exercises, getExercise, validateLibrary } from "../lib/exercises";
import type { Profile, Region, Workout } from "../lib/types";

const today = "2026-12-07";
let failed = 0;

function assert(condition: unknown, message: string) {
  if (!condition) {
    failed += 1;
    console.error(`FAIL ${message}`);
  }
}

const libraryErrors = validateLibrary();
assert(libraryErrors.length === 0, libraryErrors.join("; ") || "library");
assert(exercises.length >= 80 && exercises.length <= 120, `library size ${exercises.length}`);

function profile(overrides: Partial<Profile> = {}): Profile {
  return {
    userId: "user-1",
    goal: "stay_active",
    level: "some",
    equipment: "none",
    defaultTime: 20,
    injuries: [],
    screening: { acceptedAt: "2026-12-01T00:00:00.000Z", heart: false, chestPain: false, dizziness: false },
    reminderTime: null,
    reminderEnabled: false,
    reminderAsked: false,
    ...overrides,
  };
}

function completed(date: string, overrides: Partial<Workout> = {}): Workout {
  return {
    id: date,
    userId: "user-1",
    date,
    title: "Full body",
    subtitle: "20 min",
    region: "full",
    durationPlanned: 20,
    status: "completed",
    comeback: false,
    ramp: false,
    intensity: 1,
    eased: false,
    generatedByRules: [],
    items: [],
    ...overrides,
  };
}

const base = generateWorkout({ userId: "user-1", date: today, profile: profile(), checkin: null, history: [] });
const again = generateWorkout({ userId: "user-1", date: today, profile: profile(), checkin: null, history: [] });
assert(JSON.stringify(base) === JSON.stringify(again), "generation is not stable");
assert(base.durationPlanned === 20, "planned duration");
assert(base.items.length >= 5, `expected a full session, got ${base.items.length}`);
assert(getExercise(base.items[0].exerciseId).blocks.includes("warmup"), "session should open with a warm-up");
assert(getExercise(base.items[base.items.length - 1].exerciseId).blocks.includes("finisher"), "session should close with a cool-down");

for (let offset = 0; offset < 20; offset += 1) {
  const date = addDays(today, offset);
  const workout = generateWorkout({
    userId: "user-1",
    date,
    profile: profile({ injuries: ["knee"] }),
    checkin: null,
    history: [],
  });
  for (const item of workout.items) {
    const exercise = getExercise(item.exerciseId);
    assert(!exercise.stress.includes("knee"), `${exercise.id} stresses the knee on ${date}`);
    assert(exercise.equipment === "none", `${exercise.id} needs equipment`);
  }
}

const guarded = generateWorkout({
  userId: "user-1",
  date: today,
  profile: profile({ injuries: ["knee", "lower_back", "shoulder"], goal: "move_without_pain" }),
  checkin: null,
  history: [],
});
assert(guarded.items.length >= 4, "injured profile still gets a session");
for (const item of guarded.items) {
  const exercise = getExercise(item.exerciseId);
  assert(!exercise.stress.some((joint) => ["knee", "lower_back", "shoulder"].includes(joint)), exercise.id);
}

const low = generateWorkout({
  userId: "user-1",
  date: today,
  profile: profile(),
  checkin: { id: "c", userId: "user-1", date: today, timeAvailable: 20, energy: "low", soreness: "a_lot", skipped: false },
  history: [],
});
const high = generateWorkout({
  userId: "user-1",
  date: today,
  profile: profile(),
  checkin: { id: "c", userId: "user-1", date: today, timeAvailable: 20, energy: "high", soreness: "none", skipped: false },
  history: [],
});
assert(low.intensity < high.intensity, `low energy ${low.intensity} should be below high energy ${high.intensity}`);

const shortBreak = generateWorkout({
  userId: "user-1",
  date: today,
  profile: profile(),
  checkin: { id: "c", userId: "user-1", date: today, timeAvailable: 20, energy: "okay", soreness: "none", skipped: false },
  history: [completed("2026-12-03")],
});
assert(shortBreak.comeback && shortBreak.intensity === 0.65, `3 missed days should be 0.65, got ${shortBreak.intensity}`);

const longBreak = generateWorkout({
  userId: "user-1",
  date: today,
  profile: profile(),
  checkin: { id: "c", userId: "user-1", date: today, timeAvailable: 20, energy: "okay", soreness: "none", skipped: false },
  history: [completed("2026-11-20")],
});
assert(longBreak.comeback && longBreak.intensity === 0.5, `long break should be 0.5, got ${longBreak.intensity}`);

const steady = generateWorkout({
  userId: "user-1",
  date: today,
  profile: profile(),
  checkin: null,
  history: [completed("2026-12-06")],
});
assert(!steady.comeback && steady.intensity === 1, `a day off should stay normal, got ${steady.intensity}`);

const ramp = generateWorkout({
  userId: "user-1",
  date: today,
  profile: profile(),
  checkin: null,
  history: [completed("2026-12-06", { comeback: true, ramp: true, intensity: 0.65 })],
});
assert(!ramp.comeback && ramp.ramp && ramp.intensity === 0.73, `ramp should be 0.73, got ${ramp.intensity} comeback=${ramp.comeback}`);

const hard = generateWorkout({
  userId: "user-1",
  date: today,
  profile: profile(),
  checkin: null,
  history: [completed("2026-12-06", { rating: "too_hard" }), completed("2026-12-05", { rating: "too_hard" })],
});
assert(hard.intensity === 0.85, `two hard ratings should be 0.85, got ${hard.intensity}`);

const history: Workout[] = [
  completed("2026-12-06", { region: "lower" as Region }),
  completed("2026-12-05", { region: "upper" }),
  completed("2026-12-04", { region: "full" }),
  completed("2026-12-03", { region: "core" }),
];
const rotated = generateWorkout({
  userId: "user-1",
  date: today,
  profile: profile({ goal: "build_strength" }),
  checkin: null,
  history,
});
assert(rotated.region === "upper", `expected a rotated upper session, got ${rotated.region}`);

const swapped = swapWorkoutItem(base, base.items[0].id, profile());
assert(swapped.items[0].exerciseId !== base.items[0].exerciseId, "swap should change the exercise");

console.log(`${exercises.length} exercises`);
console.log(failed === 0 ? "engine checks passed" : `${failed} checks failed`);
if (failed) process.exit(1);

void todayISO;
