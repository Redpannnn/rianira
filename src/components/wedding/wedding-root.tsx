"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { CoverSection } from "./cover-section";
import { CoupleVideoSection } from "./couple-video-section";
import { GallerySection } from "./gallery-section";
import { EventSection } from "./event-section";
import { RsvpSection } from "./rsvp-section";
import { ClosingSection } from "./closing-section";
import GuestManager from "./guest-manager";
import { MUSIC } from "@/lib/wedding-config";

/**
 * Router root:
 *   /           → undangan
 *   /?manage    → guest manager (daftar tamu + RSVP, tema cokelat/cream)
 *
 * Nama tamu di cover diisi lewat link /?to=<kode-tamu> (dibuat di
 * guest manager). Kode dicek ke database (Tabel Guest); kalau kode
 * tidak terdaftar, tampil apa adanya dari URL atau "Tamu Undangan".
 */
export function WeddingRoot() {
  const params = useSearchParams();

  // ── Mode guest manager (?manage di URL) ──
  if (params.get("manage") !== null) {
    return <GuestManager />;
  }

  return <Invitation />;
}

function Invitation() {
  const searchParams = useSearchParams();
  const code = (searchParams.get("to") ?? searchParams.get("nama") ?? "").trim();

  const [opened, setOpened] = useState(false);
  // Status lagu latar (buat ikon tombol toggle)
  const [playing, setPlaying] = useState(false);
  // Nama tamu hasil lookup (null = belum/belum perlu lookup)
  const [resolvedName, setResolvedName] = useState<string | null>(null);

  // Audio lagu latar — src di wedding-config.ts (MUSIC)
  const audioRef = useRef<HTMLAudioElement>(null);

  // Nama default: literal dari URL ?to=..., atau "Tamu Undangan"
  const literalName = code
    ? decodeURIComponent(code).replace(/\+/g, " ")
    : "Tamu Undangan";
  const guestName = resolvedName ?? literalName;

  // Resolusi nama tamu: /?to=<kode> → cek ke database.
  // Kalau kode tidak terdaftar → tetap pakai literal dari URL.
  useEffect(() => {
    if (!code) return;
    let alive = true;
    fetch(`/api/guests/lookup?code=${encodeURIComponent(code.toLowerCase())}`)
      .then((r) => r.json())
      .then((data: { name?: string | null }) => {
        if (alive) setResolvedName(data?.name ?? literalName);
      })
      .catch(() => {
        if (alive) setResolvedName(literalName);
      });
    return () => {
      alive = false;
    };
  }, [code, literalName]);

  // Always start at the cover on a fresh load (scroll restoration would
  // otherwise land mid-page while the invitation is still locked)
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, []);

  // Lock scrolling until the guest opens the invitation
  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [opened]);

  const handleOpen = useCallback(() => {
    setOpened(true);
    // Konten (mulai dari section couple) langsung jadi puncak halaman
    window.scrollTo(0, 0);

    // Autoplay lagu latar: dipanggil dari klik user (tombol Open Invitation),
    // jadi lolos kebijakan autoplay browser. Kalau gagal (misal file belum ada),
    // lagu diam saja — tamu bisa nyalakan lewat tombol musik di kanan atas.
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 1;
    audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  }, []);

  // Toggle musik manual (ikon kanan atas)
  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
    }
  }, []);

  return (
    <main className="flex min-h-screen flex-col bg-[#efe6d6]">
      {/*
        Lagu latar — tidak terlihat, hanya sumber audio.
        preload auto biar sudah siap saat tombol Open diklik.
      */}
      <audio
        ref={audioRef}
        src={MUSIC.url}
        loop
        preload="auto"
        className="hidden"
      />

      {/*
        Tombol toggle musik (hanya setelah undangan dibuka).
        Ikon berubah: Volume2 saat jalan, VolumeX saat mati.
      */}
      {opened && (
        <motion.button
          type="button"
          onClick={toggleMusic}
          aria-label={playing ? "Matikan lagu latar" : "Nyalakan lagu latar"}
          title={playing ? "Matikan lagu latar" : "Nyalakan lagu latar"}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.6 }}
          className="fixed right-4 top-4 z-40 flex size-11 items-center justify-center rounded-full border border-[#caa870]/80 bg-[#5d4230]/90 text-[#f6ecd9] shadow-lg backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
        >
          {playing ? (
            <Volume2 className="size-5" aria-hidden />
          ) : (
            <VolumeX className="size-5" aria-hidden />
          )}
        </motion.button>
      )}

      {/*
        Cover hanya tampil di awal (sebelum undangan dibuka).
        Setelah tombol Open Invitation diklik, overlay ini fade-out
        dan di-unmount permanen — jadi tidak muncul lagi walau di-scroll ke atas.
      */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            key="cover-overlay"
            className="fixed inset-0 z-50 bg-[#efe6d6]"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <CoverSection onOpen={handleOpen} guestName={guestName} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-1 flex-col" inert={!opened}>
        {/*
          Revisi: slide couple (nama), countdown, dan detail mempelai
          digabung jadi SATU slide video (COUPLEP2.mp4).
        */}
        <CoupleVideoSection />

        <GallerySection />
        <EventSection />
        <RsvpSection />

        {/*
          Revisi: slide penutup baru menggantikan footer lama —
          ucapan terima kasih atas kedatangan + nama mempelai.
        */}
        <ClosingSection />
      </div>
    </main>
  );
}
