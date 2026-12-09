"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Award,
  Bot,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Layers,
  Rocket,
  Search,
  Sliders,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PayloadComparisonChart } from "@/components/TelemetryCharts";
import { useOrbital } from "@/context/OrbitalContext";
import { calculateMissionProfile } from "@/lib/aerospace";
import { cn } from "@/lib/cn";
import { getDictionary } from "@/lib/i18n";
import type {
  FleetResponse,
  LandingProfileId,
  LaunchpadWeather,
  SimulatorOrbitId,
} from "@/types/spacex";

type FleetTab = "hangar" | "cores" | "designer";

export function FleetClient({ initialFleet }: { initialFleet: FleetResponse }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    locale,
    reservedRocketIds,
    toggleRocketReservation,
    reservedDragonIds,
    toggleDragonReservation,
    openAiDirectorWithContext,
  } = useOrbital();
  const t = getDictionary(locale);

  const [fleet, setFleet] = useState<FleetResponse>(initialFleet);
  const [activeTab, setActiveTab] = useState<FleetTab>("hangar");

  // Booster Core Registry filters
  const [coreQuery, setCoreQuery] = useState("");
  const [coreStatus, setCoreStatus] = useState<string>("all");

  // Custom Mission Designer state (synced to URL query params)
  const [payloadKg, setPayloadKg] = useState<number>(15000);
  const [orbit, setOrbit] = useState<SimulatorOrbitId>("LEO");
  const [padId, setPadId] = useState<LaunchpadWeather["padId"]>("lc-39a");
  const [landingMode, setLandingMode] = useState<LandingProfileId>("ASDS");
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Hydrate live fleet from API
  useEffect(() => {
    let active = true;
    fetch("/api/fleet")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: FleetResponse | null) => {
        if (active && data) setFleet(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Read URL query params on mount for Shareable Mission URL
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "hangar" || tabParam === "cores" || tabParam === "designer") {
      setActiveTab(tabParam);
    }
    const p = Number(searchParams.get("payload"));
    if (Number.isFinite(p) && p >= 500 && p <= 150000) {
      setPayloadKg(p);
    }
    const o = searchParams.get("orbit");
    if (o === "LEO" || o === "GTO" || o === "Mars") {
      setOrbit(o);
    }
    const pad = searchParams.get("pad");
    if (pad === "lc-39a" || pad === "starbase" || pad === "slc-4e") {
      setPadId(pad);
    }
    const lm = searchParams.get("landing");
    if (lm === "RTLS" || lm === "ASDS" || lm === "MECHAZILLA") {
      setLandingMode(lm);
    }
  }, [searchParams]);

  const missionProfile = useMemo(
    () =>
      calculateMissionProfile(
        { payloadKg, orbit, padId, landingMode },
        fleet.rockets
      ),
    [payloadKg, orbit, padId, landingMode, fleet.rockets]
  );

  const filteredCores = useMemo(() => {
    const q = coreQuery.trim().toLowerCase();
    return fleet.cores.filter((core) => {
      const matchesStatus = coreStatus === "all" || core.status === coreStatus;
      const matchesQuery =
        !q ||
        core.serial.toLowerCase().includes(q) ||
        core.lastLandingZone.toLowerCase().includes(q) ||
        core.vehicle.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [fleet.cores, coreQuery, coreStatus]);

  const handleShareMissionUrl = async () => {
    const params = new URLSearchParams({
      tab: "designer",
      payload: String(payloadKg),
      orbit,
      pad: padId,
      landing: landingMode,
    });
    const urlPath = `/fleet?${params.toString()}`;
    router.replace(urlPath, { scroll: false });
    try {
      const fullUrl = `${window.location.origin}${urlPath}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-sky-700 dark:text-sky-300">
            <Rocket className="h-3.5 w-3.5" />
            <span>{t.fleet.eyebrow}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {t.fleet.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {t.fleet.subtitle}
          </p>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-white/10 dark:bg-[#0B1019]">
          {(
            [
              { id: "hangar", label: t.fleet.rocketsTab, icon: Rocket },
              { id: "cores", label: t.fleet.coresTab, icon: Layers },
              { id: "designer", label: t.fleet.designerTab, icon: Sliders },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-xs font-semibold transition",
                  active
                    ? "bg-sky-600 text-white shadow"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: ROCKETS & DRAGONS HANGAR */}
      {activeTab === "hangar" && (
        <div className="space-y-8">
          <div className="grid gap-5 md:grid-cols-2">
            {fleet.rockets.map((rocket) => {
              const reserved = reservedRocketIds.includes(rocket.id);
              return (
                <article
                  key={rocket.id}
                  className="hud-panel flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="relative h-48 w-full overflow-hidden bg-slate-900">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={rocket.image}
                        alt={rocket.name}
                        className="h-full w-full object-cover opacity-85 transition duration-500 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                        <div>
                          <div className="font-mono text-[10px] uppercase tracking-widest text-sky-400">
                            {rocket.type}
                          </div>
                          <h2 className="text-xl font-bold text-white">
                            {rocket.name}
                          </h2>
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                            rocket.active
                              ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                              : "bg-slate-500/30 text-slate-200"
                          )}
                        >
                          {rocket.active ? "Active" : "Heritage"}
                        </span>
                      </div>
                    </div>

                    <div className="p-5">
                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {rocket.description}
                      </p>

                      <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-xs">
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-white/5">
                          <div className="text-[9px] uppercase text-slate-500">
                            LEO PAYLOAD
                          </div>
                          <div className="mt-0.5 font-bold tabular-nums">
                            {(rocket.payloadLeoKg / 1000).toFixed(1)} t
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-white/5">
                          <div className="text-[9px] uppercase text-slate-500">
                            COST / FLIGHT
                          </div>
                          <div className="mt-0.5 font-bold tabular-nums">
                            ${(rocket.costPerLaunchUsd / 1_000_000).toFixed(0)}M
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-white/5">
                          <div className="text-[9px] uppercase text-slate-500">
                            SUCCESS RATE
                          </div>
                          <div className="mt-0.5 font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                            {rocket.successRatePct}%
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-5 py-3.5 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => toggleRocketReservation(rocket.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-mono text-xs font-semibold transition",
                        reserved
                          ? "border border-rose-500/40 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                          : "bg-sky-600 text-white hover:bg-sky-500"
                      )}
                    >
                      {reserved && <CheckCircle2 className="h-3.5 w-3.5" />}
                      <span>
                        {reserved
                          ? t.actions.cancelReservation
                          : t.actions.reserve}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openAiDirectorWithContext({
                          vehicleName: rocket.name,
                          missionName: `${rocket.name} Readiness Assessment`,
                          targetOrbit: "LEO",
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 font-mono text-[11px] text-slate-600 transition hover:border-sky-500/40 hover:text-sky-600 dark:border-white/10 dark:text-slate-300 dark:hover:text-sky-300"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      <span>Brief</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Dragon Capsules Section */}
          <div>
            <h2 className="mb-4 font-mono text-sm font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
              Dragon Spacecraft Fleet
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              {fleet.dragons.map((dragon) => {
                const reserved = reservedDragonIds.includes(dragon.id);
                return (
                  <article key={dragon.id} className="hud-panel p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-sky-600 dark:text-sky-400">
                          {dragon.type}
                        </div>
                        <h3 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                          {dragon.name}
                        </h3>
                      </div>
                      {reserved && (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          {t.actions.reserved}
                        </span>
                      )}
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {dragon.description}
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-xs">
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-white/10 dark:bg-white/5">
                        <div className="text-[9px] uppercase text-slate-500">CREW</div>
                        <div className="font-bold">{dragon.crewCapacity} seats</div>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-white/10 dark:bg-white/5">
                        <div className="text-[9px] uppercase text-slate-500">
                          UPMASS
                        </div>
                        <div className="font-bold">
                          {dragon.launchPayloadKg.toLocaleString()} kg
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 dark:border-white/10 dark:bg-white/5">
                        <div className="text-[9px] uppercase text-slate-500">
                          RETURN
                        </div>
                        <div className="font-bold">
                          {dragon.returnPayloadKg.toLocaleString()} kg
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => toggleDragonReservation(dragon.id)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-mono text-xs font-semibold transition",
                          reserved
                            ? "border border-rose-500/40 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                            : "bg-sky-600 text-white hover:bg-sky-500"
                        )}
                      >
                        {reserved
                          ? t.actions.cancelReservation
                          : t.actions.reserve}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Payload Comparison Chart */}
          <div className="hud-panel p-5">
            <div className="mb-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">
                VEHICLE PERFORMANCE
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.fleet.payloadChart}
              </h2>
            </div>
            <PayloadComparisonChart rockets={fleet.rockets} />
          </div>
        </div>
      )}

      {/* TAB 2: BOOSTER CORE REGISTRY */}
      {activeTab === "cores" && (
        <div className="space-y-5">
          {/* Reusability Leaderboard Banner */}
          <div className="grid gap-3 md:grid-cols-3">
            {fleet.cores.slice(0, 3).map((leader, index) => (
              <div key={leader.id} className="hud-panel p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-amber-500">
                    <Award className="h-4 w-4" />#{index + 1} REUSE LEADER
                  </span>
                  <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-600 dark:text-sky-300">
                    {leader.lastLandingZone}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white">
                    {leader.serial}
                  </div>
                  <div className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {leader.flightCount} flights
                  </div>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                  {leader.lastUpdate}
                </p>
              </div>
            ))}
          </div>

          {/* Search & Status Filter */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={coreQuery}
                onChange={(e) => setCoreQuery(e.target.value)}
                placeholder={t.fleet.searchCores}
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-4 text-sm text-slate-900 focus:border-sky-500 focus:outline-none dark:border-white/10 dark:bg-[#0B1019] dark:text-white"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {["all", "active", "retired", "expended"].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setCoreStatus(status)}
                  className={cn(
                    "rounded-lg border px-3 py-2 font-mono text-xs font-semibold capitalize transition",
                    coreStatus === status
                      ? "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300"
                      : "border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-[#0B1019] dark:text-slate-300"
                  )}
                >
                  {status === "all" ? t.fleet.allStatuses : status}
                </button>
              ))}
            </div>
          </div>

          {/* Booster Cores Table */}
          <div className="hud-panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/5">
                  <tr>
                    <th className="px-4 py-3">Serial</th>
                    <th className="px-4 py-3">Vehicle</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Flights</th>
                    <th className="px-4 py-3">RTLS / ASDS</th>
                    <th className="px-4 py-3">Last Zone</th>
                    <th className="px-4 py-3">Flight Log</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-white/10">
                  {filteredCores.map((core) => (
                    <tr
                      key={core.id}
                      className="transition hover:bg-sky-500/5"
                    >
                      <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                        {core.serial}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        {core.vehicle}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase",
                            core.status === "active"
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                              : core.status === "retired"
                                ? "bg-sky-500/15 text-sky-600 dark:text-sky-300"
                                : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          )}
                        >
                          {core.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
                        {core.flightCount}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {core.rtlsLandings} / {core.asdsLandings}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {core.lastLandingZone}
                      </td>
                      <td className="max-w-xs truncate px-4 py-3 text-slate-500 dark:text-slate-400">
                        {core.lastUpdate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOM MISSION DESIGNER & PAYLOAD-TO-ORBIT CALCULATOR */}
      {activeTab === "designer" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="hud-panel space-y-5 p-5 lg:col-span-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">
                  MISSION ARCHITECT
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t.fleet.payloadCalc}
                </h2>
              </div>
              <Compass className="h-5 w-5 text-sky-500" />
            </div>

            {/* Payload Slider */}
            <div>
              <div className="mb-1.5 flex items-center justify-between font-mono text-xs">
                <span className="text-slate-500">{t.fleet.payloadMass}</span>
                <span className="font-bold tabular-nums text-sky-600 dark:text-sky-400">
                  {payloadKg.toLocaleString()} kg ({(payloadKg / 1000).toFixed(1)} t)
                </span>
              </div>
              <input
                type="range"
                min={500}
                max={150000}
                step={500}
                value={payloadKg}
                onChange={(e) => setPayloadKg(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                <span>500 kg</span>
                <span>22.8 t (F9)</span>
                <span>63.8 t (FH)</span>
                <span>150 t (Starship)</span>
              </div>
            </div>

            {/* Target Orbit */}
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Target Orbit
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["LEO", "GTO", "Mars"] as const).map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOrbit(o)}
                    className={cn(
                      "rounded-lg border py-2 font-mono text-xs font-semibold transition",
                      orbit === o
                        ? "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300"
                        : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300"
                    )}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>

            {/* Launchpad */}
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Launch Complex
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "lc-39a", label: "LC-39A" },
                    { id: "starbase", label: "Starbase" },
                    { id: "slc-4e", label: "SLC-4E" },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPadId(p.id)}
                    className={cn(
                      "rounded-lg border py-2 font-mono text-xs font-semibold transition",
                      padId === p.id
                        ? "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300"
                        : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300"
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Landing Mode */}
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Recovery Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["RTLS", "ASDS", "MECHAZILLA"] as const).map((lm) => (
                  <button
                    key={lm}
                    type="button"
                    onClick={() => setLandingMode(lm)}
                    className={cn(
                      "rounded-lg border py-2 font-mono text-xs font-semibold transition",
                      landingMode === lm
                        ? "border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300"
                        : "border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300"
                    )}
                  >
                    {lm}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleShareMissionUrl}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 font-mono text-xs font-semibold text-white transition hover:bg-sky-500"
            >
              {copiedUrl ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{t.actions.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>{t.actions.shareUrl}</span>
                </>
              )}
            </button>
          </div>

          {/* Computed Results */}
          <div className="space-y-5 lg:col-span-7">
            <div className="grid grid-cols-3 gap-3">
              <div className="hud-panel p-4">
                <div className="font-mono text-[10px] uppercase text-slate-500">
                  {t.fleet.deltaV}
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-sky-600 dark:text-sky-400">
                  {missionProfile.deltaVMps.toLocaleString()} m/s
                </div>
              </div>
              <div className="hud-panel p-4">
                <div className="font-mono text-[10px] uppercase text-slate-500">
                  {t.fleet.estimatedCost}
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {missionProfile.recommendedVehicle
                    ? `$${(missionProfile.recommendedVehicle.estimatedCostUsd / 1_000_000).toFixed(1)}M`
                    : "N/A"}
                </div>
              </div>
              <div className="hud-panel p-4">
                <div className="font-mono text-[10px] uppercase text-slate-500">
                  {t.fleet.costPerKg}
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {missionProfile.recommendedVehicle
                    ? `$${missionProfile.recommendedVehicle.costPerKgUsd.toLocaleString()}`
                    : "N/A"}
                </div>
              </div>
            </div>

            <div className="hud-panel space-y-3 p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Vehicle Compatibility Matrix
                </h3>
                {missionProfile.recommendedVehicle && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    <Sparkles className="h-3 w-3" />
                    Optimal: {missionProfile.recommendedVehicle.rocketName}
                  </span>
                )}
              </div>

              {missionProfile.vehicles.map((v) => (
                <div
                  key={v.rocketId}
                  className={cn(
                    "rounded-lg border p-3.5",
                    v.compatible
                      ? "border-emerald-500/35 bg-emerald-500/5"
                      : "border-slate-200 bg-slate-50/70 opacity-70 dark:border-white/10 dark:bg-white/5"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {v.rocketName}
                    </div>
                    <span
                      className={cn(
                        "rounded px-2 py-0.5 font-mono text-[10px] font-bold",
                        v.compatible
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                          : "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                      )}
                    >
                      {v.compatible ? "COMPATIBLE" : "INCOMPATIBLE"}
                    </span>
                  </div>

                  {v.compatible ? (
                    <div className="mt-2 space-y-2">
                      <div className="flex flex-wrap gap-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                        <span>Max Cap: {v.maxCapacityKg.toLocaleString()} kg</span>
                        <span>Utilization: {v.utilizationPct}%</span>
                        <span>${v.costPerKgUsd.toLocaleString()}/kg</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-sky-500"
                          style={{ width: `${v.utilizationPct}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {v.reason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
