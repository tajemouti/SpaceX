"use client";

export function OrbitalAtmosphere() {
  const stars = [
    { cx: 84, cy: 52, r: 1.1, o: 0.45 },
    { cx: 210, cy: 118, r: 1.4, o: 0.35 },
    { cx: 342, cy: 40, r: 0.9, o: 0.5 },
    { cx: 495, cy: 96, r: 1.3, o: 0.4 },
    { cx: 640, cy: 62, r: 1.0, o: 0.55 },
    { cx: 790, cy: 132, r: 1.5, o: 0.35 },
    { cx: 930, cy: 48, r: 1.1, o: 0.5 },
    { cx: 1085, cy: 108, r: 1.2, o: 0.42 },
    { cx: 1240, cy: 70, r: 1.4, o: 0.38 },
    { cx: 1365, cy: 145, r: 1.0, o: 0.48 },
    { cx: 155, cy: 230, r: 1.0, o: 0.3 },
    { cx: 410, cy: 265, r: 1.2, o: 0.28 },
    { cx: 880, cy: 240, r: 1.1, o: 0.32 },
    { cx: 1190, cy: 255, r: 1.3, o: 0.3 },
  ];

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Subtle ignition horizon ambient radial */}
      <div className="animate-ignition-glow absolute -top-40 right-[-10%] h-[420px] w-[520px] rounded-full bg-orange-500/10 blur-[120px] dark:bg-orange-500/14" />
      <div className="absolute -bottom-48 left-[-10%] h-[380px] w-[460px] rounded-full bg-sky-500/6 blur-[120px] dark:bg-sky-500/8" />

      {/* Drifting Starfield + Sweeping Orbital Trajectory Arc */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMin slice"
        className="h-[420px] w-full opacity-55 dark:opacity-85"
      >
        <defs>
          <linearGradient id="orbitalArcStroke" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f97316" stopOpacity="0" />
            <stop offset="38%" stopColor="#f97316" stopOpacity="0.28" />
            <stop offset="72%" stopColor="#38bdf8" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </linearGradient>
          <path
            id="issOrbitArc"
            d="M -40 310 Q 520 55 1480 120"
          />
        </defs>

        <g className="animate-star-drift hidden dark:block">
          {stars.map((s, idx) => (
            <circle
              key={idx}
              cx={s.cx}
              cy={s.cy}
              r={s.r}
              fill="#e2e8f0"
              opacity={s.o}
            />
          ))}
        </g>

        {/* Translucent orbital trajectory arc */}
        <use
          href="#issOrbitArc"
          fill="none"
          stroke="url(#orbitalArcStroke)"
          strokeWidth="1.25"
          strokeDasharray="6 8"
        />

        {/* Gliding satellite / ISS glint */}
        <g>
          <circle r="3" fill="#38bdf8" opacity="0.9">
            <animateMotion
              dur="26s"
              repeatCount="indefinite"
              path="M -40 310 Q 520 55 1480 120"
            />
          </circle>
          <circle r="8" fill="#38bdf8" opacity="0.22">
            <animateMotion
              dur="26s"
              repeatCount="indefinite"
              path="M -40 310 Q 520 55 1480 120"
            />
          </circle>
        </g>
      </svg>
    </div>
  );
}
