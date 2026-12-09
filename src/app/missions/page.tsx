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
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-sky-700 dark:text-sky-300">
            <Compass className="h-3.5 w-3.5" />
            <span>{t.missions.eyebrow}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {t.missions.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {t.missions.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-sky-700 dark:text-sky-300">
            FEED: {source.toUpperCase()}
          </span>
          <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-700 dark:text-emerald-300">
            JOINED: {joinedMissionIds.length}
          </span>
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
                  ? "border-sky-500 bg-sky-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-sky-400/50 dark:border-white/10 dark:bg-[#0B1019] dark:text-slate-300"
              )}
            >
              {cat === "ALL" ? t.missions.allCategories : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.missions.searchPlaceholder}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-sky-500 focus:outline-none dark:border-white/10 dark:bg-[#0B1019] dark:text-white"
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
              className="hud-panel flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                      <span className="rounded bg-sky-500/15 px-2 py-0.5 font-bold text-sky-700 dark:text-sky-300">
                        {mission.category}
                      </span>
                      <span className="text-slate-500">{mission.launchWindow}</span>
                    </div>
                    <h2 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                      {mission.name}
                    </h2>
                  </div>

                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase",
                      joined
                        ? "bg-emerald-500/20 text-emerald-700 ring-1 ring-emerald-500/40 dark:text-emerald-300"
                        : "bg-slate-200/80 text-slate-600 dark:bg-white/10 dark:text-slate-400"
                    )}
                  >
                    {joined ? t.actions.activeMember : t.actions.notMember}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {mission.description}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Rocket className="h-3.5 w-3.5 text-sky-500" />
                    <span className="truncate">{mission.vehicle}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-sky-500" />
                    <span className="truncate">{mission.launchSite}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Compass className="h-3.5 w-3.5 text-sky-500" />
                    <span className="truncate">{mission.targetOrbit}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-sky-500" />
                    <span>
                      {mission.crewSlots > 0
                        ? `${mission.crewSlots} Crew`
                        : `${(mission.payloadMassKg / 1000).toFixed(1)}t Payload`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-200 pt-3.5 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => toggleMissionJoin(mission.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 font-mono text-xs font-semibold transition",
                    joined
                      ? "border border-rose-500/40 bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 dark:text-rose-300"
                      : "bg-sky-600 text-white hover:bg-sky-500"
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 font-mono text-[11px] text-slate-600 transition hover:border-sky-500/40 hover:text-sky-600 dark:border-white/10 dark:text-slate-300 dark:hover:text-sky-300"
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
