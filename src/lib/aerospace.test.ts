import { describe, expect, it } from "vitest";
import {
  buildDeterministicFlightDirectorBrief,
  calculateMissionProfile,
  computeIssKeplerianFallback,
  computeSimulatorTelemetry,
  evaluateLaunchCommitCriteria,
  formatCountdown,
  SIMULATOR_TOTAL_DURATION_SEC,
} from "./aerospace";

describe("Launch Commit Criteria (GO / HOLD / NO-GO)", () => {
  it("returns GO with high readiness score under calm clear conditions", () => {
    const res = evaluateLaunchCommitCriteria({
      windSpeedKmh: 14,
      windGustsKmh: 22,
      precipitationMm: 0,
      cloudCoverPct: 20,
      weatherCode: 1,
    });
    expect(res.verdict).toBe("GO");
    expect(res.readinessScore).toBeGreaterThanOrEqual(85);
    expect(res.checks.every((c) => c.status === "GO")).toBe(true);
  });

  it("returns HOLD when surface winds or gusts cross caution threshold", () => {
    const res = evaluateLaunchCommitCriteria({
      windSpeedKmh: 38,
      windGustsKmh: 50,
      precipitationMm: 0,
      cloudCoverPct: 40,
      weatherCode: 2,
    });
    expect(res.verdict).toBe("HOLD");
    expect(res.readinessScore).toBeLessThanOrEqual(74);
  });

  it("returns NO-GO during thunderstorms or extreme winds", () => {
    const res = evaluateLaunchCommitCriteria({
      windSpeedKmh: 56,
      windGustsKmh: 72,
      precipitationMm: 4.2,
      cloudCoverPct: 98,
      weatherCode: 95,
    });
    expect(res.verdict).toBe("NO-GO");
    expect(res.readinessScore).toBeLessThanOrEqual(42);
    expect(res.weatherSummary).toBe("Thunderstorm");
  });
});

describe("Payload-to-Orbit Mission Designer", () => {
  it("selects Falcon 9 as optimal for 12,000 kg LEO ASDS from LC-39A", () => {
    const res = calculateMissionProfile({
      payloadKg: 12000,
      orbit: "LEO",
      padId: "lc-39a",
      landingMode: "ASDS",
    });
    expect(res.deltaVMps).toBe(9400);
    expect(res.recommendedVehicle?.rocketName).toBe("Falcon 9");
    expect(res.recommendedVehicle?.costPerKgUsd).toBeGreaterThan(0);
    expect(res.recommendedVehicle?.utilizationPct).toBeGreaterThan(0);
  });

  it("requires Starship for 95,000 kg Mars payload under Mechazilla recovery", () => {
    const res = calculateMissionProfile({
      payloadKg: 95000,
      orbit: "Mars",
      padId: "starbase",
      landingMode: "MECHAZILLA",
    });
    expect(res.deltaVMps).toBe(13200);
    expect(res.recommendedVehicle?.rocketName).toBe("Starship");
    const f9 = res.vehicles.find((v) => v.rocketName === "Falcon 9");
    expect(f9?.compatible).toBe(false);
  });

  it("flags Starship incompatible at Vandenberg SLC-4E", () => {
    const res = calculateMissionProfile({
      payloadKg: 100000,
      orbit: "LEO",
      padId: "slc-4e",
      landingMode: "MECHAZILLA",
    });
    expect(res.recommendedVehicle).toBeNull();
  });
});

