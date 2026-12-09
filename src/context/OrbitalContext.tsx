"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { LaunchCommitVerdict, Locale, ThemeMode } from "@/types/spacex";

export interface AiDirectorContextPayload {
  vehicleName: string;
  missionName: string;
  targetOrbit: string;
  padName: string;
  weatherVerdict: LaunchCommitVerdict;
  windSpeedKmh: number;
  windGustsKmh: number;
  precipitationMm: number;
  cloudCoverPct: number;
}

interface OrbitalContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  locale: Locale;
  toggleLocale: () => void;
  audioEnabled: boolean;
  toggleAudio: () => void;
  reservedRocketIds: string[];
  toggleRocketReservation: (id: string) => void;
  reservedDragonIds: string[];
  toggleDragonReservation: (id: string) => void;
  joinedMissionIds: string[];
  toggleMissionJoin: (id: string) => void;
  commanderCallsign: string;
  setCommanderCallsign: (name: string) => void;
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  aiDirectorOpen: boolean;
  setAiDirectorOpen: (open: boolean) => void;
  aiContext: AiDirectorContextPayload;
  openAiDirectorWithContext: (ctx: Partial<AiDirectorContextPayload>) => void;
}

const DEFAULT_AI_CONTEXT: AiDirectorContextPayload = {
  vehicleName: "Falcon 9 Block 5",
  missionName: "Starlink Group 12-18",
  targetOrbit: "LEO",
  padName: "Kennedy Space Center LC-39A",
  weatherVerdict: "GO",
  windSpeedKmh: 16.4,
  windGustsKmh: 24.2,
  precipitationMm: 0,
  cloudCoverPct: 22,
};

const STORAGE_KEY = "spacex-orbital-os-state-v2";

interface PersistedState {
  theme?: ThemeMode;
  locale?: Locale;
  reservedRocketIds?: string[];
  reservedDragonIds?: string[];
  joinedMissionIds?: string[];
  commanderCallsign?: string;
}

const OrbitalContext = createContext<OrbitalContextValue | null>(null);

export function OrbitalProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [locale, setLocale] = useState<Locale>("en");
  // Strictly muted by default per requirements
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [reservedRocketIds, setReservedRocketIds] = useState<string[]>(["falcon-9"]);
  const [reservedDragonIds, setReservedDragonIds] = useState<string[]>(["dragon-2"]);
  const [joinedMissionIds, setJoinedMissionIds] = useState<string[]>([
    "mission-crew-11",
  ]);
  const [commanderCallsign, setCommanderCallsignState] = useState<string>(
    "CDR. AJRASS"
  );
  const [commandPaletteOpen, setCommandPaletteOpen] = useState<boolean>(false);
  const [aiDirectorOpen, setAiDirectorOpen] = useState<boolean>(false);
  const [aiContext, setAiContext] =
    useState<AiDirectorContextPayload>(DEFAULT_AI_CONTEXT);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Hydrate from localStorage on client mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        if (parsed.theme === "light" || parsed.theme === "dark") {
          setTheme(parsed.theme);
        }
        if (parsed.locale === "en" || parsed.locale === "fr") {
          setLocale(parsed.locale);
        }
        if (Array.isArray(parsed.reservedRocketIds)) {
          setReservedRocketIds(parsed.reservedRocketIds);
        }
        if (Array.isArray(parsed.reservedDragonIds)) {
          setReservedDragonIds(parsed.reservedDragonIds);
        }
        if (Array.isArray(parsed.joinedMissionIds)) {
          setJoinedMissionIds(parsed.joinedMissionIds);
        }
        if (typeof parsed.commanderCallsign === "string" && parsed.commanderCallsign.trim()) {
          setCommanderCallsignState(parsed.commanderCallsign);
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Sync theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    const payload: PersistedState = {
      theme,
      locale,
      reservedRocketIds,
      reservedDragonIds,
      joinedMissionIds,
      commanderCallsign,
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [
    hydrated,
    theme,
    locale,
    reservedRocketIds,
    reservedDragonIds,
    joinedMissionIds,
    commanderCallsign,
  ]);

  // Global Ctrl/Cmd + K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setCommandPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === "en" ? "fr" : "en"));
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioEnabled((prev) => !prev);
  }, []);

  const toggleRocketReservation = useCallback((id: string) => {
    setReservedRocketIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleDragonReservation = useCallback((id: string) => {
    setReservedDragonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleMissionJoin = useCallback((id: string) => {
    setJoinedMissionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const setCommanderCallsign = useCallback((name: string) => {
    setCommanderCallsignState(name.slice(0, 32));
  }, []);

  const openAiDirectorWithContext = useCallback(
    (ctx: Partial<AiDirectorContextPayload>) => {
      setAiContext((prev) => ({ ...prev, ...ctx }));
      setAiDirectorOpen(true);
    },
    []
  );

  const value = useMemo<OrbitalContextValue>(
    () => ({
      theme,
      toggleTheme,
      locale,
      toggleLocale,
      audioEnabled,
      toggleAudio,
      reservedRocketIds,
      toggleRocketReservation,
      reservedDragonIds,
      toggleDragonReservation,
      joinedMissionIds,
      toggleMissionJoin,
      commanderCallsign,
      setCommanderCallsign,
      commandPaletteOpen,
      setCommandPaletteOpen,
      aiDirectorOpen,
      setAiDirectorOpen,
      aiContext,
      openAiDirectorWithContext,
    }),
    [
      theme,
      toggleTheme,
      locale,
      toggleLocale,
      audioEnabled,
      toggleAudio,
      reservedRocketIds,
      toggleRocketReservation,
      reservedDragonIds,
      toggleDragonReservation,
      joinedMissionIds,
      toggleMissionJoin,
      commanderCallsign,
      setCommanderCallsign,
      commandPaletteOpen,
      aiDirectorOpen,
      aiContext,
      openAiDirectorWithContext,
    ]
  );

  return (
    <OrbitalContext.Provider value={value}>{children}</OrbitalContext.Provider>
  );
}

export function useOrbital(): OrbitalContextValue {
  const ctx = useContext(OrbitalContext);
  if (!ctx) {
    throw new Error("useOrbital must be used inside OrbitalProvider");
  }
  return ctx;
}
