"use client";

import { ExternalLink, Github, Globe } from "lucide-react";
import { PwaInstallButton } from "@/components/PwaInstallButton";
import { useOrbital } from "@/context/OrbitalContext";
import { getDictionary } from "@/lib/i18n";

export function Footer() {
  const { locale } = useOrbital();
  const t = getDictionary(locale);

  return (
    <footer className="mt-16 border-t border-slate-200/80 bg-white/70 py-8 dark:border-sky-400/15 dark:bg-[#060910]/90">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold tracking-wider text-slate-900 dark:text-slate-100">
            {t.footer.builtBy}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.footer.attributions}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 font-mono text-xs">
          <PwaInstallButton />
          <a
            href="https://ajrass.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 transition hover:border-sky-500/50 hover:text-sky-600 dark:border-white/10 dark:text-slate-300 dark:hover:text-sky-300"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>ajrass.vercel.app</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>
          <a
            href="https://github.com/tajemouti"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-slate-700 transition hover:border-sky-500/50 hover:text-sky-600 dark:border-white/10 dark:text-slate-300 dark:hover:text-sky-300"
          >
            <Github className="h-3.5 w-3.5" />
            <span>github.com/tajemouti</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>
        </div>
      </div>
    </footer>
  );
}
