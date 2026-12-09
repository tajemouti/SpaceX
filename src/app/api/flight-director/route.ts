import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { buildDeterministicFlightDirectorBrief } from "@/lib/aerospace";
import {
  flightDirectorBriefSchema,
  flightDirectorRequestSchema,
} from "@/lib/schemas";
import type { FlightDirectorBrief } from "@/types/spacex";

// Simple in-memory cache + per-IP rate limiting for serverless/edge runtime
const responseCache = new Map<string, { expiresAt: number; data: FlightDirectorBrief }>();
const rateLimitBucket = new Map<string, { count: number; resetAt: number }>();

const CACHE_TTL_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = rateLimitBucket.get(clientKey);
  if (!entry || entry.resetAt < now) {
    rateLimitBucket.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = flightDirectorRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const cacheKey = JSON.stringify({
    v: input.vehicleName,
    m: input.missionName,
    o: input.targetOrbit,
    p: input.padName,
    w: input.weatherVerdict,
    ws: Math.round(input.windSpeedKmh),
    wg: Math.round(input.windGustsKmh),
    pr: Number(input.precipitationMm.toFixed(1)),
    q: input.question?.trim() ?? "",
    l: input.locale,
  });

  const cached = responseCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.data);
  }

  const clientIp =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const modelName = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey || !checkRateLimit(clientIp)) {
    const fallback = buildDeterministicFlightDirectorBrief(input);
    responseCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      data: fallback,
    });
    return NextResponse.json(fallback);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const languageInstruction =
      input.locale === "fr"
        ? "Respond strictly in concise aerospace French."
        : "Respond strictly in concise aerospace English.";

    const prompt = [
      "You are the SpaceX Orbital OS Flight Director.",
      languageInstruction,
      "Return ONLY valid JSON matching this exact shape (no markdown code fences):",
      `{
  "readinessScore": number (0-100),
  "weatherImpact": string,
  "orbitAnalysis": string,
  "reusabilityAdvantage": string,
  "riskFactors": string[] (2-4 concise items),
  "flightDirectorCall": "GO FOR LAUNCH" | "HOLD" | "SCRUB",
  "answer": string (optional, required if a user question is provided)
}`,
      `Mission Context:
- Vehicle: ${input.vehicleName}
- Mission: ${input.missionName}
- Target Orbit: ${input.targetOrbit}
- Launchpad: ${input.padName}
- Live Weather Verdict: ${input.weatherVerdict}
- Surface Wind: ${input.windSpeedKmh} km/h, Gusts: ${input.windGustsKmh} km/h, Precip: ${input.precipitationMm} mm/h, Cloud Cover: ${input.cloudCoverPct}%`,
      input.question ? `User Flight Question: ${input.question}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const aiResponse = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    });

    const text = aiResponse.text?.trim() ?? "";
    const jsonStart = text.indexOf("{");
    const jsonEnd = text.lastIndexOf("}");
    if (jsonStart === -1 || jsonEnd === -1) {
      throw new Error("Non-JSON response from Gemini");
    }

    const rawObj = JSON.parse(text.slice(jsonStart, jsonEnd + 1)) as unknown;
    const validated = flightDirectorBriefSchema.parse(rawObj);

    const result: FlightDirectorBrief = {
      ...validated,
      source: "gemini-ai",
      model: modelName,
      generatedAt: new Date().toISOString(),
    };

    responseCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      data: result,
    });

    return NextResponse.json(result);
  } catch {
    const fallback = buildDeterministicFlightDirectorBrief(input);
    return NextResponse.json(fallback);
  }
}
