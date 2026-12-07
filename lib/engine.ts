import { daysBetween } from "./dates";
import { exercises, getExercise } from "./exercises";
import { injuryPhrase, regionLabel } from "./labels";
import type {
  Block,
  Checkin,
  Energy,
  Exercise,
  Injury,
  Minutes,
  Profile,
  Region,
  Soreness,
  Workout,
  WorkoutItem,
} from "./types";

export type GenerateInput = {
  userId: string;
  date: string;
  profile: Profile;
  checkin: Checkin | null;
  history: Workout[];
};

const regionCycle: Record<Profile["goal"], Region[]> = {
  stay_active: ["full", "lower", "upper", "core"],
  lose_fat: ["full", "lower", "full", "core"],
  build_strength: ["lower", "upper", "full", "core"],
  move_without_pain: ["mobility", "core", "lower", "mobility"],
};

export function missedDays(history: Workout[], today: string) {
  const last = lastCompleted(history, today);
  if (!last) return 0;
  return Math.max(0, daysBetween(last.date, today) - 1);
}

export function activeSeconds(workout: Workout) {
  return workout.items.reduce((total, item) => {
    if (item.result !== "done") return total;
    const work = item.mode === "time" ? item.repsOrSeconds : item.repsOrSeconds * 4;
    return total + work * item.sets;
  }, 0);
}

export function formatDose(item: WorkoutItem) {
  const unit = item.mode === "reps" ? "reps" : "sec";
  if (item.sets > 1) return `${item.sets} × ${item.repsOrSeconds} ${unit}`;
  return `${item.repsOrSeconds} ${unit}`;
}

export function generateWorkout(input: GenerateInput): Workout {
  const { profile, checkin, history, date, userId } = input;
  const time: Minutes = checkin?.timeAvailable ?? profile.defaultTime;
  const energy: Energy | null = checkin ? checkin.energy : null;
  const soreness: Soreness | null = checkin ? checkin.soreness : null;
  const completed = history
    .filter((workout) => workout.status === "completed" && workout.date < date)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const last = completed[0] ?? null;
  const missed = last ? Math.max(0, daysBetween(last.date, date) - 1) : 0;
  const rules: string[] = ["Built from your goal, your time, and what you have at home."];

  let intensity = 1;
  let comeback = false;
  let ramp = false;

  if (last && missed >= 7) {
    comeback = true;
    ramp = true;
    intensity = 0.5;
    rules.push("You have been away for a week or more. This session is about half your usual effort.");
  } else if (last && missed >= 3) {
    comeback = true;
    ramp = true;
    intensity = 0.65;
    rules.push("You missed a few days. This session is lighter, around two thirds of your usual effort.");
  } else if (last && missed < 3 && (last.comeback || last.ramp) && last.intensity < 0.99) {
    intensity = Math.min(1, round2(last.intensity + 0.08));
    ramp = intensity < 0.99;
    if (ramp) rules.push("You are easing back. Effort steps up a little from last time.");
  }

  let lowImpact = profile.goal === "move_without_pain";
  if (energy === "low" || soreness === "a_lot") {
    intensity *= 0.7;
    lowImpact = true;
    rules.push("Energy is low or you are sore, so there is less work and the moves stay gentle.");
  } else if (energy === "high" && soreness === "none" && !comeback) {
    intensity *= 1.1;
    rules.push("You feel ready, so this session steps up slightly.");
  }

  const ratings = completed.filter((workout) => workout.rating).slice(0, 2);
  if (ratings.length === 2 && ratings.every((workout) => workout.rating === "too_hard")) {
    intensity *= 0.85;
    rules.push("The last two sessions felt too hard, so this one steps down.");
  } else if (ratings.length === 2 && ratings.every((workout) => workout.rating === "too_easy") && !comeback) {
    intensity *= 1.15;
    rules.push("The last two sessions felt easy, so this one steps up.");
  }

  if (profile.level === "never") intensity *= 0.9;
  if (profile.level === "regular" && !comeback) intensity *= 1.05;
  intensity = clamp(round2(intensity), 0.45, 1.25);

  if (profile.injuries.length) rules.push(injuryPhrase(profile.injuries));
  if (!checkin) rules.push("No check-in today, so this uses your usual time and a steady effort.");

  const cycle = regionCycle[profile.goal];
  let region = cycle[completed.length % cycle.length];
  if (last && last.region === region) {
    region = cycle[(completed.length + 1) % cycle.length];
    rules.push("You trained this area last time, so today moves somewhere else.");
  }

  const maxDifficulty: 1 | 2 | 3 =
    profile.goal === "move_without_pain" || intensity < 0.7
      ? 1
      : profile.level === "regular" && intensity >= 1.05 && !lowImpact
        ? 3
        : 2;
  const target = intensity < 0.75 ? 1 : profile.level === "never" ? 1 : intensity >= 1.1 ? 3 : 2;
  const rest = energy === "low" || soreness === "a_lot" || comeback || ramp ? 30 : energy === "high" ? 15 : 20;
  const slots = time === 10 ? { warm: 2, main: 4, fin: 1 } : time === 30 ? { warm: 3, main: 8, fin: 2 } : { warm: 3, main: 6, fin: 2 };
  const used = new Set<string>();

  const warm = take("warmup", "mobility", slots.warm, `${userId}:${date}:warm`, target, lowImpact, maxDifficulty, profile, used);
  const pattern = mainPattern(region, slots.main + 3);
  const main: Exercise[] = [];
  for (let index = 0; index < slots.main; index += 1) {
    const chosen = choose(pattern[index] ?? region, "main", `${userId}:${date}:main:${index}`, target, lowImpact, maxDifficulty, profile, used);
    if (chosen) {
      used.add(chosen.id);
      main.push(chosen);
    }
  }
  const fin = take("finisher", "mobility", slots.fin, `${userId}:${date}:fin`, 1, true, 1, profile, used);

  const warmItems = warm.map((exercise) => toItem(exercise, intensity, time, "warmup", rest, date, used.size));
  let mainItems = main.map((exercise) => toItem(exercise, intensity, time, "main", rest, date, used.size));
  const finItems = fin.map((exercise) => toItem(exercise, intensity, time, "finisher", rest, date, used.size));

  const targetSeconds = time * 60;
  let guard = 0;
  while (totalCost([...warmItems, ...mainItems, ...finItems]) < targetSeconds * 0.85 && main.length < slots.main + 3 && guard < 6) {
    const chosen = choose(pattern[main.length] ?? region, "main", `${userId}:${date}:extra:${guard}`, target, lowImpact, maxDifficulty, profile, used);
    if (!chosen) break;
    used.add(chosen.id);
    main.push(chosen);
    mainItems = main.map((exercise) => toItem(exercise, intensity, time, "main", rest, date, 0));
    guard += 1;
  }
  while (totalCost([...warmItems, ...mainItems, ...finItems]) > targetSeconds * 1.15 && mainItems.length > 3) {
    mainItems.pop();
  }

  const items = [...warmItems, ...mainItems, ...finItems].map((item, order) => ({
    ...item,
    id: `${date}-${order}-${item.exerciseId}`,
    order,
  }));
  const title = titleFor(region, intensity, comeback);

  return {
    id: "",
    userId,
    date,
    title,
    subtitle: comeback ? `${regionLabel[region]} · ${time} min` : `${time} min`,
    region,
    durationPlanned: time,
    status: "ready",
    comeback,
    ramp,
    intensity,
    eased: false,
    generatedByRules: rules,
    items,
  };
}

