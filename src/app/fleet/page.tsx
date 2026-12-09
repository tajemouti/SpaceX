import { Suspense } from "react";
import { FleetClient } from "@/components/FleetClient";
import {
  FALLBACK_CORES,
  FALLBACK_DRAGONS,
  FALLBACK_ROCKETS,
} from "@/data/fallback-spacex";
import type { FleetResponse } from "@/types/spacex";

export default function FleetPage() {
  const initialFleet: FleetResponse = {
    rockets: FALLBACK_ROCKETS,
    dragons: FALLBACK_DRAGONS,
    cores: FALLBACK_CORES,
    source: "fallback",
    generatedAt: new Date().toISOString(),
  };

  return (
    <Suspense
      fallback={
        <div className="py-16 text-center font-mono text-xs text-sky-500">
          Loading SpaceX Fleet Hangar...
        </div>
      }
    >
      <FleetClient initialFleet={initialFleet} />
    </Suspense>
  );
}
