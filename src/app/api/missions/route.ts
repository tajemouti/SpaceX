import { NextResponse } from "next/server";
import { FALLBACK_MISSIONS } from "@/data/fallback-spacex";
import { fetchJsonWithTimeout } from "@/lib/fetch-with-timeout";
import { ll2ResponseSchema } from "@/lib/schemas";
import type {
  MissionOrbitCategory,
  MissionsResponse,
  OrbitalMission,
} from "@/types/spacex";

function inferCategory(name: string, orbit?: string): MissionOrbitCategory {
  const haystack = `${name} ${orbit ?? ""}`.toLowerCase();
  if (haystack.includes("starlink")) return "Starlink";
  if (haystack.includes("crew") || haystack.includes("iss") || haystack.includes("crs")) {
    return "ISS Crew";
  }
  if (haystack.includes("mars") || haystack.includes("tmi")) return "Mars";
  if (haystack.includes("lunar") || haystack.includes("moon") || haystack.includes("artemis") || haystack.includes("tli")) {
    return "Lunar";
  }
  if (haystack.includes("gto") || haystack.includes("geo")) return "GTO";
  return "LEO";
}

export async function GET() {
  let source: "live" | "fallback" = "fallback";
  let missions: OrbitalMission[] = [...FALLBACK_MISSIONS];

  try {
    const raw = await fetchJsonWithTimeout<unknown>(
      "https://ll.thespacedevs.com/2.2.0/launch/upcoming/?lsp__name=SpaceX&limit=6",
      { timeoutMs: 4000, revalidate: 900 }
    );
    const parsed = ll2ResponseSchema.parse(raw);

    const liveMissions: OrbitalMission[] = parsed.results.map((item) => {
      const mName = item.mission?.name || item.name;
      const orbitLabel =
        item.mission?.orbit?.name || item.mission?.orbit?.abbrev || "Low Earth Orbit";
      const category = inferCategory(mName, orbitLabel);
      return {
        id: `ll2-${item.id}`,
        name: mName,
        category,
        vehicle:
          item.rocket?.configuration?.full_name ||
          item.rocket?.configuration?.name ||
          "Falcon 9 Block 5",
        launchSite: item.pad?.name || "LC-39A Cape Canaveral",
        targetOrbit: orbitLabel,
        status: item.status?.abbrev === "GO" ? "Upcoming" : "Scheduled",
        manufacturers: ["SpaceX"],
        description:
          item.mission?.description ||
          `Scheduled SpaceX orbital launch targeting ${orbitLabel}.`,
        payloadMassKg: category === "Starlink" ? 17200 : category === "GTO" ? 6800 : 11400,
        crewSlots: category === "ISS Crew" ? 4 : 0,
        launchWindow: new Date(item.net).toUTCString().slice(0, 22),
      };
    });

    if (liveMissions.length > 0) {
      const seenNames = new Set(liveMissions.map((m) => m.name.toLowerCase()));
      missions = [
        ...liveMissions,
        ...FALLBACK_MISSIONS.filter((m) => !seenNames.has(m.name.toLowerCase())),
      ];
      source = "live";
    }
  } catch {
    source = "fallback";
  }

  const payload: MissionsResponse = {
    missions,
    source,
    generatedAt: new Date().toISOString(),
  };

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
    },
  });
}
