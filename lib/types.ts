export type Goal = "stay_active" | "lose_fat" | "build_strength" | "move_without_pain";
export type Level = "never" | "some" | "regular";
export type Equipment = "none" | "bands" | "dumbbells";
export type Joint = "knee" | "lower_back" | "shoulder" | "wrist";
export type Injury = "knee" | "lower_back" | "shoulder";
export type Minutes = 10 | 20 | 30;
export type Energy = "low" | "okay" | "high";
export type Soreness = "none" | "some" | "a_lot";
export type Region = "lower" | "upper" | "core" | "full" | "mobility";
export type Block = "warmup" | "main" | "finisher";
export type Impact = "low" | "moderate";
export type Rating = "too_easy" | "just_right" | "too_hard";
export type ItemResult = "done" | "skipped" | "too_hard";
export type WorkoutStatus = "ready" | "in_progress" | "completed" | "abandoned";

export type Exercise = {
  id: string;
  name: string;
  cue: string;
  how: string;
  muscles: string[];
  equipment: Equipment;
  difficulty: 1 | 2 | 3;
  stress: Joint[];
  alts: string[];
  mode: "reps" | "time";
  amount: number;
  blocks: Block[];
  region: Region;
  impact: Impact;
};

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  timezone: string;
  plan: "free";
};

export type Profile = {
  userId: string;
  goal: Goal;
  level: Level;
  equipment: Equipment;
  defaultTime: Minutes;
  injuries: Injury[];
  screening: {
    acceptedAt: string;
    heart: boolean;
    chestPain: boolean;
    dizziness: boolean;
  };
  reminderTime: string | null;
  reminderEnabled: boolean;
  reminderAsked: boolean;
};

export type Checkin = {
  id: string;
  userId: string;
  date: string;
  timeAvailable: Minutes;
  energy: Energy;
  soreness: Soreness;
  skipped: boolean;
};

export type WorkoutItem = {
  id: string;
  exerciseId: string;
  order: number;
  sets: number;
  repsOrSeconds: number;
  mode: "reps" | "time";
  restSeconds: number;
  setsDone?: number;
  result?: ItemResult;
};

export type Workout = {
  id: string;
  userId: string;
  date: string;
  title: string;
  subtitle: string;
  region: Region;
  durationPlanned: Minutes;
  status: WorkoutStatus;
  comeback: boolean;
  ramp: boolean;
  intensity: number;
  eased: boolean;
  generatedByRules: string[];
  items: WorkoutItem[];
  startedAt?: string;
  completedAt?: string;
  rating?: Rating;
};

export type AnalyticsEvent = {
  id: string;
  userId: string;
  type: string;
  metadata?: Record<string, string | number | boolean | null>;
  createdAt: string;
};

export type Theme = "light" | "dark";

export type Database = {
  users: User[];
  sessionUserId: string | null;
  profiles: Record<string, Profile>;
  checkins: Checkin[];
  workouts: Workout[];
  events: AnalyticsEvent[];
  theme: Theme;
  themeChosen?: boolean;
  welcomeDates: Record<string, string>;
  notifiedDates: Record<string, string>;
};
