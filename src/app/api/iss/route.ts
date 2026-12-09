import { NextResponse } from "next/server";
import { computeIssKeplerianFallback } from "@/lib/aerospace";
import { fetchJsonWithTimeout } from "@/lib/fetch-with-timeout";
import { issApiSchema } from "@/lib/schemas";
import type { IssTelemetry } from "@/types/spacex";

export async function GET() {
  try {
    const raw = await fetchJsonWithTimeout<unknown>(
      "https://api.wheretheiss.at/v1/satellites/25544",
      { timeoutMs: 3500, revalidate: 15 }
    );
    const parsed = issApiSchema.parse(raw);

    const payload: IssTelemetry = {
      latitude: Number(parsed.latitude.toFixed(4)),
      longitude: Number(parsed.longitude.toFixed(4)),
      altitudeKm: Number(parsed.altitude.toFixed(2)),
      velocityKmh: Number(parsed.velocity.toFixed(1)),
      visibility: parsed.visibility === "daylight" ? "daylight" : "eclipsed",
      timestamp: parsed.timestamp,
      source: "live",
    };

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
      },
    });
  } catch {
    const fallback = computeIssKeplerianFallback(Date.now());
    return NextResponse.json(fallback, {
      headers: {
        "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20",
      },
    });
  }
}
