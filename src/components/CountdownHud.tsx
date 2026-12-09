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
    <div>
      <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">
        <span>{label}</span>
        <span>{parts.isPast ? "MISSION ELAPSED" : "WINDOW LOCKED"}</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {cells.map((cell) => (
          <div
            key={cell.unit}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-2.5 text-center dark:border-sky-400/20 dark:bg-[#0D1524]"
          >
            <div className="font-mono text-2xl font-bold tabular-nums tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              {cell.value}
            </div>
            <div className="mt-0.5 font-mono text-[10px] tracking-widest text-slate-500 dark:text-slate-400">
              {cell.unit}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