describe("Interactive Launch Telemetry Simulator", () => {
  it("starts at ignition on pad at T-00:05 with 100% propellant", () => {
    const p = computeSimulatorTelemetry("falcon-9", "LEO", "ASDS", -5);
    expect(p.altitudeKm).toBe(0);
    expect(p.velocityKmh).toBe(0);
    expect(p.propellantPct).toBe(100);
    expect(p.currentMilestone.id).toBe("ignition");
    expect(p.isComplete).toBe(false);
  });

  it("progresses through Max-Q, Stage Separation, Booster Landing, and SECO", () => {
    const maxQ = computeSimulatorTelemetry("falcon-9", "LEO", "ASDS", 80);
    expect(maxQ.currentMilestone.id).toBe("max-q");
    expect(maxQ.stage).toBe(1);

    const stageSep = computeSimulatorTelemetry("falcon-9", "LEO", "ASDS", 180);
    expect(stageSep.stage).toBe(2);
    expect(stageSep.currentMilestone.id).toBe("stage-sep");

    const landed = computeSimulatorTelemetry("falcon-9", "LEO", "ASDS", 470);
    expect(landed.boosterLanded).toBe(true);
    expect(landed.boosterAltitudeKm).toBe(0);

    const orbit = computeSimulatorTelemetry(
      "falcon-9",
      "LEO",
      "ASDS",
      SIMULATOR_TOTAL_DURATION_SEC
    );
    expect(orbit.isComplete).toBe(true);
    expect(orbit.currentMilestone.id).toBe("seco");
    expect(orbit.gForce).toBe(0);
    expect(orbit.velocityKmh).toBeGreaterThan(27000);
  });
});

describe("Countdown Formatter & ISS Keplerian Fallback", () => {
  it("formats future and past timestamps cleanly", () => {
    const base = Date.UTC(2026, 5, 1, 12, 0, 0);
    const future = new Date(base + (2 * 86400 + 3 * 3600 + 4 * 60 + 5) * 1000).toISOString();
    const resFuture = formatCountdown(future, base);
    expect(resFuture.isPast).toBe(false);
    expect(resFuture.formatted).toBe("T-02:03:04:05");

    const past = new Date(base - 65 * 1000).toISOString();
    const resPast = formatCountdown(past, base);
    expect(resPast.isPast).toBe(true);
    expect(resPast.formatted).toBe("T+00:00:01:05");
  });

  it("computes physically realistic ISS orbital telemetry", () => {
    const iss = computeIssKeplerianFallback(Date.UTC(2026, 5, 1, 12, 0, 0));
    expect(iss.latitude).toBeGreaterThanOrEqual(-51.7);
    expect(iss.latitude).toBeLessThanOrEqual(51.7);
    expect(iss.longitude).toBeGreaterThanOrEqual(-180);
    expect(iss.longitude).toBeLessThanOrEqual(180);
    expect(iss.altitudeKm).toBeGreaterThan(400);
    expect(iss.velocityKmh).toBeGreaterThan(27000);
    expect(iss.source).toBe("keplerian-fallback");
  });
});

describe("Deterministic Flight Director Fallback", () => {
  it("issues GO FOR LAUNCH under nominal weather and answers custom questions", () => {
    const brief = buildDeterministicFlightDirectorBrief({
      vehicleName: "Falcon 9 Block 5",
      missionName: "Starlink 12-18",
      targetOrbit: "LEO",
      padName: "LC-39A",
      weatherVerdict: "GO",
      windSpeedKmh: 15,
      windGustsKmh: 22,
      precipitationMm: 0,
      cloudCoverPct: 20,
      question: "Are Max-Q loads nominal?",
      locale: "en",
    });
    expect(brief.flightDirectorCall).toBe("GO FOR LAUNCH");
    expect(brief.source).toBe("telemetry-engine");
    expect(brief.readinessScore).toBeGreaterThanOrEqual(80);
    expect(brief.answer).toContain("Max-Q");
  });

  it("issues SCRUB under NO-GO storm conditions in French", () => {
    const brief = buildDeterministicFlightDirectorBrief({
      vehicleName: "Starship",
      missionName: "IFT-9",
      targetOrbit: "LEO",
      padName: "Starbase TX",
      weatherVerdict: "NO-GO",
      windSpeedKmh: 58,
      windGustsKmh: 76,
      precipitationMm: 5.0,
      cloudCoverPct: 95,
      locale: "fr",
    });
    expect(brief.flightDirectorCall).toBe("SCRUB");
    expect(brief.readinessScore).toBeLessThanOrEqual(40);
    expect(brief.weatherImpact).toContain("pas de tir");
  });
});
