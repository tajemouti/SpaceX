import { FALLBACK_ROCKETS } from "@/data/fallback-spacex";
import type {
  FlightDirectorBrief,
  FlightMilestone,
  FlightTelemetryPoint,
  IssTelemetry,
  LandingProfileId,
  LaunchCommitCheck,
  LaunchCommitVerdict,
  MissionDesignerInput,
  MissionDesignerResult,
  RocketSpec,
  SimulatorOrbitId,
  SimulatorVehicleId,
  VehicleCompatibilityResult,
} from "@/types/spacex";

export interface WeatherMetricsInput {
  windSpeedKmh: number;
  windGustsKmh: number;
  precipitationMm: number;
  cloudCoverPct: number;
  weatherCode: number;
}

export function describeWmoWeatherCode(code: number): string {
  if (code === 0) return "Clear sky";
  if (code === 1) return "Mainly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog / rime";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow / ice";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code >= 85 && code <= 86) return "Snow showers";
  if (code >= 95) return "Thunderstorm";
  return "Variable sky";
}

export function evaluateLaunchCommitCriteria(input: WeatherMetricsInput): {
  verdict: LaunchCommitVerdict;
  readinessScore: number;
  weatherSummary: string;
  checks: LaunchCommitCheck[];
} {
  const weatherSummary = describeWmoWeatherCode(input.weatherCode);

  const windStatus: LaunchCommitVerdict =
    input.windSpeedKmh >= 50 ? "NO-GO" : input.windSpeedKmh >= 35 ? "HOLD" : "GO";

  const gustStatus: LaunchCommitVerdict =
    input.windGustsKmh >= 65 ? "NO-GO" : input.windGustsKmh >= 48 ? "HOLD" : "GO";

  const precipStatus: LaunchCommitVerdict =
    input.precipitationMm >= 2.5 ? "NO-GO" : input.precipitationMm >= 0.5 ? "HOLD" : "GO";

  const isThunderstorm = input.weatherCode >= 95;
  const isHeavyPrecip =
    (input.weatherCode >= 63 && input.weatherCode <= 67) ||
    (input.weatherCode >= 81 && input.weatherCode <= 82);
  const stormStatus: LaunchCommitVerdict = isThunderstorm
    ? "NO-GO"
    : isHeavyPrecip
      ? "HOLD"
      : "GO";

  const cloudStatus: LaunchCommitVerdict =
    input.cloudCoverPct >= 95 && input.precipitationMm > 0
      ? "NO-GO"
      : input.cloudCoverPct >= 82
        ? "HOLD"
        : "GO";

  const checks: LaunchCommitCheck[] = [
    {
      id: "wind",
      label: "Surface Wind",
      value: `${input.windSpeedKmh.toFixed(1)} km/h`,
      threshold: "< 35 km/h",
      status: windStatus,
    },
    {
      id: "gusts",
      label: "Peak Gusts",
      value: `${input.windGustsKmh.toFixed(1)} km/h`,
      threshold: "< 48 km/h",
      status: gustStatus,
    },
    {
      id: "precipitation",
      label: "Precipitation",
      value: `${input.precipitationMm.toFixed(1)} mm/h`,
      threshold: "< 0.5 mm/h",
      status: precipStatus,
    },
    {
      id: "weatherCode",
      label: "Storm / Lightning",
      value: weatherSummary,
      threshold: "No T-Storm",
      status: stormStatus,
    },
    {
      id: "clouds",
      label: "Cloud Ceiling",
      value: `${Math.round(input.cloudCoverPct)}%`,
      threshold: "< 82%",
      status: cloudStatus,
    },
  ];

  const hasNoGo = checks.some((c) => c.status === "NO-GO");
  const holdCount = checks.filter((c) => c.status === "HOLD").length;

  const verdict: LaunchCommitVerdict = hasNoGo
    ? "NO-GO"
    : holdCount > 0
      ? "HOLD"
      : "GO";

  let score = 100;
  score -= Math.min(28, input.windSpeedKmh * 0.45);
  score -= Math.min(20, Math.max(0, input.windGustsKmh - 20) * 0.4);
  score -= Math.min(25, input.precipitationMm * 8);
  score -= Math.min(12, input.cloudCoverPct * 0.12);
  if (isThunderstorm) score -= 35;
  if (hasNoGo) score = Math.min(score, 42);
  else if (verdict === "HOLD") score = Math.min(score, 74);

  return {
    verdict,
    readinessScore: Math.max(5, Math.min(99, Math.round(score))),
    weatherSummary,
    checks,
  };
}

