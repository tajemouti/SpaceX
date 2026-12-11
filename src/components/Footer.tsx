"use client";

import { ExternalLink, Github, Globe } from "lucide-react";
import { PwaInstallButton } from "@/components/PwaInstallButton";
import { useOrbital } from "@/context/OrbitalContext";
import { getDictionary } from "@/lib/i18n";

export function Footer() {
  const { locale } = useOrbital();
  const t = getDictionary(locale);

  return (
    <footer className="mt-16 w-full max-w-full border-t border-black/10 bg-[#F7F7F5]/90 py-8 dark:border-white/10 dark:bg-[#04060A]/92">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold tracking-wider text-[#111318] dark:text-slate-100">
            {t.footer.builtBy}
          </p>
          <p className="text-xs text-neutral-600 dark:text-slate-400">
            {t.footer.attributions}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 font-mono text-xs">
          <PwaInstallButton />
          <a
            href="https://ajrass.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-black/12 bg-white/70 px-3 py-1.5 text-neutral-700 transition hover:border-orange-500/50 hover:text-orange-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-orange-300"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>ajrass.vercel.app</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>
          <a
            href="https://github.com/tajemouti"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-black/12 bg-white/70 px-3 py-1.5 text-neutral-700 transition hover:border-orange-500/50 hover:text-orange-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-orange-300"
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
