"use client";

import { useEffect, useState } from "react";
import { formatCountdown, type CountdownParts } from "@/lib/aerospace";

interface CountdownHudProps {
  targetIso: string;
  label?: string;
}

export function CountdownHud({ targetIso, label = "T-MINUS" }: CountdownHudProps) {
  const [parts, setParts] = useState<CountdownParts>(() =>
    formatCountdown(targetIso, Date.now())
  );

  useEffect(() => {
    setParts(formatCountdown(targetIso, Date.now()));
    const timer = setInterval(() => {
      setParts(formatCountdown(targetIso, Date.now()));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetIso]);

  const cells = [
    { unit: "DD", value: parts.days },
    { unit: "HH", value: parts.hours },
    { unit: "MM", value: parts.minutes },
    { unit: "SS", value: parts.seconds },
  ];

  return (
    <div className="relative overflow-hidden rounded-xl">
      <div
        aria-hidden="true"
        className="animate-ignition-glow pointer-events-none absolute inset-0 rounded-xl bg-orange-500/8 blur-xl dark:bg-orange-500/12"
      />
      <div className="relative">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-orange-600 dark:text-orange-400">
          <span>{label}</span>
          <span>{parts.isPast ? "MISSION ELAPSED" : "WINDOW LOCKED"}</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {cells.map((cell) => (
            <div
              key={cell.unit}
              className="min-w-0 rounded-lg border border-black/12 bg-white/90 px-1.5 py-2.5 text-center sm:px-2 dark:border-orange-500/25 dark:bg-[#0D121B]"
            >
              <div className="font-mono text-xl font-bold tabular-nums tracking-tight text-[#111318] sm:text-3xl dark:text-slate-100">
                {cell.value}
              </div>
              <div className="mt-0.5 font-mono text-[10px] tracking-widest text-neutral-500 dark:text-slate-400">
                {cell.unit}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
