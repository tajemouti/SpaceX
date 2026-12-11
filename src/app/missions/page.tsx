"use client";

import {
  Bot,
  CheckCircle2,
  Compass,
  MapPin,
  Rocket,
  Search,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useOrbital } from "@/context/OrbitalContext";
import { FALLBACK_MISSIONS } from "@/data/fallback-spacex";
import { cn } from "@/lib/cn";
import { getDictionary } from "@/lib/i18n";
import type {
  MissionOrbitCategory,
  MissionsResponse,
  OrbitalMission,
} from "@/types/spacex";

const CATEGORIES: Array<"ALL" | MissionOrbitCategory> = [
  "ALL",
  "LEO",
  "GTO",
  "Starlink",
  "ISS Crew",
  "Lunar",
  "Mars",
];

export default function MissionsPage() {
  const {
    locale,
    joinedMissionIds,
    toggleMissionJoin,
    openAiDirectorWithContext,
  } = useOrbital();
  const t = getDictionary(locale);

  const [missions, setMissions] = useState<OrbitalMission[]>(FALLBACK_MISSIONS);
  const [source, setSource] = useState<"live" | "fallback">("fallback");
  const [category, setCategory] = useState<"ALL" | MissionOrbitCategory>("ALL");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/missions")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: MissionsResponse | null) => {
        if (active && data) {
          setMissions(data.missions);
          setSource(data.source);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return missions.filter((m) => {
      const catMatch = category === "ALL" || m.category === category;
      const queryMatch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.vehicle.toLowerCase().includes(q) ||
        m.targetOrbit.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [missions, category, query]);

  return (
    <div className="space-y-6">
      {/* Cinematic Orbital Horizon Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-black/12 bg-[#070A10] p-6 shadow-xl sm:p-7 dark:border-white/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/space/orbit-satellite.jpg"
          alt="Earth orbital horizon and spacecraft"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#030508]/95 via-[#030508]/80 to-[#030508]/55" />

        <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/45 bg-orange-500/15 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-orange-300">
              <Compass className="h-3.5 w-3.5" />
              <span>{t.missions.eyebrow}</span>
            </div>
            <h1 className="font-display mt-3 text-2xl font-bold uppercase tracking-wider text-white sm:text-4xl">
              {t.missions.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              {t.missions.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="rounded-lg border border-orange-500/40 bg-orange-500/15 px-3 py-1.5 text-orange-300">
              FEED: {source.toUpperCase()}
            </span>
            <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-emerald-300">
              JOINED: {joinedMissionIds.length}
            </span>
          </div>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition",
                category === cat
                  ? "border-orange-500 bg-orange-600 text-white"
                  : "border-black/12 bg-white text-neutral-600 hover:border-orange-400/50 dark:border-white/10 dark:bg-[#0B0F15] dark:text-slate-300"
              )}
            >
              {cat === "ALL" ? t.missions.allCategories : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.missions.searchPlaceholder}
            className="w-full rounded-lg border border-black/12 bg-white py-2 pl-9 pr-3 text-xs text-[#111318] focus:border-orange-500 focus:outline-none dark:border-white/10 dark:bg-[#0B0F15] dark:text-white"
          />
        </div>
      </section>

      {/* Missions Grid */}
      <section className="grid gap-4 md:grid-cols-2">
        {filtered.map((mission) => {
          const joined = joinedMissionIds.includes(mission.id);
          return (
            <article
              key={mission.id}
              className="hud-panel flex min-w-0 flex-col justify-between p-5"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                      <span className="rounded bg-orange-500/15 px-2 py-0.5 font-bold text-orange-700 dark:text-orange-300">
                        {mission.category}
                      </span>
                      <span className="text-neutral-500 dark:text-slate-400">
                        {mission.launchWindow}
                      </span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-[#111318] dark:text-slate-100">
                      {mission.name}
                    </h2>
                  </div>

                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                      joined
                        ? "bg-emerald-500/20 text-emerald-700 ring-1 ring-emerald-500/40 dark:text-emerald-300"
                        : "bg-black/5 text-neutral-600 dark:bg-white/10 dark:text-slate-400"
                    )}
                  >
                    {joined ? t.actions.activeMember : t.actions.notMember}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-neutral-600 dark:text-slate-300">
                  {mission.description}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-[11px] text-neutral-600 dark:text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Rocket className="h-3.5 w-3.5 text-orange-500" />
                    <span className="truncate">{mission.vehicle}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-orange-500" />
                    <span className="truncate">{mission.launchSite}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Compass className="h-3.5 w-3.5 text-sky-500" />
                    <span className="truncate">{mission.targetOrbit}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-orange-500" />
                    <span>
                      {mission.crewSlots > 0
                        ? `${mission.crewSlots} Crew`
                        : `${(mission.payloadMassKg / 1000).toFixed(1)}t Payload`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-black/10 pt-3.5 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => toggleMissionJoin(mission.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-mono text-xs font-semibold transition",
                    joined
                      ? "border border-rose-500/40 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                      : "bg-orange-600 text-white hover:bg-orange-500"
                  )}
                >
                  {joined && <CheckCircle2 className="h-3.5 w-3.5" />}
                  <span>
                    {joined ? t.actions.leaveMission : t.actions.joinMission}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openAiDirectorWithContext({
                      vehicleName: mission.vehicle,
                      missionName: mission.name,
                      targetOrbit: mission.category,
                      padName: mission.launchSite,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-black/12 px-3 py-2 font-mono text-[11px] text-neutral-600 transition hover:border-orange-500/45 hover:text-orange-600 dark:border-white/10 dark:text-slate-300 dark:hover:text-orange-300"
                >
                  <Bot className="h-3.5 w-3.5" />
                  <span>AI Brief</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
