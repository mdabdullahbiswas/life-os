import { useEffect, useState } from "react";
import type { FluentName } from "../icons/fluent";

export type Period = "dawn" | "morning" | "noon" | "afternoon" | "evening" | "night";

export const PERIODS: Period[] = ["dawn", "morning", "noon", "afternoon", "evening", "night"];

export function periodOf(d: Date): Period {
  const h = d.getHours();
  if (h >= 4 && h < 6) return "dawn";
  if (h >= 6 && h < 11) return "morning";
  if (h >= 11 && h < 15) return "noon";
  if (h >= 15 && h < 17) return "afternoon";
  if (h >= 17 && h < 19) return "evening";
  return "night";
}

export const greetingBn: Record<Period, string> = {
  dawn: "শুভ ভোর",
  morning: "শুভ সকাল",
  noon: "শুভ দুপুর",
  afternoon: "শুভ বিকাল",
  evening: "শুভ সন্ধ্যা",
  night: "শুভ রাত্রি",
};

export const periodIcon: Record<Period, FluentName> = {
  dawn: "sunrise",
  morning: "sun",
  noon: "sun",
  afternoon: "sun_behind_cloud",
  evening: "sunset",
  night: "crescent_moon",
};

// Adds ?period=night to the address to preview any sky (handy for checking colours).
export function periodOverride(): Period | null {
  const q = new URLSearchParams(window.location.search).get("period");
  return PERIODS.includes(q as Period) ? (q as Period) : null;
}

export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