export function easeWorkout(workout: Workout): Workout {
  if (workout.eased) return workout;
  const intensity = clamp(round2(workout.intensity * 0.75), 0.45, 1.25);
  return {
    ...workout,
    eased: true,
    intensity,
    title: workout.comeback ? workout.title : "Easier session",
    generatedByRules: [...workout.generatedByRules, "Made easier: less work, and a little more rest."],
    items: workout.items.map((item) => {
      if (item.result) return item;
      const amount =
        item.mode === "reps"
          ? clamp(Math.round(item.repsOrSeconds * 0.75), 6, 16)
          : clamp(Math.round(item.repsOrSeconds * 0.75), 20, 50);
      return { ...item, sets: 1, repsOrSeconds: amount, restSeconds: Math.max(item.restSeconds, 30) };
    }),
  };
}

export function swapWorkoutItem(workout: Workout, itemId: string, profile: Profile): Workout {
  const index = workout.items.findIndex((item) => item.id === itemId);
  if (index < 0) return workout;
  const item = workout.items[index];
  if (item.result) return workout;
  const current = getExercise(item.exerciseId);
  const used = new Set(workout.items.map((entry) => entry.exerciseId));
  const listed = current.alts
    .map((id) => exercises.find((exercise) => exercise.id === id))
    .filter((exercise): exercise is Exercise => Boolean(exercise))
    .filter((exercise) => !used.has(exercise.id) && allowed(exercise, profile));
  const samePattern = exercises.filter(
    (exercise) =>
      !used.has(exercise.id) &&
      allowed(exercise, profile) &&
      exercise.region === current.region &&
      exercise.blocks.some((block) => current.blocks.includes(block)),
  );
  const anySafe = exercises.filter((exercise) => !used.has(exercise.id) && allowed(exercise, profile));
  const pool = listed.length ? listed : samePattern.length ? samePattern : anySafe;
  if (!pool.length) return workout;
  const seed = `${workout.userId}:${workout.date}:${itemId}:${current.id}`;
  const next = [...pool].sort((a, b) => hash(seed + a.id) - hash(seed + b.id))[0];
  const dosed = dose(next, workout.intensity, workout.durationPlanned, "main", item.restSeconds);
  const items = workout.items.slice();
  items[index] = {
    ...item,
    exerciseId: next.id,
    sets: dosed.sets,
    repsOrSeconds: dosed.repsOrSeconds,
    mode: next.mode,
    restSeconds: item.restSeconds,
  };
  const note = "Swapped a move for a different option.";
  return {
    ...workout,
    items,
    generatedByRules: workout.generatedByRules.includes(note) ? workout.generatedByRules : [...workout.generatedByRules, note],
  };
}

