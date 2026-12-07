import type { Energy, Equipment, Goal, Injury, Level, Minutes, Region, Soreness } from "./types";

export const goals: { id: Goal; title: string; hint: string }[] = [
  { id: "stay_active", title: "Stay active", hint: "A little movement, most days" },
  { id: "lose_fat", title: "Lose fat", hint: "Steady work, nothing extreme" },
  { id: "build_strength", title: "Build strength", hint: "Get stronger at home" },
  { id: "move_without_pain", title: "Move without pain", hint: "Gentle sessions that respect your body" },
];

export const levels: { id: Level; title: string; hint: string }[] = [
  { id: "never", title: "Never trained", hint: "I am starting from zero" },
  { id: "some", title: "Some experience", hint: "I have tried, then stopped" },
  { id: "regular", title: "I train regularly", hint: "I know the basics" },
];

export const times: { id: Minutes; title: string; hint: string }[] = [
  { id: 10, title: "10 minutes", hint: "A short reset" },
  { id: 20, title: "20 minutes", hint: "Enough for most days" },
  { id: 30, title: "30 minutes", hint: "When you have a bit more" },
];

export const equipmentOptions: { id: Equipment; title: string; hint: string }[] = [
  { id: "none", title: "Nothing", hint: "Your body and a little floor space" },
  { id: "bands", title: "Resistance bands", hint: "Bands, and your body" },
  { id: "dumbbells", title: "Dumbbells", hint: "Weights, and your body" },
];

export const injuries: { id: Injury; title: string }[] = [
  { id: "knee", title: "Knee" },
  { id: "lower_back", title: "Lower back" },
  { id: "shoulder", title: "Shoulder" },
];

export const energyOptions: { id: Energy; title: string }[] = [
  { id: "low", title: "Low" },
  { id: "okay", title: "Okay" },
  { id: "high", title: "High" },
];

export const sorenessOptions: { id: Soreness; title: string }[] = [
  { id: "none", title: "None" },
  { id: "some", title: "Some" },
  { id: "a_lot", title: "A lot" },
];

export const regionLabel: Record<Region, string> = {
  lower: "Lower body",
  upper: "Upper body",
  core: "Core and posture",
  full: "Full body",
  mobility: "Mobility",
};

export function injuryPhrase(list: Injury[]) {
  const names = list.map((id) => injuries.find((item) => item.id === id)?.title.toLowerCase() ?? id);
  if (names.length === 0) return "";
  if (names.length === 1) return `Your ${names[0]} stays out of the harder moves.`;
  if (names.length === 2) return `Your ${names[0]} and ${names[1]} stay out of the harder moves.`;
  return `Your ${names[0]}, ${names[1]}, and ${names[2]} stay out of the harder moves.`;
}
