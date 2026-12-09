import { z } from "zod";

export const ll2LaunchSchema = z.object({
  id: z.string(),
  name: z.string(),
  net: z.string(),
  status: z
    .object({
      abbrev: z.string().optional(),
      name: z.string().optional(),
    })
    .optional(),
  rocket: z
    .object({
      configuration: z
        .object({
          name: z.string().optional(),
          full_name: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
  mission: z
    .object({
      name: z.string().optional(),
      description: z.string().nullable().optional(),
      orbit: z
        .object({
          abbrev: z.string().optional(),
          name: z.string().optional(),
        })
        .nullable()
        .optional(),
    })
    .nullable()
    .optional(),
  pad: z
    .object({
      name: z.string().optional(),
      location: z
        .object({
          name: z.string().optional(),
        })
        .optional(),
    })
    .optional(),
  probability: z.number().nullable().optional(),
  image: z.string().nullable().optional(),
});

export const ll2ResponseSchema = z.object({
  results: z.array(ll2LaunchSchema),
});

export const spacexRocketSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string().default("rocket"),
  active: z.boolean().default(true),
  stages: z.number().default(2),
  boosters: z.number().default(0),
  cost_per_launch: z.number().default(67000000),
  success_rate_pct: z.number().default(98),
  first_flight: z.string().default("2010-06-04"),
  height: z.object({ meters: z.number().nullable().optional() }).optional(),
  diameter: z.object({ meters: z.number().nullable().optional() }).optional(),
  mass: z.object({ kg: z.number().nullable().optional() }).optional(),
  payload_weights: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        kg: z.number(),
      })
    )
    .optional(),
  description: z.string().default(""),
  flickr_images: z.array(z.string()).optional(),
  wikipedia: z.string().optional(),
});

export const spacexDragonSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string().default("capsule"),
  active: z.boolean().default(true),
  crew_capacity: z.number().default(0),
  orbit_duration_yr: z.number().default(2),
  dry_mass_kg: z.number().default(4200),
  launch_payload_mass: z.object({ kg: z.number().optional() }).optional(),
  return_payload_mass: z.object({ kg: z.number().optional() }).optional(),
  first_flight: z.string().nullable().optional(),
  description: z.string().default(""),
  flickr_images: z.array(z.string()).optional(),
  wikipedia: z.string().optional(),
});

export const spacexCoreSchema = z.object({
  id: z.string(),
  serial: z.string(),
  status: z.string().default("unknown"),
  reuse_count: z.number().default(0),
  rtls_landings: z.number().default(0),
  asds_landings: z.number().default(0),
  last_update: z.string().nullable().optional(),
  block: z.number().nullable().optional(),
  launches: z.array(z.string()).optional(),
});

export const openMeteoCurrentSchema = z.object({
  current: z.object({
    temperature_2m: z.number(),
    wind_speed_10m: z.number(),
    wind_gusts_10m: z.number(),
    precipitation: z.number(),
    cloud_cover: z.number(),
    weather_code: z.number(),
  }),
});

export const issApiSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  altitude: z.number(),
  velocity: z.number(),
  visibility: z.string(),
  timestamp: z.number(),
});

export const flightDirectorRequestSchema = z.object({
  vehicleName: z.string().min(1).max(80).default("Falcon 9 Block 5"),
  missionName: z.string().min(1).max(120).default("Starlink Orbital Deployment"),
  targetOrbit: z.string().min(1).max(40).default("LEO"),
  padName: z.string().min(1).max(80).default("LC-39A Kennedy Space Center"),
  weatherVerdict: z.enum(["GO", "HOLD", "NO-GO"]).default("GO"),
  windSpeedKmh: z.number().min(0).max(300).default(18),
  windGustsKmh: z.number().min(0).max(350).default(26),
  precipitationMm: z.number().min(0).max(200).default(0),
  cloudCoverPct: z.number().min(0).max(100).default(24),
  question: z.string().max(400).optional(),
  locale: z.enum(["en", "fr"]).default("en"),
});

export const flightDirectorBriefSchema = z.object({
  readinessScore: z.number().min(0).max(100),
  weatherImpact: z.string(),
  orbitAnalysis: z.string(),
  reusabilityAdvantage: z.string(),
  riskFactors: z.array(z.string()).min(1).max(6),
  flightDirectorCall: z.enum(["GO FOR LAUNCH", "HOLD", "SCRUB"]),
  answer: z.string().optional(),
});
