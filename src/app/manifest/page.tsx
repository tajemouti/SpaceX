"use client";

import Link from "next/link";
import {
  Compass,
  Download,
  Printer,
  Rocket,
  Ticket,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useMemo } from "react";
import { useOrbital } from "@/context/OrbitalContext";
import {
  FALLBACK_DRAGONS,
  FALLBACK_MISSIONS,
  FALLBACK_ROCKETS,
} from "@/data/fallback-spacex";
import { getDictionary } from "@/lib/i18n";

function generateMissionCode(callsign: string, seedCount: number): string {
  const clean = callsign.replace(/[^A-Z0-9]/gi, "").toUpperCase() || "ORBITAL";
  let hash = seedCount * 37 + 149;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) % 900;
  }
  const num = String(100 + hash).slice(0, 3);
  return `SPX-2026-${num}`;
}

function buildBoardingPassSvg(params: {
  callsign: string;
  missionId: string;
  vehicle: string;
  mission: string;
  launchSite: string;
  orbit: string;
}): string {
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const bars = Array.from({ length: 28 }, (_, i) => {
    const w = ((i * 7 + params.missionId.charCodeAt(i % params.missionId.length)) % 3) + 1.5;
    const x = 44 + i * 11;
    return `<rect x="${x}" y="278" width="${w}" height="34" fill="#38bdf8" opacity="${i % 2 === 0 ? "0.9" : "0.5"}" />`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 350" width="760" height="350">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#05070B"/>
      <stop offset="55%" stop-color="#0B1324"/>
      <stop offset="100%" stop-color="#07182B"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#34d399"/>
    </linearGradient>
  </defs>
  <rect width="760" height="350" rx="20" fill="url(#bg)" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="2"/>
  <rect x="24" y="24" width="712" height="4" rx="2" fill="url(#accent)"/>
  <text x="44" y="64" fill="#38bdf8" font-family="monospace" font-size="13" letter-spacing="4" font-weight="bold">SPACEX ORBITAL OS // BOARDING PASS</text>
  <text x="580" y="64" fill="#34d399" font-family="monospace" font-size="13" font-weight="bold">${esc(params.missionId)}</text>
  <text x="44" y="114" fill="#94a3b8" font-family="monospace" font-size="11">COMMANDER CALLSIGN</text>
  <text x="44" y="142" fill="#f8fafc" font-family="sans-serif" font-size="28" font-weight="bold">${esc(params.callsign)}</text>
  <text x="44" y="188" fill="#94a3b8" font-family="monospace" font-size="11">ASSIGNED VEHICLE</text>
  <text x="44" y="210" fill="#e0f2fe" font-family="monospace" font-size="16" font-weight="bold">${esc(params.vehicle)}</text>
  <text x="340" y="188" fill="#94a3b8" font-family="monospace" font-size="11">PRIMARY MISSION</text>
  <text x="340" y="210" fill="#e0f2fe" font-family="monospace" font-size="16" font-weight="bold">${esc(params.mission)}</text>
  <text x="44" y="248" fill="#94a3b8" font-family="monospace" font-size="11">LAUNCH COMPLEX: ${esc(params.launchSite)}</text>
  <text x="420" y="248" fill="#38bdf8" font-family="monospace" font-size="11">TARGET ORBIT: ${esc(params.orbit)}</text>
  ${bars}
  <text x="390" y="302" fill="#94a3b8" font-family="monospace" font-size="11">FLIGHT CLEARANCE: VERIFIED // GO FOR ORBIT</text>
</svg>`;
}

export default function ManifestPage() {
  const {
    locale,
    reservedRocketIds,
    toggleRocketReservation,
    reservedDragonIds,
    toggleDragonReservation,
    joinedMissionIds,
    toggleMissionJoin,
    commanderCallsign,
    setCommanderCallsign,
  } = useOrbital();
  const t = getDictionary(locale);

  const reservedRockets = useMemo(
    () => FALLBACK_ROCKETS.filter((r) => reservedRocketIds.includes(r.id)),
    [reservedRocketIds]
  );

  const reservedDragons = useMemo(
    () => FALLBACK_DRAGONS.filter((d) => reservedDragonIds.includes(d.id)),
    [reservedDragonIds]
  );

  const joinedMissions = useMemo(
    () => FALLBACK_MISSIONS.filter((m) => joinedMissionIds.includes(m.id)),
    [joinedMissionIds]
  );

  const primaryVehicle =
    reservedRockets[0]?.name || reservedDragons[0]?.name || "Falcon 9 Block 5";
  const primaryMission = joinedMissions[0]?.name || "Orbital Qualification Flight";
  const primarySite = joinedMissions[0]?.launchSite || "LC-39A Cape Canaveral";
  const primaryOrbit = joinedMissions[0]?.targetOrbit || "420 km LEO";

  const missionId = useMemo(
    () =>
      generateMissionCode(
        commanderCallsign,
        reservedRockets.length + reservedDragons.length + joinedMissions.length
      ),
    [
      commanderCallsign,
      reservedRockets.length,
      reservedDragons.length,
      joinedMissions.length,
    ]
  );

  const handleDownloadSvg = () => {
    const svg = buildBoardingPassSvg({
      callsign: commanderCallsign || "CDR. ORBITAL",
      missionId,
      vehicle: primaryVehicle,
      mission: primaryMission,
      launchSite: primarySite,
      orbit: primaryOrbit,
    });
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${missionId.toLowerCase()}-boarding-pass.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="no-print flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-sky-700 dark:text-sky-300">
            <Ticket className="h-3.5 w-3.5" />
            <span>{t.manifest.eyebrow}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {t.manifest.title}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {t.manifest.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadSvg}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2.5 font-mono text-xs font-semibold text-white transition hover:bg-sky-500"
          >
            <Download className="h-4 w-4" />
            <span>{t.actions.downloadSvg}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-mono text-xs font-semibold text-slate-700 transition hover:border-sky-500/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
          >
            <Printer className="h-4 w-4" />
            <span>{t.actions.printPass}</span>
          </button>
        </div>
      </section>

      {/* Futuristic SpaceX Orbital Boarding Pass */}
      <section className="hud-panel overflow-hidden border-sky-500/40 bg-gradient-to-br from-[#070B14] via-[#0B1528] to-[#081C33] p-6 text-white">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/20 pb-4">
          <div>
            <div className="font-mono text-[10px] tracking-[0.25em] text-sky-400">
              {t.manifest.boardingPass}
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-emerald-400">
              {missionId}
            </div>
          </div>

          <div className="no-print flex items-center gap-2">
            <label
              htmlFor="callsign-input"
              className="font-mono text-[10px] uppercase tracking-wider text-slate-400"
            >
              {t.manifest.callsignLabel}
            </label>
            <input
              id="callsign-input"
              type="text"
              value={commanderCallsign}
              onChange={(e) => setCommanderCallsign(e.target.value)}
              className="rounded-lg border border-sky-400/30 bg-white/10 px-3 py-1.5 font-mono text-xs font-bold uppercase text-white focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-12">
          <div className="space-y-4 md:col-span-8">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                COMMANDER / PASSENGER
              </div>
              <div className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-wide text-white sm:text-3xl">
                <UserCheck className="h-6 w-6 text-sky-400" />
                <span>{commanderCallsign || "CDR. ORBITAL"}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-400">
                  VEHICLE
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-sky-300">
                  {primaryVehicle}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-400">
                  MISSION
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-white">
                  {primaryMission}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-400">
                  LAUNCH SITE
                </div>
                <div className="mt-0.5 font-mono text-xs font-semibold text-slate-200">
                  {primarySite}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase text-slate-400">
                  ORBIT
                </div>
                <div className="mt-0.5 font-mono text-xs font-semibold text-emerald-300">
                  {primaryOrbit}
                </div>
              </div>
            </div>
          </div>

          {/* Decorative SVG Telemetry Barcode */}
          <div className="flex flex-col justify-between rounded-xl border border-sky-400/20 bg-slate-950/60 p-4 md:col-span-4">
            <div className="flex items-center justify-between font-mono text-[10px] text-sky-300">
              <span>FLIGHT CLEARANCE</span>
              <span className="text-emerald-400">GO FOR ORBIT</span>
            </div>
            <svg
              viewBox="0 0 220 52"
              className="my-3 h-12 w-full"
              aria-hidden="true"
            >
              {Array.from({ length: 30 }, (_, i) => {
                const w = ((i * 5 + missionId.charCodeAt(i % missionId.length)) % 3) + 1.4;
                return (
                  <rect
                    key={i}
                    x={4 + i * 7}
                    y="4"
                    width={w}
                    height="44"
                    fill="#38bdf8"
                    opacity={i % 2 === 0 ? 0.92 : 0.45}
                  />
                );
              })}
            </svg>
            <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
              <span>{missionId}</span>
              <span>
                {reservedRockets.length + reservedDragons.length} VEH /{" "}
                {joinedMissions.length} MSN
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Reserved Vehicles + Joined Missions Lists */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="hud-panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              <Rocket className="h-4 w-4 text-sky-500" />
              <span>{t.manifest.reservedVehicles}</span>
            </h2>
            <Link
              href="/fleet"
              className="no-print font-mono text-xs text-sky-600 hover:underline dark:text-sky-400"
            >
              + Add Fleet
            </Link>
          </div>

          {reservedRockets.length === 0 && reservedDragons.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-white/15">
              {t.manifest.emptyVehicles}
            </p>
          ) : (
            <ul className="space-y-2.5">
              {reservedRockets.map((rocket) => (
                <li
                  key={rocket.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/5"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {rocket.name}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500">
                      {rocket.type} · {(rocket.payloadLeoKg / 1000).toFixed(1)}t LEO
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleRocketReservation(rocket.id)}
                    className="no-print rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                    aria-label={`Cancel ${rocket.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
              {reservedDragons.map((dragon) => (
                <li
                  key={dragon.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/5"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {dragon.name}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500">
                      {dragon.type} · {dragon.crewCapacity} crew
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleDragonReservation(dragon.id)}
                    className="no-print rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                    aria-label={`Cancel ${dragon.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="hud-panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-mono text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              <Compass className="h-4 w-4 text-sky-500" />
              <span>{t.manifest.joinedMissions}</span>
            </h2>
            <Link
              href="/missions"
              className="no-print font-mono text-xs text-sky-600 hover:underline dark:text-sky-400"
            >
              + Join Missions
            </Link>
          </div>

          {joinedMissions.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-xs text-slate-500 dark:border-white/15">
              {t.manifest.emptyMissions}
            </p>
          ) : (
            <ul className="space-y-2.5">
              {joinedMissions.map((mission) => (
                <li
                  key={mission.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/5"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {mission.name}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500">
                      {mission.vehicle} · {mission.targetOrbit}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleMissionJoin(mission.id)}
                    className="no-print rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500"
                    aria-label={`Leave ${mission.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
