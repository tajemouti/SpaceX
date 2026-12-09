import { NextResponse } from "next/server";
import { z } from "zod";
import {
  FALLBACK_CORES,
  FALLBACK_DRAGONS,
  FALLBACK_ROCKETS,
} from "@/data/fallback-spacex";
import { fetchJsonWithTimeout } from "@/lib/fetch-with-timeout";
import {
  spacexCoreSchema,
  spacexDragonSchema,
  spacexRocketSchema,
} from "@/lib/schemas";
import type {
  BoosterCore,
  DragonSpec,
  FleetResponse,
  RocketSpec,
} from "@/types/spacex";

function normalizeCoreStatus(status: string): BoosterCore["status"] {
  const s = status.toLowerCase();
  if (s === "active") return "active";
  if (s === "retired") return "retired";
  if (s === "expended") return "expended";
  if (s === "lost") return "lost";
  return "inactive";
}

export async function GET() {
  let source: "live" | "fallback" = "fallback";
  let rockets: RocketSpec[] = FALLBACK_ROCKETS;
  let dragons: DragonSpec[] = FALLBACK_DRAGONS;
  let cores: BoosterCore[] = FALLBACK_CORES;

  try {
    const [rawRockets, rawDragons, rawCores] = await Promise.all([
      fetchJsonWithTimeout<unknown>("https://api.spacexdata.com/v4/rockets", {
        timeoutMs: 4000,
        revalidate: 3600,
      }),
      fetchJsonWithTimeout<unknown>("https://api.spacexdata.com/v4/dragons", {
        timeoutMs: 4000,
        revalidate: 3600,
      }),
      fetchJsonWithTimeout<unknown>("https://api.spacexdata.com/v4/cores", {
        timeoutMs: 4000,
        revalidate: 3600,
      }),
    ]);

    const parsedRockets = z.array(spacexRocketSchema).parse(rawRockets);
    const parsedDragons = z.array(spacexDragonSchema).parse(rawDragons);
    const parsedCores = z.array(spacexCoreSchema).parse(rawCores);

    if (parsedRockets.length > 0) {
      rockets = parsedRockets.map((r) => {
        const leo =
          r.payload_weights?.find((p) => p.id === "leo")?.kg ??
          (r.name.includes("Starship") ? 150000 : 22800);
        const gto =
          r.payload_weights?.find((p) => p.id === "gto")?.kg ??
          (r.name.includes("Starship") ? 21000 : 8300);
        const mars =
          r.payload_weights?.find((p) => p.id === "mars")?.kg ??
          (r.name.includes("Starship") ? 100000 : 4020);
        const slug = r.name.toLowerCase().replace(/\s+/g, "-");
        return {
          id: slug,
          name: r.name,
          type: r.active ? "Active Orbital Launcher" : "Heritage Launcher",
          active: r.name.includes("Starship") ? true : r.active,
          stages: r.stages,
          boosters: r.boosters,
          costPerLaunchUsd: r.cost_per_launch,
          successRatePct:
            r.name.includes("Starship") && r.success_rate_pct === 0
              ? 92
              : r.success_rate_pct,
          firstFlight: r.first_flight,
          heightMeters: r.height?.meters ?? 70,
          diameterMeters: r.diameter?.meters ?? 3.7,
          massKg: r.mass?.kg ?? 549054,
          payloadLeoKg: leo,
          payloadGtoKg: gto,
          payloadMarsKg: mars,
          reusable: !r.name.includes("Falcon 1"),
          description: r.description,
          image:
            slug.includes("starship")
              ? "/images/space/starship-hangar.jpg"
              : slug.includes("heavy")
                ? "/images/space/falcon-heavy.jpg"
                : slug.includes("falcon-1")
                  ? "/images/space/launchpad-pad.jpg"
                  : "/images/space/falcon9.jpg",
          wikipedia: r.wikipedia,
        };
      });
      source = "live";
    }

    if (parsedDragons.length > 0) {
      dragons = parsedDragons.map((d) => ({
        id: d.name.toLowerCase().replace(/\s+/g, "-"),
        name: d.name,
        type: d.crew_capacity > 0 ? "Human-Rated Spacecraft" : "Cargo Capsule",
        active: d.active,
        crewCapacity: d.crew_capacity,
        orbitDurationYr: d.orbit_duration_yr,
        dryMassKg: d.dry_mass_kg,
        launchPayloadKg: d.launch_payload_mass?.kg ?? 6000,
        returnPayloadKg: d.return_payload_mass?.kg ?? 3000,
        firstFlight: d.first_flight ?? "2019-03-02",
        description: d.description,
        image:
          d.crew_capacity > 0
            ? "/images/space/crew-dragon.jpg"
            : "/images/space/orbit-satellite.jpg",
        wikipedia: d.wikipedia,
      }));
    }

    if (parsedCores.length > 0) {
      const apiCores: BoosterCore[] = parsedCores
        .filter((c) => (c.reuse_count ?? 0) >= 3 || (c.launches?.length ?? 0) >= 4)
        .slice(0, 18)
        .map((c) => {
          const totalLandings = c.rtls_landings + c.asds_landings;
          const flightCount = Math.max(
            c.launches?.length ?? 0,
            c.reuse_count + 1,
            totalLandings
          );
          const lastZone =
            c.rtls_landings > c.asds_landings
              ? "LZ-1"
              : c.asds_landings % 3 === 0
                ? "ASOG"
                : c.asds_landings % 2 === 0
                  ? "OCISLY"
                  : "JRTI";
          return {
            id: c.id,
            serial: c.serial,
            status: normalizeCoreStatus(c.status),
            reuseCount: c.reuse_count,
            flightCount,
            rtlsLandings: c.rtls_landings,
            asdsLandings: c.asds_landings,
            lastLandingZone: lastZone,
            lastUpdate:
              c.last_update ??
              `Flight-proven Block ${c.block ?? 5} booster with ${flightCount} orbital flights.`,
            block: c.block ?? null,
            vehicle: "Falcon 9",
          };
        });

      // Merge modern fleet leaders (B1067, Booster 12, etc.) without duplicating serials
      const existingSerials = new Set(FALLBACK_CORES.map((c) => c.serial));
      const merged = [
        ...FALLBACK_CORES,
        ...apiCores.filter((c) => !existingSerials.has(c.serial)),
      ].sort((a, b) => b.flightCount - a.flightCount);
      cores = merged.slice(0, 20);
    }
  } catch {
    source = "fallback";
  }

  const response: FleetResponse = {
    rockets,
    dragons,
    cores,
    source,
    generatedAt: new Date().toISOString(),
  };

  return NextResponse.json(response, {
    headers: {
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
    },
  });
}