/**
 * Deterministic Keplerian circular-orbit approximation for the ISS
 * (inclination 51.64°, orbital period 92.68 min, Earth rotation 0.25°/min).
 */
export function computeIssKeplerianFallback(timestampMs: number = Date.now()): IssTelemetry {
  const periodSec = 5560.8; // 92.68 minutes
  const epochSec = timestampMs / 1000;
  const phase = ((epochSec % periodSec) / periodSec) * 2 * Math.PI;

  const inclinationDeg = 51.64;
  const latitude = Number((inclinationDeg * Math.sin(phase)).toFixed(4));

  const orbitalLonDeg = ((phase * 180) / Math.PI) * 1.0;
  const earthRotationDeg = ((epochSec % 86400) / 86400) * 360;
  let longitude = ((orbitalLonDeg - earthRotationDeg + 540) % 360) - 180;
  longitude = Number(longitude.toFixed(4));

  const altitudeKm = Number((419.4 + 2.8 * Math.cos(phase * 2)).toFixed(2));
  const velocityKmh = Number((27584 + 24 * Math.sin(phase)).toFixed(1));

  // Approximate subsolar longitude from UTC time
  const utcHours = (epochSec % 86400) / 3600;
  const subsolarLon = ((12 - utcHours) * 15 + 540) % 360 - 180;
  const lonDiff = Math.abs(((longitude - subsolarLon + 540) % 360) - 180);
  const visibility: "daylight" | "eclipsed" = lonDiff < 102 ? "daylight" : "eclipsed";

  return {
    latitude,
    longitude,
    altitudeKm,
    velocityKmh,
    visibility,
    timestamp: Math.floor(epochSec),
    source: "keplerian-fallback",
  };
}

export interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  totalSeconds: number;
  isPast: boolean;
  formatted: string;
}

export function formatCountdown(targetIso: string, nowMs: number = Date.now()): CountdownParts {
  const targetMs = new Date(targetIso).getTime();
  const diffMs = Number.isFinite(targetMs) ? targetMs - nowMs : 0;
  const isPast = diffMs < 0;
  const absSec = Math.floor(Math.abs(diffMs) / 1000);

  const d = Math.floor(absSec / 86400);
  const h = Math.floor((absSec % 86400) / 3600);
  const m = Math.floor((absSec % 3600) / 60);
  const s = absSec % 60;

  const pad = (n: number) => String(n).padStart(2, "0");
  const days = pad(d);
  const hours = pad(h);
  const minutes = pad(m);
  const seconds = pad(s);

  return {
    days,
    hours,
    minutes,
    seconds,
    totalSeconds: isPast ? -absSec : absSec,
    isPast,
    formatted: `${isPast ? "T+" : "T-"}${days}:${hours}:${minutes}:${seconds}`,
  };
}

