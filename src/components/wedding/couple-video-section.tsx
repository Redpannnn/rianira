"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { IMAGES, MEDIA, WEDDING } from "@/lib/wedding-config";

/**
 * Revisi: aset slide couple/countdown/mempelai diganti ke MIX.webp
 * (sebelumnya COUPLEP2.mp4), sehingga dirender dengan komponen gambar
 * agar konsisten di semua browser.
 */

// Koordinat overlay countdown (sesuaikan bila dimensi MIX.webp berbeda dari 1080x7680)
const BOX_TOP_PCT = 40.5599;
const BOX_AREA_H_PCT = 1.1068;
const BOX_W_PCT = 12.037;
const BOX_LEFTS_PCT = [19.0741, 35.6481, 52.3148, 68.8889];

const pad = (n: number, len = 2) => String(Math.max(0, n)).padStart(len, "0");

export function CoupleVideoSection() {
  const [now, setNow] = useState<number | null>(null);

  // Tick countdown 1x per detik (null dulu biar SSR & client sama)
  useEffect(() => {
    const raf = requestAnimationFrame(() => setNow(Date.now()));
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, []);

  const target = new Date(WEDDING.targetISO).getTime(); // 11 Januari 2027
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
    <section
      id="couple"
      aria-label="Mempelai, countdown, dan detail mempelai"
      className="relative flex flex-col items-center overflow-hidden"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${IMAGES.pattern})` }}
      />

      {/* Wrapper gambar + overlay countdown (posisi % relatif ke gambar) */}
      <div className="relative z-10 w-full max-w-md">
        <Image
          src={MEDIA.coupleVideo}
          alt="Mempelai, countdown, dan detail mempelai Ira & Rian"
          width={1080}
          height={7680}
          sizes="(max-width: 640px) 100vw, 448px"
          unoptimized
          className="relative block h-auto w-full"
        />

        {/* Angka countdown live — nempel di area kosong kotak gambar */}
        <div
          role="timer"
          aria-label="Countdown menuju hari pernikahan, 11 Januari 2027"
        >
          {items.map((it, i) => (
            <span
              key={it.label}
              className="pointer-events-none absolute z-20 flex items-center justify-center font-elegant font-semibold text-[#f6ecd9]"
              style={{
                left: `${BOX_LEFTS_PCT[i]}%`,
                top: `${BOX_TOP_PCT}%`,
                width: `${BOX_W_PCT}%`,
                height: `${BOX_AREA_H_PCT}%`,
                fontSize: "min(7.04vw, 31.5px)",
                lineHeight: 1,
                fontVariantNumeric: "tabular-nums",
                textShadow: "0 1px 2px rgba(43,30,18,0.45)",
              }}
            >
              {now === null ? (i === 0 ? "000" : "00") : it.value}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
