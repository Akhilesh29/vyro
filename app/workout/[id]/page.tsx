"use client";

import { useParams } from "next/navigation";
import { Player } from "@/components/player";

export default function WorkoutPage() {
  const params = useParams<{ id: string }>();
  return <Player id={params.id} />;
}
