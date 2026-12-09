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

  // Sync ?pad= query param (from Command Palette)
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

  // Refresh overview in background on client mount for freshest live data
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

  // Poll live ISS orbital telemetry every 15 seconds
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
      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      : selectedPad.verdict === "HOLD"
        ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
        : "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300";

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-sky-700 dark:text-sky-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{t.control.eyebrow}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {t.control.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {t.control.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/simulator"
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-white transition hover:bg-sky-500"
          >
            <Activity className="h-4 w-4" />
            <span>{t.nav.simulator}</span>
          </Link>
          <button
            type="button"
            onClick={handleOpenDirector}
            className="inline-flex items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-4 py-2.5 font-mono text-xs font-semibold tracking-wider text-sky-700 transition hover:bg-sky-500/20 dark:text-sky-300"
          >
            <Bot className="h-4 w-4" />
            <span>{t.actions.aiDirector}</span>
          </button>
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
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="font-mono text-[10px] uppercase tracking-wider">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4 text-sky-500" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl dark:text-white">
                {kpi.value}
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {kpi.sub}
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Split: 3D Globe + Next Launch HUD & Live Weather Matrix */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <OrbitalGlobe
            launchpads={overview.launchpads}
            selectedPadId={selectedPadId}
            onSelectPad={setSelectedPadId}
            iss={iss}
          />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Next Launch Countdown Card */}
          <div className="hud-panel p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">
                  {t.control.nextLaunch}
                </div>
                <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                  {overview.nextLaunch.missionName}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-slate-500 dark:text-slate-400">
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

            <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {overview.nextLaunch.description}
            </p>
          </div>

          {/* Launchpad Live Weather GO / NO-GO Matrix */}
          <div className="hud-panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{t.control.weatherMatrix}</span>
                </div>
                <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  {selectedPad.name}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded-md border px-3 py-1 font-mono text-xs font-bold tracking-wider",
                    verdictBadgeClass
                  )}
                >
                  {selectedPad.verdict} · {selectedPad.readinessScore}%
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-1 font-mono text-[10px] text-slate-500">
                  <Thermometer className="h-3 w-3 text-sky-500" />
                  <span>TEMP</span>
                </div>
                <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                  {selectedPad.temperatureC}°C
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-1 font-mono text-[10px] text-slate-500">
                  <Wind className="h-3 w-3 text-sky-500" />
                  <span>WIND / GUST</span>
                </div>
                <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                  {selectedPad.windSpeedKmh} / {selectedPad.windGustsKmh}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-1 font-mono text-[10px] text-slate-500">
                  <Cloud className="h-3 w-3 text-sky-500" />
                  <span>CLOUDS</span>
                </div>
                <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                  {selectedPad.cloudCoverPct}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-1 font-mono text-[10px] text-slate-500">
                  <ShieldAlert className="h-3 w-3 text-sky-500" />
                  <span>PRECIP</span>
                </div>
                <div className="mt-1 font-mono text-sm font-bold tabular-nums">
                  {selectedPad.precipitationMm} mm
                </div>
              </div>
            </div>

            <div className="mt-4 divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-white/10 dark:border-white/10">
              {selectedPad.checks.map((check) => (
                <div
                  key={check.id}
                  className="flex items-center justify-between px-3 py-2 font-mono text-xs"
                >
                  <span className="text-slate-600 dark:text-slate-300">
                    {check.label}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums text-slate-900 dark:text-white">
                      {check.value}
                    </span>
                    <span className="hidden text-[10px] text-slate-400 sm:inline">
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
        <div className="hud-panel p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">
                TELEMETRY ANALYTICS
              </div>
              <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                {t.control.cadenceTitle}
              </h2>
            </div>
            <span className="rounded-full border border-slate-200 px-2.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-white/10">
              2016–2025
            </span>
          </div>
          <LaunchCadenceChart data={overview.cadence} />
        </div>

        <div className="hud-panel p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">
                LAUNCH LIBRARY 2
              </div>
              <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                {t.control.upcomingManifest}
              </h2>
            </div>
            <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] uppercase text-sky-700 dark:text-sky-300">
              {overview.dataSources.launches}
            </span>
          </div>

          <div className="space-y-2.5">
            {overview.upcomingLaunches.slice(0, 5).map((launch) => (
              <div
                key={launch.id}
                className="rounded-lg border border-slate-200/80 bg-slate-50/80 p-3 transition hover:border-sky-500/40 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {launch.missionName}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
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
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-500">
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
