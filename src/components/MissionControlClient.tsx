"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Activity,
  Bot,
  CheckCircle2,
  Cloud,
  Flame,
  Gauge,
  MapPin,
  Rocket,
  ShieldAlert,
  Thermometer,
  Wind,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CountdownHud } from "@/components/CountdownHud";
import { OrbitalGlobe } from "@/components/OrbitalGlobe";
import { LaunchCadenceChart } from "@/components/TelemetryCharts";
import { useOrbital } from "@/context/OrbitalContext";
import { cn } from "@/lib/cn";
import { getDictionary } from "@/lib/i18n";
import type {
  IssTelemetry,
  LaunchpadWeather,
  OverviewResponse,
} from "@/types/spacex";

interface MissionControlClientProps {
  initialOverview: OverviewResponse;
  initialIss: IssTelemetry;
}

export function MissionControlClient({
  initialOverview,
  initialIss,
}: MissionControlClientProps) {
  const searchParams = useSearchParams();
  const { locale, openAiDirectorWithContext } = useOrbital();
  const t = getDictionary(locale);

  const [overview, setOverview] = useState<OverviewResponse>(initialOverview);
  const [iss, setIss] = useState<IssTelemetry>(initialIss);
  const [selectedPadId, setSelectedPadId] =
    useState<LaunchpadWeather["padId"]>("lc-39a");

  useEffect(() => {
    const padParam = searchParams.get("pad");
    if (
      padParam === "lc-39a" ||
      padParam === "starbase" ||
      padParam === "slc-4e"
    ) {
      setSelectedPadId(padParam);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    fetch("/api/overview")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: OverviewResponse | null) => {
        if (active && data) setOverview(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const pollIss = () => {
      fetch("/api/iss")
        .then((res) => (res.ok ? res.json() : null))
        .then((data: IssTelemetry | null) => {
          if (active && data) setIss(data);
        })
        .catch(() => {});
    };

    const timer = setInterval(pollIss, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const selectedPad = useMemo(
    () =>
      overview.launchpads.find((p) => p.padId === selectedPadId) ??
      overview.launchpads[0],
    [overview.launchpads, selectedPadId]
  );

  const handleOpenDirector = () => {
    openAiDirectorWithContext({
      vehicleName: overview.nextLaunch.rocketName,
      missionName: overview.nextLaunch.missionName,
      targetOrbit: overview.nextLaunch.orbit,
      padName: selectedPad.name,
      weatherVerdict: selectedPad.verdict,
      windSpeedKmh: selectedPad.windSpeedKmh,
      windGustsKmh: selectedPad.windGustsKmh,
      precipitationMm: selectedPad.precipitationMm,
      cloudCoverPct: selectedPad.cloudCoverPct,
    });
  };

  const verdictBadgeClass =
    selectedPad.verdict === "GO"
      ? "border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      : selectedPad.verdict === "HOLD"
        ? "border-amber-500/45 bg-amber-500/15 text-amber-700 dark:text-amber-300"
        : "border-rose-500/45 bg-rose-500/15 text-rose-700 dark:text-rose-300";

  return (
    <div className="space-y-6">
      {/* Cinematic Launchpad Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-black/12 bg-[#070A10] p-6 shadow-xl sm:p-8 dark:border-white/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/space/hero-launch.jpg"
          alt="Rocket liftoff plume at launchpad"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030508]/95 via-[#030508]/80 to-[#030508]/55" />
        <div className="pointer-events-none absolute -bottom-24 right-10 h-56 w-56 rounded-full bg-orange-500/25 blur-3xl animate-ignition-glow" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/45 bg-orange-500/15 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-orange-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t.control.eyebrow}</span>
            </div>
            <h1 className="font-display mt-3 text-2xl font-bold uppercase tracking-wider text-white sm:text-4xl">
              {t.control.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {t.control.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/simulator"
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2.5 font-mono text-xs font-bold tracking-wider text-white shadow-lg shadow-orange-600/25 transition hover:bg-orange-500"
            >
              <Activity className="h-4 w-4" />
              <span>{t.nav.simulator}</span>
            </Link>
            <button
              type="button"
              onClick={handleOpenDirector}
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-slate-100 backdrop-blur transition hover:border-orange-400/60 hover:bg-orange-500/20"
            >
              <Bot className="h-4 w-4 text-orange-400" />
              <span>{t.actions.aiDirector}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Fleet Reliability KPIs */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: t.control.kpis.launches,
            value: overview.kpis.totalLaunches.toLocaleString(),
            sub: "Orbital missions",
            icon: Rocket,
          },
          {
            label: t.control.kpis.successRate,
            value: `${overview.kpis.successRate}%`,
            sub: "Mission reliability",
            icon: CheckCircle2,
          },
          {
            label: t.control.kpis.landings,
            value: overview.kpis.boosterLandings.toLocaleString(),
            sub: "ASDS + RTLS + Tower",
            icon: Flame,
          },
          {
            label: t.control.kpis.reflightRecord,
            value: `${overview.kpis.reflightRecord}x`,
            sub: "Single booster (B1067)",
            icon: Gauge,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="hud-panel p-4">
              <div className="flex items-center justify-between text-neutral-500 dark:text-slate-400">
                <span className="font-mono text-[10px] uppercase tracking-wider">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4 text-orange-500" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#111318] sm:text-3xl dark:text-slate-100">
                {kpi.value}
              </div>
              <div className="mt-0.5 text-xs text-neutral-500 dark:text-slate-400">
                {kpi.sub}
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Split: 3D Globe + Next Launch HUD & Live Weather Matrix */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <OrbitalGlobe
            launchpads={overview.launchpads}
            selectedPadId={selectedPadId}
            onSelectPad={setSelectedPadId}
            iss={iss}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
          {/* Next Launch Countdown Card */}
          <div className="hud-panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-600 dark:text-orange-400">
                  {t.control.nextLaunch}
                </div>
                <h2 className="font-display mt-1 text-lg font-bold tracking-wide text-[#111318] sm:text-xl dark:text-slate-100">
                  {overview.nextLaunch.missionName}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-neutral-500 dark:text-slate-400">
                  <span>{overview.nextLaunch.rocketName}</span>
                  <span>•</span>
                  <span>{overview.nextLaunch.padName}</span>
                  <span>•</span>
                  <span className="text-sky-600 dark:text-sky-400">
                    {overview.nextLaunch.orbit}
                  </span>
                </div>
              </div>
              <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                {overview.nextLaunch.status}
              </span>
            </div>

            <div className="mt-4">
              <CountdownHud
                targetIso={overview.nextLaunch.net}
                label={t.control.countdownLabel}
              />
            </div>

            <p className="mt-4 text-xs leading-relaxed text-neutral-600 dark:text-slate-300">
              {overview.nextLaunch.description}
            </p>
          </div>

          {/* Launchpad Live Weather GO / NO-GO Matrix */}
          <div className="hud-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{t.control.weatherMatrix}</span>
                </div>
                <h3 className="mt-1 text-base font-bold text-[#111318] dark:text-slate-100">
                  {selectedPad.name}
                </h3>
              </div>

              <span
                className={cn(
                  "rounded-md border px-3 py-1 font-mono text-xs font-bold tracking-wider",
                  verdictBadgeClass
                )}
              >
                {selectedPad.verdict} · {selectedPad.readinessScore}%
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-lg border border-black/10 bg-black/[0.02] p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center gap-1 font-mono text-[10px] text-neutral-500 dark:text-slate-400">
                  <Thermometer className="h-3 w-3 text-orange-500" />
                  <span>TEMP</span>
                </div>
                <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                  {selectedPad.temperatureC}°C
                </div>
              </div>
              <div className="rounded-lg border border-black/10 bg-black/[0.02] p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center gap-1 font-mono text-[10px] text-neutral-500 dark:text-slate-400">
                  <Wind className="h-3 w-3 text-orange-500" />
                  <span>WIND / GUST</span>
                </div>
                <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                  {selectedPad.windSpeedKmh} / {selectedPad.windGustsKmh}
                </div>
              </div>
              <div className="rounded-lg border border-black/10 bg-black/[0.02] p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center gap-1 font-mono text-[10px] text-neutral-500 dark:text-slate-400">
                  <Cloud className="h-3 w-3 text-orange-500" />
                  <span>CLOUDS</span>
                </div>
                <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                  {selectedPad.cloudCoverPct}%
                </div>
              </div>
              <div className="rounded-lg border border-black/10 bg-black/[0.02] p-2.5 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="flex items-center gap-1 font-mono text-[10px] text-neutral-500 dark:text-slate-400">
                  <ShieldAlert className="h-3 w-3 text-orange-500" />
                  <span>PRECIP</span>
                </div>
                <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                  {selectedPad.precipitationMm} mm
                </div>
              </div>
            </div>

            <div className="mt-4 divide-y divide-black/10 rounded-lg border border-black/10 dark:divide-white/10 dark:border-white/10">
              {selectedPad.checks.map((check) => (
                <div
                  key={check.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 font-mono text-xs"
                >
                  <span className="min-w-0 text-neutral-600 dark:text-slate-300">
                    {check.label}
                  </span>
                  <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <span className="tabular-nums text-[#111318] dark:text-white">
                      {check.value}
                    </span>
                    <span className="hidden text-[10px] text-neutral-400 sm:inline">
                      ({check.threshold})
                    </span>
                    <span
                      className={cn(
                        "w-14 rounded px-1.5 py-0.5 text-center text-[10px] font-bold",
                        check.status === "GO"
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : check.status === "HOLD"
                            ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                            : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                      )}
                    >
                      {check.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Historical Cadence + Upcoming Launches Manifest */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="hud-panel min-w-0 p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
                TELEMETRY ANALYTICS
              </div>
              <h2 className="mt-0.5 text-lg font-bold text-[#111318] dark:text-slate-100">
                {t.control.cadenceTitle}
              </h2>
            </div>
            <span className="rounded-full border border-black/12 px-2.5 py-0.5 font-mono text-[10px] text-neutral-500 dark:border-white/10 dark:text-slate-400">
              2016–2025
            </span>
          </div>
          <LaunchCadenceChart data={overview.cadence} />
        </div>

        <div className="hud-panel min-w-0 p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
                LAUNCH LIBRARY 2
              </div>
              <h2 className="mt-0.5 text-lg font-bold text-[#111318] dark:text-slate-100">
                {t.control.upcomingManifest}
              </h2>
            </div>
            <span className="rounded-full border border-orange-500/35 bg-orange-500/10 px-2 py-0.5 font-mono text-[10px] uppercase text-orange-700 dark:text-orange-300">
              {overview.dataSources.launches}
            </span>
          </div>

          <div className="space-y-2.5">
            {overview.upcomingLaunches.slice(0, 5).map((launch) => (
              <div
                key={launch.id}
                className="rounded-lg border border-black/10 bg-black/[0.02] p-3 transition hover:border-orange-500/45 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#111318] dark:text-slate-100">
                      {launch.missionName}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-neutral-500 dark:text-slate-400">
                      {launch.rocketName} · {launch.padName}
                    </div>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-bold",
                      launch.status === "GO"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {launch.status}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-neutral-500 dark:text-slate-400">
                  <span>{new Date(launch.net).toUTCString().slice(0, 22)} UTC</span>
                  <span className="text-sky-600 dark:text-sky-400">{launch.orbit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
