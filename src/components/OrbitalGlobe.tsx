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
        dark: isDark ? 1 : 0.15,
        diffuse: isDark ? 1.25 : 1.8,
        mapSamples: 14000,
        mapBrightness: isDark ? 6.5 : 4.2,
        baseColor: isDark ? [0.08, 0.14, 0.24] : [0.84, 0.9, 0.96],
        markerColor: [0.22, 0.74, 0.97],
        glowColor: isDark ? [0.09, 0.32, 0.56] : [0.65, 0.85, 0.98],
        markers: [],
        onRender: (state) => {
          const [targetPhi, targetTheta] = focusRef.current;
          // Smooth angular interpolation toward focused launchpad + gentle drift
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
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
          <Radio className="h-3.5 w-3.5 animate-pulse" />
          <span>ORBITAL SPHERE // LIVE TRACK</span>
        </div>
        {iss && (
          <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-300">
            <Satellite className="h-3 w-3" />
            <span>
              ISS {iss.latitude.toFixed(1)}°, {iss.longitude.toFixed(1)}°
            </span>
          </div>
        )}
      </div>

      <div className="relative mx-auto my-3 flex aspect-square w-full max-w-[360px] items-center justify-center">
        <canvas
          ref={canvasRef}
          className="h-full w-full cursor-grab active:cursor-grabbing"
          style={{ contain: "layout paint size" }}
          aria-label="3D Interactive Orbital Telemetry Globe"
        />
      </div>

      {/* Live ISS Telemetry Strip */}
      {iss && (
        <div className="mb-3 grid grid-cols-4 gap-2 rounded-lg border border-slate-200/80 bg-slate-50/90 p-2.5 font-mono text-[11px] dark:border-white/10 dark:bg-white/5">
          <div>
            <div className="text-[9px] uppercase text-slate-500">ISS ALT</div>
            <div className="font-bold tabular-nums text-slate-900 dark:text-white">
              {iss.altitudeKm.toFixed(0)} km
            </div>
          </div>
          <div>
            <div className="text-[9px] uppercase text-slate-500">VEL</div>
            <div className="font-bold tabular-nums text-slate-900 dark:text-white">
              {Math.round(iss.velocityKmh).toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-[9px] uppercase text-slate-500">VIS</div>
            <div className="font-bold uppercase text-sky-600 dark:text-sky-300">
              {iss.visibility === "daylight" ? "DAY" : "ECL"}
            </div>
          </div>
          <div>
            <div className="text-[9px] uppercase text-slate-500">LINK</div>
            <div className="font-bold uppercase text-emerald-600 dark:text-emerald-400">
              {iss.source === "live" ? "LIVE" : "KEP"}
            </div>
          </div>
        </div>
      )}

      {/* Launchpad Focus Selectors */}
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
                "flex items-center justify-between rounded-lg border px-3 py-2 text-left transition",
                active
                  ? "border-sky-500/60 bg-sky-500/15 ring-1 ring-sky-500/30"
                  : "border-slate-200 bg-slate-50/70 hover:border-sky-400/40 dark:border-white/10 dark:bg-white/5"
              )}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1 font-mono text-[11px] font-semibold text-slate-900 dark:text-white">
                  <MapPin className="h-3 w-3 shrink-0 text-sky-500" />
                  <span className="truncate">{pad.shortName.split(" ")[0]}</span>
                </div>
                <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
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