export function calculateMissionProfile(
  input: MissionDesignerInput,
  rockets: RocketSpec[] = FALLBACK_ROCKETS
): MissionDesignerResult {
  const orbitSpec: Record<SimulatorOrbitId, { deltaV: number; altitudeKm: number }> = {
    LEO: { deltaV: 9400, altitudeKm: 420 },
    GTO: { deltaV: 11850, altitudeKm: 35786 },
    Mars: { deltaV: 13200, altitudeKm: 225000000 },
  };

  // Landing mode payload penalty & cost modifier
  const landingFactor: Record<LandingProfileId, { payloadFactor: number; costFactor: number }> = {
    RTLS: { payloadFactor: 0.72, costFactor: 0.92 },
    ASDS: { payloadFactor: 0.88, costFactor: 1.0 },
    MECHAZILLA: { payloadFactor: 1.0, costFactor: 0.85 },
  };

  const activeRockets = rockets.filter((r) => r.active);
  const results: VehicleCompatibilityResult[] = activeRockets.map((rocket) => {
    const baseCap =
      input.orbit === "LEO"
        ? rocket.payloadLeoKg
        : input.orbit === "GTO"
          ? rocket.payloadGtoKg
          : rocket.payloadMarsKg;

    const isStarship = rocket.id.toLowerCase().includes("starship");
    const mode = landingFactor[input.landingMode];

    if (input.landingMode === "MECHAZILLA" && !isStarship) {
      return {
        rocketId: rocket.id,
        rocketName: rocket.name,
        compatible: false,
        maxCapacityKg: baseCap,
        utilizationPct: 0,
        estimatedCostUsd: rocket.costPerLaunchUsd,
        costPerKgUsd: 0,
        reason: "Mechazilla tower catch is exclusive to Starship / Super Heavy.",
      };
    }

    if (isStarship && input.padId !== "starbase" && input.padId !== "lc-39a") {
      return {
        rocketId: rocket.id,
        rocketName: rocket.name,
        compatible: false,
        maxCapacityKg: baseCap,
        utilizationPct: 0,
        estimatedCostUsd: rocket.costPerLaunchUsd,
        costPerKgUsd: 0,
        reason: "Starship requires Starbase TX or LC-39A orbital launch mount.",
      };
    }

    const effectiveCap = Math.round(
      baseCap * (isStarship ? 1.0 : mode.payloadFactor)
    );
    const compatible = effectiveCap >= input.payloadKg && effectiveCap > 0;
    const utilizationPct =
      effectiveCap > 0 ? Math.min(100, Math.round((input.payloadKg / effectiveCap) * 100)) : 0;

    const estimatedCostUsd = Math.round(rocket.costPerLaunchUsd * mode.costFactor);
    const costPerKgUsd =
      input.payloadKg > 0 ? Math.round(estimatedCostUsd / input.payloadKg) : 0;

    return {
      rocketId: rocket.id,
      rocketName: rocket.name,
      compatible,
      maxCapacityKg: effectiveCap,
      utilizationPct,
      estimatedCostUsd,
      costPerKgUsd,
      reason: compatible
        ? undefined
        : `Payload (${input.payloadKg.toLocaleString()} kg) exceeds ${rocket.name} ${input.orbit} limit (${effectiveCap.toLocaleString()} kg) under ${input.landingMode}.`,
    };
  });

  const compatibleList = results
    .filter((v) => v.compatible)
    .sort((a, b) => a.estimatedCostUsd - b.estimatedCostUsd);

  return {
    deltaVMps: orbitSpec[input.orbit].deltaV,
    targetAltitudeKm: orbitSpec[input.orbit].altitudeKm,
    recommendedVehicle: compatibleList[0] ?? null,
    vehicles: results,
  };
}

export const SIMULATOR_TOTAL_DURATION_SEC = 540; // T+09:00 full orbital insertion

export function getSimulatorMilestones(
  vehicle: SimulatorVehicleId,
  orbit: SimulatorOrbitId,
  landingProfile: LandingProfileId
): FlightMilestone[] {
  const isStarship = vehicle === "starship";
  const landingTitle =
    landingProfile === "MECHAZILLA"
      ? "Mechazilla Tower Catch"
      : landingProfile === "RTLS"
        ? "RTLS Touchdown (LZ-1)"
        : "Drone Ship Touchdown (ASOG)";

  return [
    {
      id: "ignition",
      tSec: -5,
      code: "T-00:05",
      label: isStarship ? "Raptor 33-Engine Startup" : "Merlin Engine Ignition",
      description: "Main engine ignition sequence verified; thrust ramp nominal.",
      phase: "ignition",
    },
    {
      id: "liftoff",
      tSec: 0,
      code: "T+00:00",
      label: "Liftoff & Tower Clear",
      description: "Hold-down clamps released; vehicle pitching onto orbital azimuth.",
      phase: "ascent",
    },
    {
      id: "max-q",
      tSec: 72,
      code: "T+01:12",
      label: "Max-Q (Max Dynamic Pressure)",
      description: "Peak aerodynamic loading through supersonic transonic barrier.",
      phase: "ascent",
    },
    {
      id: "meco",
      tSec: 155,
      code: "T+02:35",
      label: isStarship ? "Hot-Stage Cutout" : "MECO (Main Engine Cutoff)",
      description: "First stage propellant depleted to recovery reserve margin.",
      phase: "staging",
    },
    {
      id: "stage-sep",
      tSec: 162,
      code: "T+02:42",
      label: "Stage Separation & SES-1",
      description: "Upper stage ignited; first-stage booster initiates autonomous flip.",
      phase: "staging",
    },
    {
      id: "entry-burn",
      tSec: 365,
      code: "T+06:05",
      label: "Booster Flip & Entry Burn",
      description: "Grid fins deployed; three engines firing to decelerate through upper atmosphere.",
      phase: "recovery",
    },
    {
      id: "landing-burn",
      tSec: 465,
      code: "T+07:45",
      label: landingTitle,
      description: `Autonomous propulsive recovery complete via ${landingProfile} profile.`,
      phase: "recovery",
    },
    {
      id: "seco",
      tSec: 525,
      code: "T+08:45",
      label: `SECO — ${orbit} Insertion Achieved`,
      description: `Second engine cutoff confirmed; payload nominal in target ${orbit} trajectory.`,
      phase: "orbit",
    },
  ];
}

