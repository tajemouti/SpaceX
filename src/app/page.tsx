import { Suspense } from "react";
import { MissionControlClient } from "@/components/MissionControlClient";
import {
  FALLBACK_CADENCE,
  FALLBACK_LAUNCHPAD_WEATHER,
  getFallbackUpcomingLaunches,
} from "@/data/fallback-spacex";
import { computeIssKeplerianFallback } from "@/lib/aerospace";
import type { OverviewResponse } from "@/types/spacex";

export default function HomePage() {
  const launches = getFallbackUpcomingLaunches();
  const initialOverview: OverviewResponse = {
    nextLaunch: launches[0],
    upcomingLaunches: launches,
    launchpads: FALLBACK_LAUNCHPAD_WEATHER,
    cadence: FALLBACK_CADENCE,
    kpis: {
      totalLaunches: 468,
      successRate: 99.1,
      boosterLandings: 412,
      activeBoosters: 18,
      reflightRecord: 26,
    },
    dataSources: {
      launches: "fallback",
      weather: "fallback",
      spacex: "fallback",
    },
    generatedAt: new Date().toISOString(),
  };

  const initialIss = computeIssKeplerianFallback(Date.now());

  return (
    <Suspense
      fallback={
        <div className="py-16 text-center font-mono text-xs text-sky-500">
          Initializing Orbital Telemetry Command...
        </div>
      }
    >
      <MissionControlClient
        initialOverview={initialOverview}
        initialIss={initialIss}
      />
    </Suspense>
  );
}
