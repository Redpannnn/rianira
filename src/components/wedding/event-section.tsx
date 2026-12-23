"use client";

import Image from "next/image";
import { IMAGES, MEDIA } from "@/lib/wedding-config";

/**
 * Revisi: semua teks & tombol maps di slide Detail Acara dihapus.
 * Sekarang isinya cuma gambar EVENT.jpg (1080x1920) yang tampil full-bleed
 * tanpa terpotong (mempertahankan rasio asli).
 */
export function EventSection() {
  return (
    <section
      id="event"
      aria-label="Detail acara"
      className="relative flex w-full flex-col items-center overflow-hidden py-0"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${IMAGES.pattern})` }}
      />

      <div className="relative z-10 w-full">
        <Image
          src={MEDIA.event}
          alt="Detail acara pernikahan Ira & Rian: Akad Nikah dan Resepsi, Senin 11 Januari 2027, di kediaman mempelai wanita, Ciruas, Serang-Banten"
          width={1080}
          height={1920}
          sizes="100vw"
          className="block h-auto w-full object-contain"
        />
      </div>
    </section>
  );
}