export function computeSimulatorTelemetry(
  vehicle: SimulatorVehicleId,
  orbit: SimulatorOrbitId,
  landingProfile: LandingProfileId,
  elapsedSec: number
): FlightTelemetryPoint {
  const clampedT = Math.max(-5, Math.min(SIMULATOR_TOTAL_DURATION_SEC, elapsedSec));
  const milestones = getSimulatorMilestones(vehicle, orbit, landingProfile);

  const completedMilestones = milestones.filter((m) => clampedT >= m.tSec);
  const currentMilestone =
    completedMilestones[completedMilestones.length - 1] ?? milestones[0];

  const targetOrbitAltKm = orbit === "LEO" ? 245 : orbit === "GTO" ? 310 : 340;
  const targetVelKmh = orbit === "LEO" ? 27650 : orbit === "GTO" ? 34800 : 39400;
  const vehicleAccelFactor =
    vehicle === "falcon-heavy" ? 1.15 : vehicle === "starship" ? 0.96 : 1.0;

  if (clampedT <= 0) {
    return {
      elapsedSec: clampedT,
      altitudeKm: 0,
      velocityKmh: 0,
      gForce: Number((1.0 + ((clampedT + 5) / 5) * 0.25).toFixed(2)),
      propellantPct: 100,
      downrangeKm: 0,
      boosterAltitudeKm: 0,
      boosterDownrangeKm: 0,
      boosterLanded: false,
      stage: 1,
      currentMilestone,
      completedMilestones,
      progressPct: Math.round(((clampedT + 5) / (SIMULATOR_TOTAL_DURATION_SEC + 5)) * 100),
      isComplete: false,
    };
  }

  const stage: 1 | 2 = clampedT < 162 ? 1 : 2;
  const ascentFrac = Math.min(1, clampedT / 525);
  const smoothAscent = 1 - Math.pow(1 - ascentFrac, 1.85);

  const altitudeKm = Number((targetOrbitAltKm * smoothAscent).toFixed(1));
  const velocityKmh = Number(
    (targetVelKmh * Math.pow(ascentFrac, 1.35) * (clampedT >= 525 ? 1 : 0.99)).toFixed(0)
  );
  const downrangeKm = Number((1850 * Math.pow(ascentFrac, 1.75)).toFixed(1));

  let gForce = 1.2;
  if (clampedT < 155) {
    // Stage 1 ascent G-load rises as propellant burns
    gForce = (1.35 + (clampedT / 155) * 2.4) * vehicleAccelFactor;
  } else if (clampedT < 165) {
    // MECO / staging zero-G dip
    gForce = 0.2;
  } else if (clampedT < 525) {
    // Stage 2 vacuum burn
    gForce = (0.95 + ((clampedT - 165) / 360) * 2.2) * vehicleAccelFactor;
  } else {
    // Orbital coast (microgravity)
    gForce = 0.0;
  }

  let propellantPct = 100;
  if (clampedT < 162) {
    propellantPct = Math.max(8, 100 - (clampedT / 162) * 92);
  } else if (clampedT < 525) {
    // Stage 2 starts at 100% of upper-stage tank and burns down to ~4% reserve
    propellantPct = Math.max(4, 100 - ((clampedT - 162) / (525 - 162)) * 96);
  } else {
    propellantPct = 4;
  }

  // Booster recovery arc after stage separation (T+162s -> T+465s)
  let boosterAltitudeKm = altitudeKm;
  let boosterDownrangeKm = downrangeKm;
  let boosterLanded = false;

  if (clampedT >= 162) {
    const sepAlt = targetOrbitAltKm * (1 - Math.pow(1 - 162 / 525, 1.85));
    const sepDownrange = 1850 * Math.pow(162 / 525, 1.75);
    const landingDownrange =
      landingProfile === "RTLS" || landingProfile === "MECHAZILLA" ? 12 : 620;

    if (clampedT >= 465) {
      boosterAltitudeKm = 0;
      boosterDownrangeKm = landingDownrange;
      boosterLanded = true;
    } else {
      const recFrac = (clampedT - 162) / (465 - 162);
      // Parabolic coast up to apogee then descent to 0
      const apogeeBoost = Math.sin(recFrac * Math.PI) * 32;
      boosterAltitudeKm = Math.max(0, sepAlt * (1 - recFrac) + apogeeBoost);
      boosterDownrangeKm = sepDownrange + (landingDownrange - sepDownrange) * recFrac;
    }
  }

  return {
    elapsedSec: clampedT,
    altitudeKm,
    velocityKmh,
    gForce: Number(gForce.toFixed(2)),
    propellantPct: Number(propellantPct.toFixed(1)),
    downrangeKm,
    boosterAltitudeKm: Number(boosterAltitudeKm.toFixed(1)),
    boosterDownrangeKm: Number(boosterDownrangeKm.toFixed(1)),
    boosterLanded,
    stage,
    currentMilestone,
    completedMilestones,
    progressPct: Math.min(
      100,
      Math.round(((clampedT + 5) / (SIMULATOR_TOTAL_DURATION_SEC + 5)) * 100)
    ),
    isComplete: clampedT >= SIMULATOR_TOTAL_DURATION_SEC,
  };
}

