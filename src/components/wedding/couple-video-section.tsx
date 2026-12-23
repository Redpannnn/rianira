"use client";

import { useEffect, useRef, useState } from "react";
import { IMAGES, MEDIA, WEDDING } from "@/lib/wedding-config";

/**
 * Revisi: slide couple (nama mempelai), countdown, dan detail mempelai
 * digabung jadi SATU slide berupa video (1080 lebar, 4 scene vertikal —
 * nama, countdown, bride & groom) — video terbaru: COUPLEP2.mp4.
 *
 * Video ditampilkan penuh (tinggi mengikuti rasio, ~3.2 layar di HP),
 * autoplay + muted + loop biar jalan otomatis seperti slide animasi.
 * Background pattern di belakangnya nutupin area kosong di desktop,
 * karena videonya dibatasi max-w-md biar proporsinya tetap pas.
 *
 * Revisi 2: kotak countdown di scene 2 video masih kosong (hanya label
 * Hari / Jam / Menit / Detik yang nempel di bagian bawah kotak). Di atas
 * kotak-kotak itu dipasang overlay angka countdown LIVE yang menghitung
 * mundur ke 11 Januari 2027 (WEDDING.targetISO), ukuran & posisinya
 * mengikuti koordinat kotak di video dalam satuan persen, jadi tetap
 * nempel pas di semua ukuran layar.
 *
 * Revisi 3 (COUPLEP2.mp4): video baru 1080x7680 (dulu 1080x5760, 3 scene
 * → sekarang 4 scene x 1920). Kotak countdown tetap di koordinat pixel
 * yang sama (x 206–874, y 3115–3244), tapi karena kanvas video lebih
 * tinggi, PERSEN posisinya berubah: top 54.13% → 40.56%. Konstanta di
 * bawah sudah diukur ulang dari COUPLEP2.mp4.
 */

// Hasil pengukuran kotak countdown di dalam video COUPLEP2.mp4
// (resolusi asli 1080x7680):
// - baris kotak : x 206–874, y 3115–3244 (tinggi kotak 130px)
// - label video ("Hari" dst) berada di y ±3203–3222 → area kosong untuk
//   angka ada di y 3115–3200 (bagian atas kotak, tepat di atas label)
const BOX_TOP_PCT = 40.5599; // 3115 / 7680
const BOX_AREA_H_PCT = 1.1068; // (3200 - 3115) / 7680 — berhenti tepat di atas label
const BOX_W_PCT = 12.037; // 130 / 1080
const BOX_LEFTS_PCT = [19.0741, 35.6481, 52.3148, 68.8889]; // kotak 1–4 / 1080

const pad = (n: number, len = 2) => String(Math.max(0, n)).padStart(len, "0");

export function CoupleVideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState<number | null>(null);

  // Safeguard autoplay: beberapa browser menahan autoplay kalau atribut
  // `muted` belum ke-set sebagai property saat video siap.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    const tryPlay = video.play();
    if (tryPlay) tryPlay.catch(() => {});
  }, []);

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
  const minutes = Math.floor((diff % 60_000) / 60_000);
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

      {/* Wrapper video + overlay countdown (posisi % relatif ke video) */}
      <div className="relative z-10 w-full max-w-md">
        {/*
          FIX GALLERY FLASH: dimensi video terverifikasi 1080x7680 (ffprobe).
          Tanpa aspect-ratio eksplisit, sebelum metadata video datang kotaknya
          cuma setinggi default (~150px) — section gallery di bawahnya naik
          mengisi viewport, jadi pas "Open Invitation" diklik yang kelihatan
          gallery dulu, baru video. Dengan aspect-ratio eksplisit, tinggi penuh
          video sudah dipesan sejak awal → layout tidak pernah geser, dan
          posisi % overlay countdown tetap pas.
        */}
        <video
          ref={videoRef}
          className="relative block h-auto w-full"
          style={{ aspectRatio: "1080 / 7680" }}
          src={MEDIA.coupleVideo}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          controlsList="nodownload"
        />

        {/* Angka countdown live — nempel di area kosong kotak video,
            tepat di atas label Hari / Jam / Menit / Detik */}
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
