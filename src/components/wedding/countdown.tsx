"use client";

import { useEffect, useState } from "react";
import { WEDDING } from "@/lib/wedding-config";

const pad = (n: number, len = 2) => String(Math.max(0, n)).padStart(len, "0");

export function Countdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setNow(Date.now()));
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, []);

  const target = new Date(WEDDING.targetISO).getTime();
  const diff = now === null ? 0 : Math.max(0, target - now);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  const items = [
    { value: pad(days, 3), label: "Hari" },
    { value: pad(hours), label: "Jam" },
    { value: pad(minutes), label: "Menit" },
    { value: pad(seconds), label: "Detik" },
  ];

  return (
    // revisi: desktop digedein ~50% (270→405px, angka 21→32px,
    // label 8→12px) — mobile tetap ukuran semula
    <div
      className="grid w-full max-w-[270px] grid-cols-4 gap-1.5 sm:max-w-[405px] sm:gap-3"
      role="timer"
      aria-label="Countdown menuju hari pernikahan"
    >
      {items.map((it) => (
        <div
          key={it.label}
          className="rounded-xl border border-[#caa870]/80 bg-[#5d4230]/90 px-1 py-1.5 text-center shadow-md backdrop-blur-sm sm:rounded-2xl sm:px-1.5 sm:py-3"
        >
          <div className="font-elegant text-sm font-semibold tabular-nums text-[#f6ecd9] sm:text-[32px]">
            {now === null ? "00" : it.value}
          </div>
          <div className="mt-1 text-[7px] uppercase tracking-[0.25em] text-[#e4c891] sm:text-xs">
            {it.label}
          </div>
        </div>
      ))}
    </div>
  );
}
