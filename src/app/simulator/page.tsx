"use client";

import {
  Activity,
  Bot,
  CheckCircle2,
  Flame,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useOrbital } from "@/context/OrbitalContext";
import {
  computeSimulatorTelemetry,
  getSimulatorMilestones,
  SIMULATOR_TOTAL_DURATION_SEC,
} from "@/lib/aerospace";
import { cn } from "@/lib/cn";
import { getDictionary } from "@/lib/i18n";
import { telemetrySound } from "@/lib/sound";
import type {
  LandingProfileId,
  SimulatorOrbitId,
  SimulatorVehicleId,
} from "@/types/spacex";

function formatMissionClock(sec: number): string {
  const sign = sec < 0 ? "T-" : "T+";
  const abs = Math.floor(Math.abs(sec));
  const m = String(Math.floor(abs / 60)).padStart(2, "0");
  const s = String(abs % 60).padStart(2, "0");
  return `${sign}${m}:${s}`;
}

export default function SimulatorPage() {
  const { locale, audioEnabled, toggleAudio, openAiDirectorWithContext } =
    useOrbital();
  const t = getDictionary(locale);

  const [vehicle, setVehicle] = useState<SimulatorVehicleId>("falcon-9");
  const [orbit, setOrbit] = useState<SimulatorOrbitId>("LEO");
  const [landingProfile, setLandingProfile] = useState<LandingProfileId>("ASDS");
  const [speed, setSpeed] = useState<1 | 2 | 5>(2);
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState<number>(-5);

  const lastMilestoneRef = useRef<string>("ignition");
  const lastCountdownSecRef = useRef<number>(-6);

  const telemetry = useMemo(
    () => computeSimulatorTelemetry(vehicle, orbit, landingProfile, elapsedSec),
    [vehicle, orbit, landingProfile, elapsedSec]
  );

  const allMilestones = useMemo(
    () => getSimulatorMilestones(vehicle, orbit, landingProfile),
    [vehicle, orbit, landingProfile]
  );

  useEffect(() => {
    if (vehicle === "starship" && landingProfile !== "MECHAZILLA") {
      setLandingProfile("MECHAZILLA");
    } else if (vehicle !== "starship" && landingProfile === "MECHAZILLA") {
      setLandingProfile("ASDS");
    }
  }, [vehicle, landingProfile]);

  useEffect(() => {
    if (!running) {
      telemetrySound.stopRumble();
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      setElapsedSec((prev) => {
        const next = prev + dtSec * speed;
        if (next >= SIMULATOR_TOTAL_DURATION_SEC) {
          setRunning(false);
          telemetrySound.stopRumble();
          return SIMULATOR_TOTAL_DURATION_SEC;
        }
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      telemetrySound.stopRumble();
    };
  }, [running, speed]);

  useEffect(() => {
    if (!audioEnabled || !running) {
      telemetrySound.stopRumble();
      return;
    }

    if (elapsedSec < 0) {
      const secInt = Math.ceil(elapsedSec);
      if (secInt !== lastCountdownSecRef.current) {
        lastCountdownSecRef.current = secInt;
        telemetrySound.playBeep(740, 0.08, 0.05);
      }
    } else if (elapsedSec >= 0 && elapsedSec < 155) {
      telemetrySound.startRumble();
    } else {
      telemetrySound.stopRumble();
    }

    if (telemetry.currentMilestone.id !== lastMilestoneRef.current) {
      lastMilestoneRef.current = telemetry.currentMilestone.id;
      telemetrySound.playMilestoneChime();
    }
  }, [audioEnabled, running, elapsedSec, telemetry.currentMilestone.id]);

  const handleIgniteOrToggle = () => {
    if (telemetry.isComplete) {
      setElapsedSec(-5);
      lastMilestoneRef.current = "ignition";
      lastCountdownSecRef.current = -6;
      setRunning(true);
      return;
    }
    setRunning((prev) => !prev);
  };

  const handleReset = () => {
    setRunning(false);
    telemetrySound.stopRumble();
    setElapsedSec(-5);
    lastMilestoneRef.current = "ignition";
    lastCountdownSecRef.current = -6;
  };

  const mapPoint = (downrangeKm: number, altKm: number) => {
    const x = 44 + Math.min(1, downrangeKm / 1900) * 560;
    const y = 224 - Math.min(1, altKm / 360) * 184;
    return { x, y };
  };

  const upperPos = mapPoint(telemetry.downrangeKm, telemetry.altitudeKm);
  const boosterPos = mapPoint(
    telemetry.boosterDownrangeKm,
    telemetry.boosterAltitudeKm
  );

  const ascentPathD = useMemo(() => {
    const pts: string[] = [];
    for (let s = 0; s <= SIMULATOR_TOTAL_DURATION_SEC; s += 15) {
      const p = computeSimulatorTelemetry(vehicle, orbit, landingProfile, s);
      const { x, y } = mapPoint(p.downrangeKm, p.altitudeKm);
      pts.push(`${s === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [vehicle, orbit, landingProfile]);

  const boosterPathD = useMemo(() => {
    const pts: string[] = [];
    for (let s = 162; s <= 465; s += 15) {
      const p = computeSimulatorTelemetry(vehicle, orbit, landingProfile, s);
      const { x, y } = mapPoint(p.boosterDownrangeKm, p.boosterAltitudeKm);
      pts.push(`${s === 162 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [vehicle, orbit, landingProfile]);

  const landingZoneX =
    landingProfile === "RTLS" || landingProfile === "MECHAZILLA" ? 48 : 226;

  return (
    <div className="space-y-6">
      {/* Cinematic Launchpad Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-black/12 bg-[#070A10] p-6 shadow-xl sm:p-7 dark:border-white/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/space/launchpad-pad.jpg"
          alt="Orbital launchpad atmosphere"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030508]/95 via-[#030508]/80 to-[#030508]/60" />

        <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/45 bg-orange-500/15 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-orange-300">
              <Activity className="h-3.5 w-3.5" />
              <span>{t.simulator.eyebrow}</span>
            </div>
            <h1 className="font-display mt-3 text-2xl font-bold uppercase tracking-wider text-white sm:text-4xl">
              {t.simulator.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              {t.simulator.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleAudio}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-mono text-xs font-semibold transition",
                audioEnabled
                  ? "border-emerald-500/45 bg-emerald-500/20 text-emerald-300"
                  : "border-white/20 bg-white/10 text-slate-200 hover:border-orange-400/50"
              )}
            >
              {audioEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              <span>{audioEnabled ? t.actions.audioOn : t.actions.audioOff}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                openAiDirectorWithContext({
                  vehicleName:
                    vehicle === "falcon-9"
                      ? "Falcon 9 Block 5"
                      : vehicle === "falcon-heavy"
                        ? "Falcon Heavy"
                        : "Starship / Super Heavy",
                  missionName: `Simulated ${orbit} Flight (${landingProfile})`,
                  targetOrbit: orbit,
                  padName:
                    vehicle === "starship"
                      ? "Starbase Boca Chica"
                      : "Kennedy Space Center LC-39A",
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/45 bg-orange-500/15 px-3 py-2 font-mono text-xs font-semibold text-orange-300 transition hover:bg-orange-500/25"
            >
              <Bot className="h-4 w-4" />
              <span>{t.actions.aiDirector}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Configuration & Ignition Controls */}
      <section className="hud-panel p-5">
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-neutral-500 dark:text-slate-400">
              {t.simulator.vehicle}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "falcon-9", label: "F9" },
                  { id: "falcon-heavy", label: "FH" },
                  { id: "starship", label: "Ship" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={running}
                  onClick={() => {
                    setVehicle(item.id);
                    handleReset();
                  }}
                  className={cn(
                    "rounded-lg border px-2 py-2 font-mono text-xs font-semibold transition disabled:opacity-50",
                    vehicle === item.id
                      ? "border-orange-500 bg-orange-500/15 text-orange-700 dark:text-orange-300"
                      : "border-black/12 text-neutral-600 hover:border-orange-400/50 dark:border-white/10 dark:text-slate-300"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-neutral-500 dark:text-slate-400">
              {t.simulator.orbit}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(["LEO", "GTO", "Mars"] as const).map((o) => (
                <button
                  key={o}
                  type="button"
                  disabled={running}
                  onClick={() => {
                    setOrbit(o);
                    handleReset();
                  }}
                  className={cn(
                    "rounded-lg border px-2 py-2 font-mono text-xs font-semibold transition disabled:opacity-50",
                    orbit === o
                      ? "border-orange-500 bg-orange-500/15 text-orange-700 dark:text-orange-300"
                      : "border-black/12 text-neutral-600 hover:border-orange-400/50 dark:border-white/10 dark:text-slate-300"
                  )}
                >
                  {o}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-neutral-500 dark:text-slate-400">
              {t.simulator.landing}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "RTLS", label: "RTLS" },
                  { id: "ASDS", label: "ASDS" },
                  { id: "MECHAZILLA", label: "Tower" },
                ] as const
              ).map((lp) => {
                const disabled =
                  running ||
                  (lp.id === "MECHAZILLA" && vehicle !== "starship") ||
                  (lp.id !== "MECHAZILLA" && vehicle === "starship");
                return (
                  <button
                    key={lp.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setLandingProfile(lp.id);
                      handleReset();
                    }}
                    className={cn(
                      "rounded-lg border px-2 py-2 font-mono text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40",
                      landingProfile === lp.id
                        ? "border-orange-500 bg-orange-500/15 text-orange-700 dark:text-orange-300"
                        : "border-black/12 text-neutral-600 hover:border-orange-400/50 dark:border-white/10 dark:text-slate-300"
                    )}
                  >
                    {lp.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-neutral-500 dark:text-slate-400">
              {t.simulator.speed}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {([1, 2, 5] as const).map((mult) => (
                <button
                  key={mult}
                  type="button"
                  onClick={() => setSpeed(mult)}
                  className={cn(
                    "rounded-lg border px-2 py-2 font-mono text-xs font-semibold transition",
                    speed === mult
                      ? "border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "border-black/12 text-neutral-600 hover:border-orange-400/50 dark:border-white/10 dark:text-slate-300"
                  )}
                >
                  {mult}x
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="relative">
              {running && (
                <span
                  aria-hidden="true"
                  className="animate-ignition-glow pointer-events-none absolute -inset-1 rounded-lg bg-orange-500/40 blur-md"
                />
              )}
              <button
                type="button"
                onClick={handleIgniteOrToggle}
                className={cn(
                  "relative inline-flex items-center gap-2 rounded-lg px-5 py-2.5 font-mono text-xs font-bold tracking-wider text-white shadow-lg transition",
                  running
                    ? "bg-amber-600 hover:bg-amber-500"
                    : "bg-orange-600 shadow-orange-600/30 hover:bg-orange-500"
                )}
              >
                {running ? (
                  <>
                    <Pause className="h-4 w-4" />
                    <span>{t.actions.pause}</span>
                  </>
                ) : (
                  <>
                    {elapsedSec > -5 && !telemetry.isComplete ? (
                      <Play className="h-4 w-4" />
                    ) : (
                      <Flame className="h-4 w-4" />
                    )}
                    <span>
                      {elapsedSec > -5 && !telemetry.isComplete
                        ? t.actions.resume
                        : t.actions.ignite}
                    </span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/12 px-3.5 py-2.5 font-mono text-xs font-semibold text-neutral-700 transition hover:border-orange-500/50 dark:border-white/10 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.actions.reset}</span>
            </button>
          </div>

          <div className="flex items-center gap-4 font-mono">
            <div className="text-right">
              <div className="text-[10px] uppercase text-neutral-500 dark:text-slate-400">
                MISSION CLOCK
              </div>
              <div className="text-xl font-bold tabular-nums text-orange-600 dark:text-orange-400">
                {formatMissionClock(telemetry.elapsedSec)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase text-neutral-500 dark:text-slate-400">
                STAGE
              </div>
              <div className="text-xl font-bold text-[#111318] dark:text-white">
                S{telemetry.stage}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Animated Telemetry Readouts */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          {
            label: t.simulator.altitude,
            value: `${telemetry.altitudeKm.toFixed(1)}`,
            unit: "km",
          },
          {
            label: t.simulator.velocity,
            value: telemetry.velocityKmh.toLocaleString(),
            unit: "km/h",
          },
          {
            label: t.simulator.gForce,
            value: `${telemetry.gForce.toFixed(2)}`,
            unit: "G",
          },
          {
            label: t.simulator.propellant,
            value: `${telemetry.propellantPct.toFixed(1)}`,
            unit: "%",
          },
          {
            label: t.simulator.downrange,
            value: `${telemetry.downrangeKm.toFixed(1)}`,
            unit: "km",
          },
        ].map((metric) => (
          <div key={metric.label} className="hud-panel p-4">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-neutral-500 dark:text-slate-400">
              <span>{metric.label}</span>
              <Gauge className="h-3.5 w-3.5 text-orange-500" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#111318] dark:text-white">
              {metric.value}
              <span className="ml-1 text-xs font-normal text-neutral-500">
                {metric.unit}
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* 2D Flight Trajectory Arc + Mission Event Log */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="hud-panel min-w-0 p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
                GUIDANCE & NAVIGATION
              </div>
              <h2 className="text-base font-bold text-[#111318] dark:text-slate-100">
                {t.simulator.trajectory}
              </h2>
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px]">
              <span className="flex items-center gap-1 text-orange-500">
                <span className="h-2 w-2 rounded-full bg-orange-400" /> Upper Stage
              </span>
              <span className="flex items-center gap-1 text-sky-500">
                <span className="h-2 w-2 rounded-full bg-sky-400" /> Booster Recovery
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-black/15 bg-[#04060A] p-2 dark:border-white/10">
            <svg
              viewBox="0 0 640 260"
              className="h-64 w-full"
              role="img"
              aria-label="Live 2D Flight Trajectory Arc"
            >
              <defs>
                <linearGradient id="earthCurve" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#030508" stopOpacity="0.98" />
                </linearGradient>
                <linearGradient id="atmoLine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.06" />
                  <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.06" />
                </linearGradient>
              </defs>

              <line
                x1="20"
                y1="173"
                x2="620"
                y2="173"
                stroke="url(#atmoLine)"
                strokeDasharray="4 4"
              />
              <text
                x="538"
                y="168"
                fill="#38bdf8"
                fontSize="9"
                fontFamily="monospace"
                opacity="0.75"
              >
                KARMAN LINE 100 KM
              </text>

              <path
                d="M0,228 Q320,210 640,236 L640,260 L0,260 Z"
                fill="url(#earthCurve)"
              />

              <circle cx="44" cy="224" r="4" fill="#f97316" />
              <text
                x="28"
                y="246"
                fill="#94a3b8"
                fontSize="9"
                fontFamily="monospace"
              >
                PAD
              </text>

              <rect
                x={landingZoneX - 8}
                y="222"
                width="16"
                height="4"
                rx="1"
                fill="#10b981"
              />
              <text
                x={landingZoneX - 16}
                y="246"
                fill="#10b981"
                fontSize="9"
                fontFamily="monospace"
              >
                {landingProfile}
              </text>

              <path
                d={ascentPathD}
                fill="none"
                stroke="#f97316"
                strokeOpacity="0.35"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <path
                d={boosterPathD}
                fill="none"
                stroke="#38bdf8"
                strokeOpacity="0.35"
                strokeWidth="1.8"
                strokeDasharray="3 4"
              />

              {telemetry.elapsedSec >= 162 && (
                <g>
                  <circle
                    cx={boosterPos.x}
                    cy={boosterPos.y}
                    r="5.5"
                    fill={telemetry.boosterLanded ? "#10b981" : "#38bdf8"}
                  />
                  <text
                    x={boosterPos.x + 8}
                    y={boosterPos.y + 3}
                    fill={telemetry.boosterLanded ? "#10b981" : "#38bdf8"}
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {telemetry.boosterLanded
                      ? "BOOSTER LANDED"
                      : `B1 ${telemetry.boosterAltitudeKm.toFixed(0)}km`}
                  </text>
                </g>
              )}

              <g>
                <circle
                  cx={upperPos.x}
                  cy={upperPos.y}
                  r="8"
                  fill="#f97316"
                  opacity="0.28"
                />
                <circle cx={upperPos.x} cy={upperPos.y} r="4.5" fill="#fb923c" />
                <text
                  x={Math.min(upperPos.x + 10, 520)}
                  y={Math.max(upperPos.y - 8, 18)}
                  fill="#f8fafc"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {telemetry.stage === 1 ? "STACK" : "STAGE 2"}{" "}
                  {telemetry.altitudeKm.toFixed(0)}km
                </text>
              </g>
            </svg>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-black/10 bg-black/[0.02] px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="font-mono text-xs font-semibold text-orange-600 dark:text-orange-400">
              {telemetry.currentMilestone.code} · {telemetry.currentMilestone.label}
            </div>
            <div className="font-mono text-xs tabular-nums text-neutral-500">
              {telemetry.progressPct}%
            </div>
          </div>
        </div>

        {/* Mission Event Log */}
        <div className="hud-panel min-w-0 p-5 lg:col-span-4">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
            FLIGHT TIMELINE
          </div>
          <h2 className="mb-4 text-base font-bold text-[#111318] dark:text-slate-100">
            {t.simulator.eventLog}
          </h2>

          <ol className="space-y-2.5">
            {allMilestones.map((m) => {
              const reached = telemetry.elapsedSec >= m.tSec;
              const isCurrent = telemetry.currentMilestone.id === m.id;
              return (
                <li
                  key={m.id}
                  className={cn(
                    "rounded-lg border px-3 py-2.5 transition",
                    isCurrent
                      ? "border-orange-500/60 bg-orange-500/12"
                      : reached
                        ? "border-emerald-500/35 bg-emerald-500/5"
                        : "border-black/10 opacity-60 dark:border-white/10"
                  )}
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-bold text-[#111318] dark:text-white">
                      {m.code}
                    </span>
                    {reached && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    )}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-neutral-800 dark:text-slate-100">
                    {m.label}
                  </div>
                  <div className="mt-0.5 text-[11px] text-neutral-500 dark:text-slate-400">
                    {m.description}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </div>
  );
}