function lastCompleted(history: Workout[], today: string) {
  return (
    history
      .filter((workout) => workout.status === "completed" && workout.date < today)
      .sort((a, b) => (a.date < b.date ? 1 : -1))[0] ?? null
  );
}

function mainPattern(region: Region, count: number): Region[] {
  if (region === "full") {
    const pattern: Region[] = ["lower", "upper", "core"];
    return Array.from({ length: count }, (_, index) => pattern[index % pattern.length]);
  }
  return Array.from({ length: count }, () => region);
}

function take(
  block: Block,
  region: Region,
  count: number,
  seed: string,
  target: number,
  lowImpact: boolean,
  maxDifficulty: number,
  profile: Profile,
  used: Set<string>,
) {
  const picked: Exercise[] = [];
  for (let index = 0; index < count; index += 1) {
    const chosen = choose(region, block, `${seed}:${index}`, target, lowImpact, maxDifficulty, profile, used);
    if (!chosen) break;
    used.add(chosen.id);
    picked.push(chosen);
  }
  return picked;
}

function choose(
  region: Region,
  block: Block,
  seed: string,
  target: number,
  lowImpact: boolean,
  maxDifficulty: number,
  profile: Profile,
  used: Set<string>,
) {
  const passes = [
    { region: false, impact: false, difficulty: false },
    { region: true, impact: false, difficulty: false },
    { region: true, impact: true, difficulty: false },
    { region: true, impact: true, difficulty: true },
  ];
  for (const pass of passes) {
    const candidates = exercises.filter((exercise) => {
      if (used.has(exercise.id) || !allowed(exercise, profile)) return false;
      if (!exercise.blocks.includes(block) && !(block === "main" && region === "mobility" && exercise.blocks.includes("finisher"))) {
        return false;
      }
      if (!pass.region && !regionOk(exercise, region, block)) return false;
      if (lowImpact && !pass.impact && exercise.impact !== "low") return false;
      if (!pass.difficulty && exercise.difficulty > maxDifficulty) return false;
      return true;
    });
    const chosen = pick(candidates, seed, target);
    if (chosen) return chosen;
  }
  return null;
}

function regionOk(exercise: Exercise, region: Region, block: Block) {
  if (block !== "main") return exercise.region === "mobility" || exercise.region === region;
  if (region === "mobility") {
    return exercise.region === "mobility" || (exercise.impact === "low" && exercise.difficulty === 1 && exercise.stress.length === 0);
  }
  if (region === "full") return exercise.region === "lower" || exercise.region === "upper" || exercise.region === "core" || exercise.region === "full";
  return exercise.region === region;
}

function allowed(exercise: Exercise, profile: Profile) {
  if (exercise.equipment !== "none" && exercise.equipment !== profile.equipment) return false;
  return !exercise.stress.some((joint) => profile.injuries.includes(joint as Injury));
}

function pick(candidates: Exercise[], seed: string, target: number) {
  if (!candidates.length) return null;
  return [...candidates].sort((a, b) => {
    const diff = Math.abs(a.difficulty - target) - Math.abs(b.difficulty - target);
    if (diff) return diff;
    return hash(seed + a.id) - hash(seed + b.id);
  })[0];
}

function toItem(exercise: Exercise, intensity: number, time: Minutes, block: Block, rest: number, date: string, salt: number): WorkoutItem {
  const dosed = dose(exercise, intensity, time, block, rest);
  return {
    id: `${date}-${block}-${exercise.id}-${salt}`,
    exerciseId: exercise.id,
    order: 0,
    sets: dosed.sets,
    repsOrSeconds: dosed.repsOrSeconds,
    mode: exercise.mode,
    restSeconds: dosed.restSeconds,
  };
}

function dose(exercise: Exercise, intensity: number, time: Minutes, block: Block, rest: number) {
  const scale = block === "main" ? intensity : Math.min(1, intensity + 0.1);
  let sets = 1;
  if (block === "main" && time >= 20 && intensity >= (time === 30 ? 0.75 : 0.85)) sets = 2;
  const raw = Math.round(exercise.amount * scale);
  const repsOrSeconds = exercise.mode === "reps" ? clamp(raw, 6, 16) : clamp(raw, 20, 50);
  return { sets, repsOrSeconds, restSeconds: block === "main" ? rest : 10 };
}

function totalCost(items: WorkoutItem[]) {
  return items.reduce((total, item) => total + itemCost(item), 0);
}

function itemCost(item: WorkoutItem) {
  const work = item.mode === "time" ? item.repsOrSeconds : item.repsOrSeconds * 4;
  return item.sets * work + item.sets * item.restSeconds;
}

function titleFor(region: Region, intensity: number, comeback: boolean) {
  if (comeback) return "Comeback session";
  if (region === "mobility") return "Easy mobility";
  if (intensity < 0.8) return `Lighter ${regionLabel[region].toLowerCase()}`;
  return regionLabel[region];
}

function hash(input: string) {
  let value = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function round2(value: number) {
  return Math.round(value * 100) / 100;
}
