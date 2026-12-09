<p align="center">
  <a href="https://ajrass.vercel.app" target="_blank" rel="noopener noreferrer">
    <img src="public/brand/ajrass-logo-3d.svg" alt="Ajrass Tajemouti 3D Brand Logo" width="144" height="144" />
  </a>
</p>

<h1 align="center">SpaceX Orbital OS — Mission Control, Live Telemetry & Launch Intelligence</h1>

<p align="center">
  <strong>Production-grade Full-Stack Next.js 15 Aerospace Platform</strong><br />
  3D Interactive WebGL Orbital Globe • Live Launchpad GO/NO-GO Weather Matrix • Interactive Launch Telemetry Simulator • Booster Core Registry • AI Flight Director
</p>

<p align="center">
  <img alt="Next.js 15" src="https://img.shields.io/badge/Next.js-15_App_Router-000000?style=flat-square&logo=nextdotjs" />
  <img alt="TypeScript Strict" src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Vitest" src="https://img.shields.io/badge/Tests-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white" />
  <img alt="Netlify Ready" src="https://img.shields.io/badge/Deploy-Netlify_Ready-00C7B7?style=flat-square&logo=netlify&logoColor=white" />
</p>

---

## Overview

**SpaceX Orbital OS** transforms the original *Space Travelers' Hub* capstone into a modern, zero-crash **Next.js 15 + TypeScript** aerospace telemetry and mission planning suite. Every original workflow (**Rockets**, **Dragons**, **Missions**, and **My Profile / Manifest**) is preserved and elevated alongside real-time multi-API launch intelligence, a physics-driven launch simulator, and a context-aware AI Flight Director.

## Key Capabilities

1. **Mission Control Command Center + 3D WebGL Globe (`cobe`):**
   - Plots live markers for **LC-39A (Cape Canaveral)**, **Starbase (Boca Chica, TX)**, **Vandenberg SLC-4E (CA)**, and the **Live ISS Orbital Position** (auto-refreshing every 15s).
   - Clicking any launchpad smoothly focuses the 3D globe and evaluates real-time **Open-Meteo** weather against Launch Commit Criteria (`GO`, `HOLD`, `NO-GO`).
   - Live ticking **T-Minus Countdown HUD** (`DD : HH : MM : SS`), fleet reliability KPIs, upcoming launch manifest, and historical launch cadence charts (`recharts`).

2. **Interactive Live Launch Telemetry Simulator (`/simulator`):**
   - Configure vehicle (**Falcon 9**, **Falcon Heavy**, **Starship**), target orbit (**LEO**, **GTO**, **Mars**), and recovery profile (**RTLS**, **Drone Ship**, **Mechazilla Catch**).
   - Real-time animated flight progression (`1x`, `2x`, `5x` speed) across authentic milestones (`T-00:05 Ignition` → `Liftoff` → `Max-Q` → `MECO` → `Stage Separation` → `Entry Burn` → `Touchdown` → `SECO`).
   - Live SVG **2D Trajectory Arc** showing upper-stage ascent and booster return, plus an optional pure **Web Audio API** telemetry soundscape (**muted by default**).

3. **Fleet Hangar, Booster Core Registry & Custom Mission Designer (`/fleet`):**
   - Reserve/cancel **SpaceX Rockets** and **Dragon Capsules** (persisted in `localStorage`).
   - Searchable/filterable **Booster Core Registry** with flight counts, landing zones (`ASOG`, `OCISLY`, `JRTI`, `LZ-1`, `Mechazilla`), and reusability leaderboard.
   - **Payload-to-Orbit Calculator** (`500 kg → 150,000 kg`) computing Delta-V, vehicle compatibility, cost per kg, and **Shareable Mission URLs** synced to query parameters.

4. **Missions Deck & Futuristic Orbital Boarding Pass (`/missions` & `/manifest`):**
   - Filterable orbital missions (`LEO`, `GTO`, `Starlink`, `ISS Crew`, `Lunar`, `Mars`) with one-click Join / Leave.
   - Elevated **My Manifest** generating a customizable **SpaceX Orbital Boarding Pass** (`SPX-2026-XXX`) with decorative SVG telemetry barcode, **Download SVG**, and **Print Dossier**.

5. **AI Flight Director (`POST /api/flight-director`):**
   - Powered by **Google Gemini (`@google/genai`)** with server-side caching, rate limiting, and a **deterministic Aerospace Telemetry Engine fallback** when `GEMINI_API_KEY` is omitted.
   - Context-aware structured JSON Readiness Brief + Tactical Aerospace Q&A.

6. **Command Palette (`Ctrl/Cmd + K`), Bilingual (`EN / FR`) & Dual Theme:**
   - Instant keyboard navigation and actions via `Ctrl/Cmd + K`.
   - Obsidian Aerospace Dark Mode (`#05070B`) + Flight Manual Light Mode + full English / French localization.

---

## Resilient Multi-API Architecture (Zero-Key & Never Breaks)

All external APIs are fetched server-side inside **Next.js Route Handlers** (`src/app/api/`) with request timeouts, `revalidate` caching, strict **Zod** runtime validation, and curated fallbacks (`src/data/fallback-spacex.ts`):

| Endpoint | Upstream Source | Cache (`revalidate`) | Fallback Strategy |
| --- | --- | --- | --- |
| `GET /api/overview` | Launch Library 2 + Open-Meteo + SpaceX v4 | `600s–3600s` | Curated upcoming manifest & pad weather |
| `GET /api/fleet` | SpaceX REST API v4 (`rockets`, `dragons`, `cores`) | `3600s` | Verified modern fleet & booster registry |
| `GET /api/missions` | Launch Library 2 + Curated Orbital Missions | `900s` | Complete multi-orbit mission deck |
| `GET /api/iss` | WhereTheISS (`satellites/25544`) | `15s` | Deterministic Keplerian orbital propagator |
| `POST /api/flight-director` | Google Gemini (`@google/genai`) | `300s` LRU | Deterministic Aerospace Telemetry Engine |

---

## Getting Started

### Prerequisites
- Node.js 20+
- npm 10+

### Installation & Local Development

```bash
git clone https://github.com/tajemouti/SpaceX.git
cd SpaceX
npm install
cp .env.example .env.local # Optional: add GEMINI_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification & Tests

```bash
npx tsc --noEmit   # Strict TypeScript check
npm run lint       # ESLint (Next.js Core Web Vitals + TypeScript)
npm test           # Vitest aerospace unit test suite
npm run build      # Production Next.js 15 build
```

---

## Netlify Deployment

The repository includes `netlify.toml` configured for Next.js 15 (`@netlify/plugin-nextjs`, Node 20):
1. Connect the repository to Netlify.
2. Build command: `npm run build`, Publish directory: `.next`.
3. Optionally configure `GEMINI_API_KEY` and `GEMINI_MODEL=gemini-2.5-flash` in Netlify environment variables (the app works out-of-the-box without any API keys).

---

## Author & Attribution

Designed & Built by **Ajrass Tajemouti** — [ajrass.vercel.app](https://ajrass.vercel.app) · [github.com/tajemouti](https://github.com/tajemouti)

Data powered by [SpaceX API v4](https://github.com/r-spacex/SpaceX-API), [The Space Devs Launch Library 2](https://thespacedevs.com/llapi), [Open-Meteo](https://open-meteo.com/), and [WhereTheISS](https://wheretheiss.at/).

Licensed under the [MIT License](/LICENSE).
