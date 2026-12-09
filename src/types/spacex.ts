export type Locale = "en" | "fr";
export type ThemeMode = "dark" | "light";

export type LaunchStatusCode = "GO" | "TBD" | "TBC" | "HOLD" | "SUCCESS";
export type LaunchCommitVerdict = "GO" | "HOLD" | "NO-GO";

export interface UpcomingLaunch {
  id: string;
  name: string;
  missionName: string;
  net: string; // ISO-8601 launch window start
  status: LaunchStatusCode;
  statusName: string;
  rocketName: string;
  padName: string;
  padLocation: string;
  orbit: string;
  description: string;
  probability: number | null;
  image?: string;
}

export interface LaunchCommitCheck {
  id: "wind" | "gusts" | "precipitation" | "weatherCode" | "clouds";
  label: string;
  value: string;
  threshold: string;
  status: LaunchCommitVerdict;
}

export interface LaunchpadWeather {
  padId: "lc-39a" | "starbase" | "slc-4e";
  name: string;
  shortName: string;
  location: string;
  lat: number;
  lon: number;
  temperatureC: number;
  windSpeedKmh: number;
  windGustsKmh: number;
  precipitationMm: number;
  cloudCoverPct: number;
  weatherCode: number;
  weatherSummary: string;
  verdict: LaunchCommitVerdict;
  readinessScore: number;
  checks: LaunchCommitCheck[];
  updatedAt: string;
  isFallback: boolean;
}

export interface IssTelemetry {
  latitude: number;
  longitude: number;
  altitudeKm: number;
  velocityKmh: number;
  visibility: "daylight" | "eclipsed";
  timestamp: number;
  source: "live" | "keplerian-fallback";
}

export interface YearlyCadence {
  year: number;
  launches: number;
  successes: number;
  landings: number;
  successRate: number;
}

export interface OverviewResponse {
  nextLaunch: UpcomingLaunch;
  upcomingLaunches: UpcomingLaunch[];
  launchpads: LaunchpadWeather[];
  cadence: YearlyCadence[];
  kpis: {
    totalLaunches: number;
    successRate: number;
    boosterLandings: number;
    activeBoosters: number;
    reflightRecord: number;
  };
  dataSources: {
    launches: "live" | "fallback";
    weather: "live" | "fallback";
    spacex: "live" | "fallback";
  };
  generatedAt: string;
}

export interface RocketSpec {
  id: string;
  name: string;
  type: string;
  active: boolean;
  stages: number;
  boosters: number;
  costPerLaunchUsd: number;
  successRatePct: number;
  firstFlight: string;
  heightMeters: number;
  diameterMeters: number;
  massKg: number;
  payloadLeoKg: number;
  payloadGtoKg: number;
  payloadMarsKg: number;
  reusable: boolean;
  description: string;
  image: string;
  wikipedia?: string;
}

export interface DragonSpec {
  id: string;
  name: string;
  type: string;
  active: boolean;
  crewCapacity: number;
  orbitDurationYr: number;
  dryMassKg: number;
  launchPayloadKg: number;
  returnPayloadKg: number;
  firstFlight: string;
  description: string;
  image: string;
  wikipedia?: string;
}

export interface BoosterCore {
  id: string;
  serial: string;
  status: "active" | "retired" | "expended" | "lost" | "inactive";
  reuseCount: number;
  flightCount: number;
  rtlsLandings: number;
  asdsLandings: number;
  lastLandingZone: string;
  lastUpdate: string;
  block: number | null;
  vehicle: "Falcon 9" | "Falcon Heavy" | "Super Heavy";
}

export interface FleetResponse {
  rockets: RocketSpec[];
  dragons: DragonSpec[];
  cores: BoosterCore[];
  source: "live" | "fallback";
  generatedAt: string;
}

export type MissionOrbitCategory =
  | "LEO"
  | "GTO"
  | "Lunar"
  | "Mars"
  | "Starlink"
  | "ISS Crew";

export interface OrbitalMission {
  id: string;
  name: string;
  category: MissionOrbitCategory;
  vehicle: string;
  launchSite: string;
  targetOrbit: string;
  status: "Active" | "Upcoming" | "Scheduled" | "Completed";
  manufacturers: string[];
  description: string;
  payloadMassKg: number;
  crewSlots: number;
  launchWindow: string;
}

export interface MissionsResponse {
  missions: OrbitalMission[];
  source: "live" | "fallback";
  generatedAt: string;
}

export type SimulatorVehicleId = "falcon-9" | "falcon-heavy" | "starship";
export type SimulatorOrbitId = "LEO" | "GTO" | "Mars";
export type LandingProfileId = "RTLS" | "ASDS" | "MECHAZILLA";

export interface FlightMilestone {
  id: string;
  tSec: number;
  code: string;
  label: string;
  description: string;
  phase: "ignition" | "ascent" | "staging" | "recovery" | "orbit";
}

export interface FlightTelemetryPoint {
  elapsedSec: number;
  altitudeKm: number;
  velocityKmh: number;
  gForce: number;
  propellantPct: number;
  downrangeKm: number;
  boosterAltitudeKm: number;
  boosterDownrangeKm: number;
  boosterLanded: boolean;
  stage: 1 | 2;
  currentMilestone: FlightMilestone;
  completedMilestones: FlightMilestone[];
  progressPct: number;
  isComplete: boolean;
}

export interface MissionDesignerInput {
  payloadKg: number;
  orbit: SimulatorOrbitId;
  padId: "lc-39a" | "starbase" | "slc-4e";
  landingMode: LandingProfileId;
}

export interface VehicleCompatibilityResult {
  rocketId: string;
  rocketName: string;
  compatible: boolean;
  maxCapacityKg: number;
  utilizationPct: number;
  estimatedCostUsd: number;
  costPerKgUsd: number;
  reason?: string;
}

export interface MissionDesignerResult {
  deltaVMps: number;
  targetAltitudeKm: number;
  recommendedVehicle: VehicleCompatibilityResult | null;
  vehicles: VehicleCompatibilityResult[];
}

export interface FlightDirectorBrief {
  readinessScore: number;
  weatherImpact: string;
  orbitAnalysis: string;
  reusabilityAdvantage: string;
  riskFactors: string[];
  flightDirectorCall: "GO FOR LAUNCH" | "HOLD" | "SCRUB";
  answer?: string;
  source: "gemini-ai" | "telemetry-engine";
  model?: string;
  generatedAt: string;
}
