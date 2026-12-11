"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bot,
  Command,
  Compass,
  Menu,
  Moon,
  Orbit,
  Rocket,
  Sun,
  Ticket,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useOrbital } from "@/context/OrbitalContext";
import { cn } from "@/lib/cn";
import { getDictionary } from "@/lib/i18n";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    theme,
    toggleTheme,
    locale,
    toggleLocale,
    audioEnabled,
    toggleAudio,
    setCommandPaletteOpen,
    setAiDirectorOpen,
    reservedRocketIds,
    reservedDragonIds,
    joinedMissionIds,
  } = useOrbital();

  const t = getDictionary(locale);
  const manifestCount =
    reservedRocketIds.length + reservedDragonIds.length + joinedMissionIds.length;

  const navItems = [
    { href: "/", label: t.nav.control, icon: Orbit },
    { href: "/simulator", label: t.nav.simulator, icon: Activity },
    { href: "/fleet", label: t.nav.fleet, icon: Rocket },
    { href: "/missions", label: t.nav.missions, icon: Compass },
    {
      href: "/manifest",
      label: t.nav.manifest,
      icon: Ticket,
      badge: manifestCount,
    },
  ];

  // Close drawer automatically on route navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll & close on Escape when drawer is open
  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 h-16 w-full border-b border-black/10 bg-[#F7F7F5]/92 backdrop-blur-md dark:border-white/10 dark:bg-[#030508]/90">
        <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Streamlined Single-Line Brand Block */}
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-orange-500/45 bg-orange-500/12 text-orange-600 dark:text-orange-400">
              <Orbit className="h-4.5 w-4.5 transition-transform duration-500 group-hover:rotate-90" />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
            </div>
            <span className="font-display whitespace-nowrap text-xs font-bold tracking-[0.18em] text-[#111318] sm:text-[13px] dark:text-slate-100">
              {t.brand}
            </span>
          </Link>

          {/* Desktop Single-Line 1-Word Navigation */}
          <nav
            className="hidden items-center gap-1 lg:flex"
            aria-label="Primary"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors",
                    active
                      ? "border border-orange-500/40 bg-orange-500/12 text-orange-700 dark:text-orange-300"
                      : "border border-transparent text-neutral-600 hover:bg-black/5 hover:text-[#111318] dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.label}</span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500/20 px-1.5 font-mono text-[10px] font-bold text-orange-700 dark:text-orange-300">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Balanced Right-Side Utility Controls (Uniform h-9) */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="hidden h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-black/12 bg-white/80 px-2.5 font-mono text-xs text-neutral-600 transition hover:border-orange-500/50 hover:text-orange-600 lg:inline-flex dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-orange-300"
              title="Command Palette (Ctrl/Cmd + K)"
            >
              <Command className="h-3.5 w-3.5" />
              <span>K</span>
            </button>

            <button
              type="button"
              onClick={() => setAiDirectorOpen(true)}
              className="hidden h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-orange-500/45 bg-orange-500/12 px-3 font-mono text-xs font-semibold text-orange-700 transition hover:bg-orange-500/22 lg:inline-flex dark:text-orange-300"
            >
              <Bot className="h-3.5 w-3.5 shrink-0" />
              <span>{t.actions.aiDirector}</span>
            </button>

            <button
              type="button"
              onClick={toggleAudio}
              aria-label={audioEnabled ? t.actions.audioOn : t.actions.audioOff}
              title={audioEnabled ? t.actions.audioOn : t.actions.audioOff}
              className={cn(
                "hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition lg:inline-flex",
                audioEnabled
                  ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                  : "border-black/12 text-neutral-500 hover:border-orange-500/40 hover:text-[#111318] dark:border-white/10 dark:text-slate-400 dark:hover:text-white"
              )}
            >
              {audioEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              className="hidden h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-black/12 px-2.5 font-mono text-xs font-semibold uppercase text-neutral-700 transition hover:border-orange-500/50 lg:inline-flex dark:border-white/10 dark:text-slate-200"
              title="Switch Language (EN / FR)"
            >
              {locale}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/12 text-neutral-600 transition hover:border-orange-500/50 hover:text-orange-600 lg:inline-flex dark:border-white/10 dark:text-slate-300 dark:hover:text-orange-300"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Mobile Hamburger Trigger (< lg) */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/12 bg-white/80 text-neutral-800 transition hover:border-orange-500/50 hover:text-orange-600 lg:hidden dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:text-orange-300"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Over Mobile Side Drawer */}
      <div
        id="mobile-nav-drawer"
        aria-hidden={!mobileOpen}
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          mobileOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
      >
        {/* Frosted Dark Backdrop */}
        <div
          onClick={() => setMobileOpen(false)}
          className={cn(
            "absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300",
            mobileOpen ? "opacity-100" : "opacity-0"
          )}
        />

        {/* Slide-Over Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className={cn(
            "absolute inset-y-0 right-0 flex w-[min(20rem,88vw)] max-w-full flex-col border-l border-black/10 bg-[#F7F7F5] shadow-2xl transition-transform duration-300 ease-out dark:border-white/10 dark:bg-[#080B10]",
            mobileOpen ? "translate-x-0" : "translate-x-full"
          )}
        >
          {/* Drawer Header */}
          <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-black/10 px-4 dark:border-white/10">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex min-w-0 items-center gap-2.5"
            >
              <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-orange-500/45 bg-orange-500/12 text-orange-600 dark:text-orange-400">
                <Orbit className="h-4 w-4" />
                <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-500" />
              </div>
              <span className="font-display truncate text-xs font-bold tracking-[0.16em] text-[#111318] dark:text-slate-100">
                {t.brand}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/12 text-neutral-600 transition hover:border-orange-500/50 hover:text-orange-600 dark:border-white/10 dark:text-slate-300 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Drawer Navigation Links */}
          <nav
            className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4"
            aria-label="Mobile Primary"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex h-11 w-full items-center justify-between gap-3 rounded-lg px-3.5 text-sm font-medium transition-colors",
                    active
                      ? "border border-orange-500/40 bg-orange-500/12 text-orange-700 dark:text-orange-300"
                      : "border border-transparent text-neutral-700 hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/5"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-3 whitespace-nowrap">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-orange-500/20 px-1.5 font-mono text-[11px] font-bold text-orange-700 dark:text-orange-300">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Drawer Actions & Controls Footer */}
          <div className="shrink-0 space-y-2.5 border-t border-black/10 p-4 dark:border-white/10">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setAiDirectorOpen(true);
              }}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-orange-500/45 bg-orange-600 px-3 font-mono text-xs font-semibold text-white transition hover:bg-orange-500"
            >
              <Bot className="h-4 w-4 shrink-0" />
              <span>{t.actions.aiDirectorFull}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setCommandPaletteOpen(true);
              }}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-black/12 bg-white/80 px-3 font-mono text-xs font-medium text-neutral-700 transition hover:border-orange-500/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
            >
              <Command className="h-3.5 w-3.5 shrink-0" />
              <span>⌘K {t.actions.commandPalette}</span>
            </button>

            {/* Utility Controls Row */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={toggleAudio}
                className={cn(
                  "flex h-9 items-center justify-center gap-1.5 rounded-lg border font-mono text-[11px] font-semibold transition",
                  audioEnabled
                    ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                    : "border-black/12 bg-white/70 text-neutral-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                )}
                aria-label={audioEnabled ? t.actions.audioOn : t.actions.audioOff}
              >
                {audioEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span>{audioEnabled ? "ON" : "OFF"}</span>
              </button>

              <button
                type="button"
                onClick={toggleLocale}
                className="flex h-9 items-center justify-center rounded-lg border border-black/12 bg-white/70 font-mono text-xs font-semibold uppercase text-neutral-700 transition hover:border-orange-500/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                aria-label="Switch Language"
              >
                {locale}
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="flex h-9 items-center justify-center rounded-lg border border-black/12 bg-white/70 text-neutral-700 transition hover:border-orange-500/50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
