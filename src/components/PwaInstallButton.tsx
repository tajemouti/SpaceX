"use client";

import { Download, Share, Smartphone, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useOrbital } from "@/context/OrbitalContext";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const COPY = {
  en: {
    button: "Install App",
    title: "Install SpaceX Orbital OS",
    iosStep: "On iOS Safari: tap Share, then select \"Add to Home Screen\".",
    desktopStep:
      "On Desktop / Android: click the install icon in your browser's address bar or menu.",
    installedHint: "Runs standalone with instant launch & offline shell.",
  },
  fr: {
    button: "Installer l'app",
    title: "Installer SpaceX Orbital OS",
    iosStep:
      "Sur iOS Safari : appuyez sur Partager puis « Sur l'écran d'accueil ».",
    desktopStep:
      "Sur Bureau / Android : cliquez sur l'icône d'installation dans la barre d'adresse.",
    installedHint: "Mode autonome avec démarrage instantané.",
  },
} as const;

export function PwaInstallButton() {
  const { locale } = useOrbital();
  const copy = COPY[locale];

  const [isStandalone, setIsStandalone] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const standaloneMedia = window.matchMedia("(display-mode: standalone)");
    const navStandalone = (
      window.navigator as Navigator & { standalone?: boolean }
    ).standalone;

    const updateStandalone = () => {
      setIsStandalone(Boolean(standaloneMedia.matches || navStandalone));
    };

    updateStandalone();
    standaloneMedia.addEventListener("change", updateStandalone);

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setPopoverOpen(false);
      setIsStandalone(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      standaloneMedia.removeEventListener("change", updateStandalone);
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!popoverOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopoverOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [popoverOpen]);

  if (isStandalone) return null;

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setPopoverOpen(false);
      }
      return;
    }
    setPopoverOpen((prev) => !prev);
  };

  return (
    <div ref={containerRef} className="relative inline-flex">
      {popoverOpen && (
        <div
          role="dialog"
          aria-label={copy.title}
          className="absolute bottom-full left-1/2 z-50 mb-2 w-[min(18rem,calc(100vw-2rem))] -translate-x-1/2 rounded-xl border border-orange-500/40 bg-white p-3.5 text-left shadow-2xl sm:left-auto sm:right-0 sm:translate-x-0 dark:bg-[#0B0F15]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-black/10 pb-2 dark:border-white/10">
            <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider text-orange-600 dark:text-orange-400">
              <Smartphone className="h-3.5 w-3.5" />
              {copy.title}
            </span>
            <button
              type="button"
              onClick={() => setPopoverOpen(false)}
              className="rounded p-0.5 text-neutral-400 transition hover:text-neutral-700 dark:hover:text-white"
              aria-label="Close install instructions"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-2.5 space-y-2 text-[11px] leading-relaxed text-neutral-600 dark:text-slate-300">
            <p className="flex items-start gap-2">
              <Share className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-500" />
              <span>{copy.iosStep}</span>
            </p>
            <p className="flex items-start gap-2">
              <Download className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
              <span>{copy.desktopStep}</span>
            </p>
          </div>

          <div className="mt-2.5 border-t border-black/10 pt-2 font-mono text-[10px] text-neutral-500 dark:border-white/10 dark:text-slate-400">
            {copy.installedHint}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-lg border border-orange-500/45 bg-orange-500/12 px-3 py-1.5 font-mono text-xs font-semibold text-orange-700 transition hover:bg-orange-500/22 dark:text-orange-300"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{copy.button}</span>
      </button>
    </div>
  );
}
