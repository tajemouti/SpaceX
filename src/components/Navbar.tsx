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
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-sky-400/15 dark:bg-[#05070B]/88">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <Orbit className="h-5 w-5 transition-transform duration-500 group-hover:rotate-90" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          </div>
          <div className="leading-tight">
            <div className="font-mono text-xs font-bold tracking-[0.2em] text-slate-900 dark:text-white">
              {t.brand}
            </div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-slate-500 dark:text-sky-400/80">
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
                    ? "bg-sky-500/15 text-sky-700 ring-1 ring-sky-500/35 dark:text-sky-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {typeof item.badge === "number" && item.badge > 0 && (
                  <span className="ml-0.5 rounded-full bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-300">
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
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100/80 px-2.5 py-1.5 font-mono text-[11px] text-slate-600 transition hover:border-sky-400/50 hover:text-sky-600 sm:flex dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-sky-300"
            title="Command Palette (Ctrl/Cmd + K)"
          >
            <Command className="h-3.5 w-3.5" />
            <span>K</span>
          </button>

          <button
            type="button"
            onClick={() => setAiDirectorOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-sky-700 transition hover:bg-sky-500/20 dark:text-sky-300"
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
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "border-slate-200 text-slate-500 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:text-white"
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
            className="rounded-lg border border-slate-200 px-2 py-1.5 font-mono text-[11px] font-semibold uppercase text-slate-700 transition hover:border-sky-400/50 dark:border-white/10 dark:text-slate-200"
            title="Switch Language (EN / FR)"
          >
            {locale}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-sky-400/50 hover:text-sky-600 dark:border-white/10 dark:text-slate-300 dark:hover:text-sky-300"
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
            className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden dark:border-white/10 dark:text-slate-200"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-white/10 dark:bg-[#080C14]">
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
                      ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                      : "text-slate-700 dark:text-slate-300"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="rounded-full bg-sky-500/20 px-2 py-0.5 font-mono text-xs text-sky-600 dark:text-sky-300">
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
