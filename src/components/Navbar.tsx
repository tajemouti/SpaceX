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
import { useState } from "react";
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

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-[#F7F7F5]/90 backdrop-blur-md dark:border-white/10 dark:bg-[#030508]/88">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-orange-500/45 bg-orange-500/12 text-orange-600 dark:text-orange-400">
            <Orbit className="h-5 w-5 transition-transform duration-500 group-hover:rotate-90" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-xs font-bold tracking-[0.2em] text-[#111318] dark:text-slate-100">
              {t.brand}
            </div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-neutral-500 dark:text-orange-400/85">
              {t.brandSub}
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium tracking-wide transition-colors",
                  active
                    ? "bg-orange-500/15 text-orange-700 ring-1 ring-orange-500/40 dark:text-orange-300"
                    : "text-neutral-600 hover:bg-black/5 hover:text-[#111318] dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="ml-0.5 rounded-full bg-orange-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-orange-700 dark:text-orange-300">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden items-center gap-1.5 rounded-lg border border-black/12 bg-white/80 px-2.5 py-1.5 font-mono text-[11px] text-neutral-600 transition hover:border-orange-500/50 hover:text-orange-600 sm:flex dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-orange-300"
            title="Command Palette (Ctrl/Cmd + K)"
          >
            <Command className="h-3.5 w-3.5" />
            <span>K</span>
          </button>

          <button
            type="button"
            onClick={() => setAiDirectorOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-orange-500/45 bg-orange-500/12 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-orange-700 transition hover:bg-orange-500/22 dark:text-orange-300"
          >
            <Bot className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t.actions.aiDirector}</span>
          </button>

          <button
            type="button"
            onClick={toggleAudio}
            aria-label={audioEnabled ? t.actions.audioOn : t.actions.audioOff}
            title={audioEnabled ? t.actions.audioOn : t.actions.audioOff}
            className={cn(
              "rounded-lg border p-2 transition",
              audioEnabled
                ? "border-emerald-500/40 bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                : "border-black/12 text-neutral-500 hover:text-[#111318] dark:border-white/10 dark:text-slate-400 dark:hover:text-white"
            )}
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            className="rounded-lg border border-black/12 px-2 py-1.5 font-mono text-[11px] font-semibold uppercase text-neutral-700 transition hover:border-orange-500/50 dark:border-white/10 dark:text-slate-200"
            title="Switch Language (EN / FR)"
          >
            {locale}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-black/12 p-2 text-neutral-600 transition hover:border-orange-500/50 hover:text-orange-600 dark:border-white/10 dark:text-slate-300 dark:hover:text-orange-300"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg border border-black/12 p-2 text-neutral-700 lg:hidden dark:border-white/10 dark:text-slate-200"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-black/10 bg-[#F7F7F5] px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#070A10]">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium",
                    active
                      ? "bg-orange-500/15 text-orange-700 dark:text-orange-300"
                      : "text-neutral-700 dark:text-slate-300"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="rounded-full bg-orange-500/20 px-2 py-0.5 font-mono text-xs text-orange-700 dark:text-orange-300">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
