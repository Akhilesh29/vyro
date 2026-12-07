import { formatDose } from "./engine";
import { getExercise } from "./exercises";
import { energyOptions, equipmentOptions, goals, injuries, levels, regionLabel, sorenessOptions, times } from "./labels";
import type { AnalyticsEvent, Checkin, Profile, Rating, User, Workout, WorkoutStatus } from "./types";

type Cell = string | number | boolean | null | undefined;

const statusLabel: Record<WorkoutStatus, string> = {
  ready: "Ready",
  in_progress: "In progress",
  completed: "Completed",
  abandoned: "Stopped",
};

const ratingLabel: Record<Rating, string> = {
  too_easy: "Too easy",
  just_right: "Just right",
  too_hard: "Too hard",
};

const eventLabel: Record<string, string> = {
  signup: "Signed up",
  onboarding_completed: "Finished setup",
  checkin_submitted: "Checked in",
  workout_started: "Started a workout",
  workout_completed: "Finished a workout",
  workout_abandoned: "Left a workout",
  difficulty_rated: "Rated a workout",
  exercise_swapped: "Swapped an exercise",
  workout_generated: "Workout prepared",
  reminder_clicked: "Opened a reminder",
  comeback_shown: "Saw a lighter comeback",
};

function cell(value: Cell) {
  const text = value == null ? "" : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function line(values: Cell[]) {
  return values.map(cell).join(",");
}

function titled<T extends { id: string | number; title: string }>(list: T[], id: T["id"]) {
  return list.find((item) => item.id === id)?.title ?? String(id);
}

function yesNo(value: boolean) {
  return value ? "Yes" : "No";
}

function exerciseName(id: string) {
  try {
    return getExercise(id).name;
  } catch {
    return id;
  }
}

function resultLabel(result: string | undefined) {
  if (result === "done") return "Done";
  if (result === "skipped") return "Skipped";
  if (result === "too_hard") return "Too hard";
  return "";
}

function section(title: string, headers: string[], rows: Cell[][]) {
  return [title, line(headers), ...rows.map(line)].join("\n");
}

export function buildExportCsv(input: {
  exportedAt: string;
  user: User;
  profile: Profile | null;
  checkins: Checkin[];
  workouts: Workout[];
  events: AnalyticsEvent[];
}) {
  const { user, profile } = input;
  const account = section("Account", ["Name", "Email", "Joined", "Timezone", "Exported"], [
    [user.name, user.email, user.createdAt, user.timezone, input.exportedAt],
  ]);

  const profileRows: Cell[][] = profile
    ? [
        [
          titled(goals, profile.goal),
          titled(levels, profile.level),
          titled(equipmentOptions, profile.equipment),
          titled(times, profile.defaultTime),
          profile.injuries.length ? profile.injuries.map((id) => titled(injuries, id)).join(", ") : "None",
          profile.reminderEnabled && profile.reminderTime ? profile.reminderTime : "Off",
          profile.screening.acceptedAt,
          yesNo(profile.screening.heart),
          yesNo(profile.screening.chestPain),
          yesNo(profile.screening.dizziness),
        ],
      ]
    : [];

  const profileSection = section(
    "Profile",
    ["Goal", "Experience", "Equipment", "Usual time", "Work around", "Reminder", "Health check", "Heart", "Chest pain", "Dizziness"],
    profileRows,
  );

  const checkinRows = [...input.checkins]
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((checkin) => [
      checkin.date,
      titled(times, checkin.timeAvailable),
      titled(energyOptions, checkin.energy),
      titled(sorenessOptions, checkin.soreness),
      checkin.skipped ? "Skipped" : "Answered",
    ]);

  const workoutRows = [...input.workouts]
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
    .flatMap((workout) => {
      const shared: Cell[] = [
        workout.date,
        workout.title,
        statusLabel[workout.status],
        workout.durationPlanned,
        regionLabel[workout.region],
        yesNo(workout.comeback),
        yesNo(workout.eased),
        workout.rating ? ratingLabel[workout.rating] : "",
      ];
      const items = workout.items.length ? workout.items : [null];
      return items.map((item) => [
        ...shared,
        item ? exerciseName(item.exerciseId) : "",
        item ? formatDose(item) : "",
        item ? item.restSeconds : "",
        item?.setsDone ?? "",
        item ? resultLabel(item.result) : "",
      ]);
    });

  const eventRows = [...input.events]
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
    .map((event) => {
      const detail = event.metadata
        ? Object.entries(event.metadata)
            .map(([key, value]) => `${key}: ${value ?? ""}`)
            .join("; ")
        : "";
      return [event.createdAt, eventLabel[event.type] ?? event.type, detail];
    });

  const body = [
    account,
    profileSection,
    section("Check-ins", ["Date", "Time", "Energy", "Soreness", "Check-in"], checkinRows),
    section(
      "Workouts",
      ["Date", "Session", "Status", "Minutes", "Focus", "Comeback", "Made easier", "Rating", "Exercise", "Dose", "Rest (sec)", "Sets done", "Result"],
      workoutRows,
    ),
    section("Activity", ["When", "What happened", "Detail"], eventRows),
  ].join("\n\n");

  return `\uFEFF${body}\n`;
}
