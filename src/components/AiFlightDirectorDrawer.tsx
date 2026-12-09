"use client";

import {
  AlertTriangle,
  Bot,
  Cpu,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useOrbital } from "@/context/OrbitalContext";
import { cn } from "@/lib/cn";
import { getDictionary } from "@/lib/i18n";
import type { FlightDirectorBrief } from "@/types/spacex";

const PRESET_PROMPTS = {
  en: [
    "Assess Max-Q structural load under current pad wind gusts",
    "Compare RTLS vs Drone Ship payload margin for this flight",
    "What triggers a launch scrub under lightning commit criteria?",
  ],
  fr: [
    "Évaluer la charge Max-Q avec les rafales actuelles au pas de tir",
    "Comparer la marge charge utile RTLS vs barge autonome",
    "Quels critères météo déclenchent un report (SCRUB) ?",
  ],
};

export function AiFlightDirectorDrawer() {
  const { aiDirectorOpen, setAiDirectorOpen, aiContext, locale } = useOrbital();
  const t = getDictionary(locale);

  const [brief, setBrief] = useState<FlightDirectorBrief | null>(null);
  const [loading, setLoading] = useState(false);
  const [question, setQuestion] = useState("");
  const [error, setError] = useState<string | null>(null);

  const fetchBrief = useCallback(
    async (customQuestion?: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/flight-director", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...aiContext,
            question: customQuestion?.trim() || undefined,
            locale,
          }),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as FlightDirectorBrief;
        setBrief(data);
      } catch {
        setError("Telemetry link interrupted. Retry transmission.");
      } finally {
        setLoading(false);
      }
    },
    [aiContext, locale]
  );

  useEffect(() => {
    if (aiDirectorOpen) {
      void fetchBrief();
    }
  }, [aiDirectorOpen, fetchBrief]);

  if (!aiDirectorOpen) return null;

  const callColor =
    brief?.flightDirectorCall === "GO FOR LAUNCH"
      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      : brief?.flightDirectorCall === "HOLD"
        ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
        : "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-sm"
      onClick={() => setAiDirectorOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t.ai.title}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-orange-500/30 bg-white shadow-2xl dark:bg-[#080B10]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-black/10 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-orange-500/45 bg-orange-500/15 text-orange-600 dark:text-orange-400">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-mono text-sm font-bold tracking-wider text-slate-900 dark:text-white">
                {t.ai.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.ai.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAiDirectorOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Close AI Flight Director"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Active Telemetry Context Pill */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] dark:border-white/10 dark:bg-white/5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-sky-700 dark:text-sky-300">
                {aiContext.vehicleName} · {aiContext.targetOrbit}
              </span>
              <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] dark:bg-white/10">
                {aiContext.padName}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-3 text-slate-500 dark:text-slate-400">
              <span>WX: {aiContext.weatherVerdict}</span>
              <span>Wind: {aiContext.windSpeedKmh} km/h</span>
              <span>Gusts: {aiContext.windGustsKmh} km/h</span>
            </div>
          </div>

          {loading && !brief && (
            <div className="flex items-center justify-center gap-2 py-12 font-mono text-xs text-sky-500">
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>Computing Launch Commit Brief...</span>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          {brief && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-[#0D1524]">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    {t.ai.readiness}
                  </div>
                  <div className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {brief.readinessScore}
                    <span className="text-sm text-slate-400">/100</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span
                    className={cn(
                      "rounded-md border px-2.5 py-1 font-mono text-xs font-bold tracking-wider",
                      callColor
                    )}
                  >
                    {brief.flightDirectorCall}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] text-sky-700 dark:text-sky-300">
                    {brief.source === "gemini-ai" ? (
                      <>
                        <Sparkles className="h-3 w-3" />
                        {t.ai.aiBadge}
                      </>
                    ) : (
                      <>
                        <Cpu className="h-3 w-3" />
                        {t.ai.engineBadge}
                      </>
                    )}
                  </span>
                </div>
              </div>

              {brief.answer && (
                <div className="rounded-xl border border-sky-500/35 bg-sky-500/10 p-4">
                  <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase text-sky-700 dark:text-sky-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Director Response
                  </div>
                  <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                    {brief.answer}
                  </p>
                </div>
              )}

              <div className="grid gap-3">
                <div className="rounded-lg border border-slate-200 p-3.5 dark:border-white/10">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    {t.ai.weatherImpact}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {brief.weatherImpact}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-3.5 dark:border-white/10">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    {t.ai.orbitAnalysis}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {brief.orbitAnalysis}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 p-3.5 dark:border-white/10">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {t.ai.reusability}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {brief.reusabilityAdvantage}
                  </p>
                </div>

                <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3.5">
                  <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {t.ai.risks}
                  </div>
                  <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                    {brief.riskFactors.map((risk, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-500" />
                        <span>{risk}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Preset Quick Prompts */}
          <div className="space-y-2 pt-2">
            <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              Tactical Presets
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_PROMPTS[locale].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => {
                    setQuestion(prompt);
                    void fetchBrief(prompt);
                  }}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-left text-[11px] text-slate-600 transition hover:border-sky-400/50 hover:text-sky-600 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:text-sky-300"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!question.trim() || loading) return;
            void fetchBrief(question);
          }}
          className="border-t border-slate-200 p-4 dark:border-white/10"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t.ai.askPlaceholder}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-white/15 dark:bg-white/5 dark:text-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-2 font-mono text-xs font-semibold text-white transition hover:bg-orange-500 disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>{t.ai.send}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
