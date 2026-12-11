"use client";

import createGlobe from "cobe";
import { MapPin, Radio, Satellite } from "lucide-react";
import { useEffect, useRef } from "react";
import { useOrbital } from "@/context/OrbitalContext";
import { cn } from "@/lib/cn";
import type { IssTelemetry, LaunchpadWeather } from "@/types/spacex";

interface OrbitalGlobeProps {
  launchpads: LaunchpadWeather[];
  selectedPadId: LaunchpadWeather["padId"];
  onSelectPad: (padId: LaunchpadWeather["padId"]) => void;
  iss: IssTelemetry | null;
}

function latLonToAngles(lat: number, lon: number): [number, number] {
  return [
    Math.PI - ((lon * Math.PI) / 180 - Math.PI / 2),
    (lat * Math.PI) / 180,
  ];
}

export function OrbitalGlobe({
  launchpads,
  selectedPadId,
  onSelectPad,
  iss,
}: OrbitalGlobeProps) {
  const { theme } = useOrbital();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const focusRef = useRef<[number, number]>(latLonToAngles(28.6083, -80.6041));
  const currentPhiRef = useRef<number>(focusRef.current[0]);
  const currentThetaRef = useRef<number>(focusRef.current[1]);
  const issRef = useRef<IssTelemetry | null>(iss);

  issRef.current = iss;

  useEffect(() => {
    const pad = launchpads.find((p) => p.padId === selectedPadId);
    if (pad) {
      focusRef.current = latLonToAngles(pad.lat, pad.lon);
    }
  }, [launchpads, selectedPadId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let width = canvas.offsetWidth || 420;
    const onResize = () => {
      if (canvasRef.current) {
        width = canvasRef.current.offsetWidth || 420;
      }
    };
    window.addEventListener("resize", onResize);

    const isDark = theme === "dark";
    let globe: ReturnType<typeof createGlobe> | null = null;

    try {
      globe = createGlobe(canvas, {
        devicePixelRatio: 2,
        width: width * 2,
        height: width * 2,
        phi: currentPhiRef.current,
        theta: currentThetaRef.current,
        dark: isDark ? 1 : 0.12,
        diffuse: isDark ? 1.2 : 1.75,
        mapSamples: 14000,
        mapBrightness: isDark ? 6.0 : 4.0,
        baseColor: isDark ? [0.09, 0.11, 0.15] : [0.88, 0.89, 0.87],
        markerColor: [0.98, 0.45, 0.09],
        glowColor: isDark ? [0.24, 0.14, 0.08] : [0.92, 0.85, 0.78],
        markers: [],
        onRender: (state) => {
          const [targetPhi, targetTheta] = focusRef.current;
          currentPhiRef.current += (targetPhi - currentPhiRef.current) * 0.08;
          currentThetaRef.current += (targetTheta - currentThetaRef.current) * 0.08;

          state.phi = currentPhiRef.current;
          state.theta = currentThetaRef.current;
          state.width = width * 2;
          state.height = width * 2;

          const padMarkers = launchpads.map((pad) => ({
            location: [pad.lat, pad.lon] as [number, number],
            size: pad.padId === selectedPadId ? 0.1 : 0.065,
          }));

          if (issRef.current) {
            padMarkers.push({
              location: [issRef.current.latitude, issRef.current.longitude],
              size: 0.085,
            });
          }

          state.markers = padMarkers;
        },
      });
    } catch {
      // Fallback if WebGL is unavailable in headless environments
    }

    return () => {
      window.removeEventListener("resize", onResize);
      globe?.destroy();
    };
  }, [launchpads, selectedPadId, theme]);

  return (
    <div className="hud-panel flex flex-col justify-between overflow-hidden p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          <span>ORBITAL SPHERE // LIVE TRACK</span>
        </div>
        {iss && (
          <div className="flex items-center gap-1.5 rounded-full border border-sky-500/35 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] text-sky-700 dark:text-sky-300">
            <Satellite className="h-3 w-3" />
            <span>
              ISS {iss.latitude.toFixed(1)}°, {iss.longitude.toFixed(1)}°
            </span>
          </div>
        )}
      </div>

      <div className="relative mx-auto my-3 flex aspect-square w-full max-w-[min(360px,100%)] items-center justify-center overflow-hidden">
        <canvas
          ref={canvasRef}
          className="h-full w-full max-w-full cursor-grab active:cursor-grabbing"
          style={{ contain: "layout paint size" }}
          aria-label="3D Interactive Orbital Telemetry Globe"
        />
      </div>

      {/* Live ISS Telemetry Strip (Ion Blue strictly for ISS/orbital path indicators) */}
      {iss && (
        <div className="mb-3 grid grid-cols-2 gap-2 rounded-lg border border-black/10 bg-black/[0.02] p-2.5 font-mono text-[11px] sm:grid-cols-4 dark:border-white/10 dark:bg-white/[0.03]">
          <div className="min-w-0">
            <div className="text-[9px] uppercase text-neutral-500 dark:text-slate-400">
              ISS ALT
            </div>
            <div className="font-bold tabular-nums text-[#111318] dark:text-white">
              {iss.altitudeKm.toFixed(0)} km
            </div>
          </div>
          <div>
            <div className="text-[9px] uppercase text-neutral-500 dark:text-slate-400">
              VEL
            </div>
            <div className="font-bold tabular-nums text-[#111318] dark:text-white">
              {Math.round(iss.velocityKmh).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[9px] uppercase text-neutral-500 dark:text-slate-400">
              VIS
            </div>
            <div className="font-bold uppercase text-sky-600 dark:text-sky-400">
              {iss.visibility === "daylight" ? "DAY" : "ECL"}
            </div>
          </div>
          <div>
            <div className="text-[9px] uppercase text-neutral-500 dark:text-slate-400">
              LINK
            </div>
            <div className="font-bold uppercase text-emerald-600 dark:text-emerald-400">
              {iss.source === "live" ? "LIVE" : "KEP"}
            </div>
          </div>
        </div>
      )}

      {/* Launchpad Focus Selectors with HUD Radar Sweep Ring on Active Pad */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {launchpads.map((pad) => {
          const active = pad.padId === selectedPadId;
          const badgeColor =
            pad.verdict === "GO"
              ? "text-emerald-600 dark:text-emerald-400"
              : pad.verdict === "HOLD"
                ? "text-amber-600 dark:text-amber-400"
                : "text-rose-600 dark:text-rose-400";

          return (
            <button
              key={pad.padId}
              type="button"
              onClick={() => onSelectPad(pad.padId)}
              className={cn(
                "relative flex items-center justify-between rounded-lg border px-3 py-2 text-left transition",
                active
                  ? "border-orange-500/65 bg-orange-500/12 ring-1 ring-orange-500/35"
                  : "border-black/10 bg-black/[0.02] hover:border-orange-400/45 dark:border-white/10 dark:bg-white/[0.03]"
              )}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#111318] dark:text-white">
                  <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
                    {active && (
                      <span className="animate-radar-ring absolute inline-flex h-full w-full rounded-full border border-orange-500" />
                    )}
                    <MapPin className="h-3 w-3 text-orange-500" />
                  </span>
                  <span className="truncate">{pad.shortName.split(" ")[0]}</span>
                </div>
                <div className="truncate text-[10px] text-neutral-500 dark:text-slate-400">
                  {pad.location}
                </div>
              </div>
              <span className={cn("font-mono text-[10px] font-bold", badgeColor)}>
                {pad.verdict}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
