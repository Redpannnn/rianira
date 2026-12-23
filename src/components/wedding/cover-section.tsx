"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MEDIA } from "@/lib/wedding-config";

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: "easeOut" as const },
});

export function CoverSection({
  onOpen,
  guestName = "Tamu Undangan",
}: {
  onOpen: () => void;
  guestName?: string;
}) {
  return (
    <section
      id="cover"
      aria-label="Sampul undangan pernikahan"
      className="relative flex h-svh items-center justify-center overflow-hidden"
    >
      {/*
        Revisi: background sekarang OPENING.jpg (aset remote) yang sudah
        memuat semua tulisan — nama mempelai, tanggal, dan label
        "Kepada Yth." — jadi tidak ada teks HTML lain di cover.
      */}
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${MEDIA.opening})` }}
      />

      {/*
        Nama tamu — satu-satunya tulisan HTML di cover, duduk tepat di
        bawah label "Kepada Yth." yang sudah ada di gambar.
        Halo krem tetap dipakai biar nama kebaca di atas area rumah.
      */}
      <motion.p
        {...fade(0)}
        className="absolute inset-x-0 bottom-[30vh] z-10 px-6 text-center font-script text-[26px] leading-snug text-[#5d4230] sm:text-[30px] md:text-[28px]"
        style={{
          textShadow:
            "0 0 4px rgba(248,240,225,1), 0 0 9px rgba(248,240,225,1), 0 0 16px rgba(248,240,225,0.92), 0 0 26px rgba(248,240,225,0.7)",
        }}
      >
        {guestName}
      </motion.p>

      {/*
        Tombol Open Invitation — satu-satunya elemen interaktif di cover
        (posisi & animasi pulse sama seperti sebelumnya)
      */}
      <motion.div
        {...fade(0.3)}
        className="absolute inset-x-0 bottom-[18vh] z-10 flex scale-[0.575] justify-center"
      >
        <motion.div
          animate={{ scale: [1, 1.045, 1] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Button
            onClick={onOpen}
            size="lg"
            className="h-auto rounded-full border border-[#caa870] bg-[#5d4230] px-9 py-3 text-sm tracking-[0.18em] text-[#f6ecd9] shadow-xl transition-colors hover:bg-[#6d5039] sm:text-base"
          >
            Open Invitation
          </Button>
        </motion.div>
      </motion.div>
    </section>
  );
}
