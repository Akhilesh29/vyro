"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clearLeaving } from "@/lib/browser-db";
import { useVyro } from "./providers";

export function SessionRedirect() {
  const { ready, user, profile } = useVyro();
  const router = useRouter();

  useEffect(() => {
    clearLeaving();
    if (!ready || !user) return;
    router.replace(profile ? "/today" : "/onboarding");
  }, [ready, user, profile, router]);

  return null;
}
