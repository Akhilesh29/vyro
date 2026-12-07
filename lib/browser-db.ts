import { STORAGE_KEY, loadDatabase } from "./mutate";
import type { Database } from "./types";

let memory: Database | null = null;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot(): Database | null {
  if (typeof window === "undefined") return null;
  if (!memory) memory = loadDatabase(localStorage.getItem(STORAGE_KEY));
  return memory;
}

export function getServerSnapshot(): Database | null {
  return null;
}

export function commitDatabase(recipe: (current: Database) => Database) {
  const current = getSnapshot();
  if (!current) return;
  const next = recipe(current);
  memory = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  applyBrowser(next);
  listeners.forEach((listener) => listener());
}

export function applyBrowser(db: Database) {
  const secure = window.location.protocol === "https:" ? "; secure" : "";
  if (db.sessionUserId) {
    document.cookie = `vyro_session=${db.sessionUserId}; path=/; max-age=31536000; samesite=lax${secure}`;
  } else {
    document.cookie = "vyro_session=; path=/; max-age=0";
  }
  if (db.sessionUserId && db.profiles[db.sessionUserId]) {
    document.cookie = `vyro_onboarded=1; path=/; max-age=31536000; samesite=lax${secure}`;
  } else {
    document.cookie = "vyro_onboarded=; path=/; max-age=0";
  }
  document.documentElement.dataset.theme = db.theme;
  document.documentElement.style.colorScheme = db.theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", db.theme === "dark" ? "#000000" : "#ffffff");
}

export function leave(path = "/") {
  sessionStorage.setItem("vyro.leave", "1");
  window.location.assign(path);
}

export function isLeaving() {
  return sessionStorage.getItem("vyro.leave") === "1";
}

export function clearLeaving() {
  sessionStorage.removeItem("vyro.leave");
}