export interface DeterministicBriefInput {
  vehicleName: string;
  missionName: string;
  targetOrbit: string;
  padName: string;
  weatherVerdict: LaunchCommitVerdict;
  windSpeedKmh: number;
  windGustsKmh: number;
  precipitationMm: number;
  cloudCoverPct: number;
  question?: string;
  locale?: "en" | "fr";
}

export function buildDeterministicFlightDirectorBrief(
  input: DeterministicBriefInput
): FlightDirectorBrief {
  const isFr = input.locale === "fr";
  const weatherEval = evaluateLaunchCommitCriteria({
    windSpeedKmh: input.windSpeedKmh,
    windGustsKmh: input.windGustsKmh,
    precipitationMm: input.precipitationMm,
    cloudCoverPct: input.cloudCoverPct,
    weatherCode: input.precipitationMm >= 2.5 ? 95 : input.precipitationMm > 0 ? 61 : 1,
  });

  const effectiveVerdict =
    input.weatherVerdict === "NO-GO" || weatherEval.verdict === "NO-GO"
      ? "NO-GO"
      : input.weatherVerdict === "HOLD" || weatherEval.verdict === "HOLD"
        ? "HOLD"
        : "GO";

  const flightDirectorCall: FlightDirectorBrief["flightDirectorCall"] =
    effectiveVerdict === "NO-GO"
      ? "SCRUB"
      : effectiveVerdict === "HOLD"
        ? "HOLD"
        : "GO FOR LAUNCH";

  const readinessScore =
    effectiveVerdict === "NO-GO"
      ? Math.min(weatherEval.readinessScore, 38)
      : effectiveVerdict === "HOLD"
        ? Math.min(weatherEval.readinessScore, 72)
        : Math.max(weatherEval.readinessScore, 84);

  const weatherImpact = isFr
    ? `Au pas de tir ${input.padName}, vents en surface à ${input.windSpeedKmh.toFixed(1)} km/h (rafales ${input.windGustsKmh.toFixed(1)} km/h), précipitations ${input.precipitationMm.toFixed(1)} mm/h et couverture nuageuse à ${Math.round(input.cloudCoverPct)}%. Statut météo : ${effectiveVerdict}.`
    : `At ${input.padName}, surface winds are ${input.windSpeedKmh.toFixed(1)} km/h (gusts ${input.windGustsKmh.toFixed(1)} km/h), precipitation ${input.precipitationMm.toFixed(1)} mm/h, and cloud cover ${Math.round(input.cloudCoverPct)}%. Weather commit status: ${effectiveVerdict}.`;

  const orbitAnalysis = isFr
    ? `Trajectoire ${input.targetOrbit} nominale pour ${input.vehicleName} sur la mission ${input.missionName}. Fenêtre d'injection optimisée avec marge de propergol de réserve pour la récupération du premier étage.`
    : `${input.targetOrbit} insertion profile is nominal for ${input.vehicleName} on ${input.missionName}. Ascent corridor preserves upper-stage Delta-V margins while maintaining booster recovery reserves.`;

  const isStarship = input.vehicleName.toLowerCase().includes("starship");
  const reusabilityAdvantage = isFr
    ? isStarship
      ? "Architecture entièrement réutilisable avec récupération Mechazilla réduisant drastiquement le coût par kg en orbite."
      : "Premier étage éprouvé en vol avec récupération autonome sur barge ou LZ-1, réduisant le coût de lancement de plus de 60%."
    : isStarship
      ? "Full-stack rapid reusability with Mechazilla tower catch slashes orbital cost per kilogram and enables high-cadence deep-space logistics."
      : "Flight-proven booster recovery via ASDS or RTLS cuts launch turnaround cost by over 60% while maintaining 99%+ mission reliability.";

  const riskFactors: string[] = [];
  if (input.windGustsKmh >= 40) {
    riskFactors.push(
      isFr
        ? `Cisaillement de vent élevé (${input.windGustsKmh.toFixed(1)} km/h) nécessitant une surveillance Max-Q.`
        : `Elevated wind gusts (${input.windGustsKmh.toFixed(1)} km/h) requiring upper-level wind shear verification at Max-Q.`
    );
  }
  if (input.precipitationMm > 0) {
    riskFactors.push(
      isFr
        ? `Risque de foudre déclenchée en présence de précipitations (${input.precipitationMm.toFixed(1)} mm/h).`
        : `Triggered lightning constraint active due to pad precipitation (${input.precipitationMm.toFixed(1)} mm/h).`
    );
  }
  if (input.cloudCoverPct >= 75) {
    riskFactors.push(
      isFr
        ? `Couverture nuageuse dense (${Math.round(input.cloudCoverPct)}%) limitant le suivi optique et la marge d'enclume.`
        : `Dense cloud deck (${Math.round(input.cloudCoverPct)}%) constrains optical tracking and thick-cloud commit criteria.`
    );
  }
  if (riskFactors.length === 0) {
    riskFactors.push(
      isFr
        ? "Couloir de sécurité maritime et aérien à confirmer avant T-15 minutes."
        : "Range safety maritime & airspace corridor clearance required prior to T-15 minutes.",
      isFr
        ? "Surveillance des vents haute altitude (jet stream) jusqu'au chargement RP-1/LOX."
        : "Upper-atmosphere jet stream wind-load check continues through cryogenic propellant load."
    );
  }

  let answer: string | undefined;
  if (input.question && input.question.trim().length > 0) {
    const q = input.question.trim();
    answer = isFr
      ? `[Moteur Télémétrie] Réponse pour "${q}" : Pour ${input.vehicleName} vers ${input.targetOrbit} depuis ${input.padName}, le verdict actuel est ${flightDirectorCall} (score ${readinessScore}/100). Vents ${input.windSpeedKmh.toFixed(1)} km/h, rafales ${input.windGustsKmh.toFixed(1)} km/h. Toutes les marges propulsives et de récupération restent dans les tolérances nominales si la météo reste ${effectiveVerdict}.`
      : `[Telemetry Engine] Assessment for "${q}": For ${input.vehicleName} targeting ${input.targetOrbit} from ${input.padName}, current director call is ${flightDirectorCall} (${readinessScore}/100). With surface winds at ${input.windSpeedKmh.toFixed(1)} km/h and gusts at ${input.windGustsKmh.toFixed(1)} km/h, ascent loads, propellant margins, and booster recovery corridors remain within nominal envelopes under ${effectiveVerdict} weather conditions.`;
  }

  return {
    readinessScore,
    weatherImpact,
    orbitAnalysis,
    reusabilityAdvantage,
    riskFactors,
    flightDirectorCall,
    answer,
    source: "telemetry-engine",
    generatedAt: new Date().toISOString(),
  };
}
