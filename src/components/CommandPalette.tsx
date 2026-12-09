"use client";

import { useRouter } from "next/navigation";
import {
  Activity,
  Bot,
  Compass,
  Globe2,
  Languages,
  MapPin,
  Moon,
  Orbit,
  Rocket,
  Search,
  Sun,
  Ticket,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useOrbital } from "@/context/OrbitalContext";

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

export function CommandPalette() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const {
    commandPaletteOpen,
    setCommandPaletteOpen,
    toggleTheme,
    theme,
    toggleLocale,
    locale,
    toggleAudio,
    audioEnabled,
    setAiDirectorOpen,
  } = useOrbital();

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [commandPaletteOpen]);

  const items = useMemo<CommandItem[]>(() => {
    const closeAnd = (fn: () => void) => () => {
      setCommandPaletteOpen(false);
      fn();
    };

    return [
      {
        id: "nav-control",
        group: "Navigation",
        label: "Mission Control & 3D Globe",
        hint: "/",
        icon: Orbit,
        onSelect: closeAnd(() => router.push("/")),
      },
      {
        id: "nav-sim",
        group: "Navigation",
        label: "Launch Telemetry Simulator",
        hint: "/simulator",
        icon: Activity,
        onSelect: closeAnd(() => router.push("/simulator")),
      },
      {
        id: "nav-fleet",
        group: "Navigation",
        label: "Fleet Hangar & Booster Core Registry",
        hint: "/fleet",
        icon: Rocket,
        onSelect: closeAnd(() => router.push("/fleet")),
      },
      {
        id: "nav-designer",
        group: "Navigation",
        label: "Custom Mission Designer & Payload Calculator",
        hint: "/fleet?tab=designer",
        icon: Compass,
        onSelect: closeAnd(() => router.push("/fleet?tab=designer")),
      },
      {
        id: "nav-missions",
        group: "Navigation",
        label: "SpaceX Missions Deck",
        hint: "/missions",
        icon: Globe2,
        onSelect: closeAnd(() => router.push("/missions")),
      },
      {
        id: "nav-manifest",
        group: "Navigation",
        label: "My Manifest & Orbital Boarding Pass",
        hint: "/manifest",
        icon: Ticket,
        onSelect: closeAnd(() => router.push("/manifest")),
      },
      {
        id: "pad-lc39a",
        group: "Launchpads",
        label: "Focus LC-39A Kennedy Space Center (FL)",
        hint: "28.61°N, 80.60°W",
        icon: MapPin,
        onSelect: closeAnd(() => router.push("/?pad=lc-39a")),
      },
      {
        id: "pad-starbase",
        group: "Launchpads",
        label: "Focus Starbase Boca Chica (TX)",
        hint: "26.00°N, 97.16°W",
        icon: MapPin,
        onSelect: closeAnd(() => router.push("/?pad=starbase")),
      },
      {
        id: "pad-slc4e",
        group: "Launchpads",
        label: "Focus Vandenberg SLC-4E (CA)",
        hint: "34.63°N, 120.61°W",
        icon: MapPin,
        onSelect: closeAnd(() => router.push("/?pad=slc-4e")),
      },
      {
        id: "action-ai",
        group: "Actions",
        label: "Open AI Flight Director",
        hint: "Gemini / Telemetry Engine",
        icon: Bot,
        onSelect: closeAnd(() => setAiDirectorOpen(true)),
      },
      {
        id: "action-audio",
        group: "Actions",
        label: audioEnabled ? "Mute Telemetry Audio" : "Enable Telemetry Audio",
        hint: audioEnabled ? "Currently ON" : "Currently OFF",
        icon: audioEnabled ? VolumeX : Volume2,
        onSelect: closeAnd(toggleAudio),
      },
      {
        id: "action-theme",
        group: "Actions",
        label:
          theme === "dark"
            ? "Switch to Flight Manual Light Mode"
            : "Switch to Obsidian Mission Control Dark Mode",
        hint: theme.toUpperCase(),
        icon: theme === "dark" ? Sun : Moon,
        onSelect: closeAnd(toggleTheme),
      },
      {
        id: "action-locale",
        group: "Actions",
        label: locale === "en" ? "Switch Language to French (FR)" : "Passer en Anglais (EN)",
        hint: locale.toUpperCase(),
        icon: Languages,
        onSelect: closeAnd(toggleLocale),
      },
    ];
  }, [
    audioEnabled,
    locale,
    router,
    setAiDirectorOpen,
    setCommandPaletteOpen,
    theme,
    toggleAudio,
    toggleLocale,
    toggleTheme,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [items, query]);

  if (!commandPaletteOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/70 px-4 pt-20 backdrop-blur-sm"
      onClick={() => setCommandPaletteOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-xl border border-orange-500/35 bg-white shadow-2xl dark:bg-[#0B0F15]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-black/10 px-4 py-3 dark:border-white/10">
          <Search className="h-4 w-4 text-orange-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to page, launchpad, simulator, or action..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(false)}
            className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
            aria-label="Close command palette"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs text-slate-500">
              No matching command found.
            </p>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onSelect}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-neutral-700 transition hover:bg-orange-500/10 hover:text-orange-700 dark:text-slate-200 dark:hover:text-orange-300"
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-4 w-4 text-orange-500" />
                    <span>{item.label}</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {item.hint}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2 font-mono text-[10px] text-slate-500 dark:border-white/10">
          <span>SPACEX ORBITAL OS // COMMAND</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
