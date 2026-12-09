// Sample Tintit counts for the Console's fixture mode (NEXT_PUBLIC_CONSOLE_DATA=fixtures).

import type { TintitStats } from "./org-contract";

export function tintitStats(): TintitStats {
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 10, 10 + i));
    const active = Math.round(40 + i * 6 + (i % 7 === 5 ? -12 : 0));
    return {
      day: d.toISOString().slice(0, 10),
      installs: 2 + (i % 5) + Math.floor(i / 4),
      updates: i === 22 ? 140 : 0,
      active,
      siteViews: 60 + ((i * 37) % 50),
      downloads: 4 + (i % 6),
      tries: 1 + (i % 3),
    };
  });
  return {
    days,
    themes: [
      { key: "midnight", n: 610 }, { key: "arctic", n: 402 }, { key: "neon", n: 288 }, { key: "sakura", n: 190 },
      { key: "off", n: 75 }, { key: "custom", n: 41 }, { key: "paper", n: 22 },
    ],
    browsers: [{ key: "chrome", n: 1310 }, { key: "firefox", n: 210 }, { key: "edge", n: 108 }],
    versions: [{ key: "0.2.0", n: 1490 }, { key: "0.1.1", n: 138 }],
    tries: [{ key: "neon", n: 31 }, { key: "arctic", n: 22 }, { key: "sakura", n: 12 }],
    gallery: { approved: 6, pending: 2, installs: 154 },
  };
}
