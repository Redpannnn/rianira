"use client";

import Image from "next/image";
import { IMAGES, MEDIA } from "@/lib/wedding-config";

/**
 * Revisi: seluruh isi slide Our Story (judul, intro, timeline, kartu
 * cerita, divider tangan) dihapus. Sekarang isinya cuma gambar
 * OURSTORY.jpg (1080x1920) yang sudah memuat seluruh cerita.
 */
export function StorySection() {
  return (
    <section
      id="story"
      aria-label="Cerita kami"
      className="relative flex flex-col items-center overflow-hidden px-6 py-14 sm:py-20"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${IMAGES.pattern})` }}
      />

      <div className="relative z-10 w-full max-w-md">
        <Image
          src={MEDIA.ourStory}
          alt="Cerita kami: perjalanan Ira & Rian dari pertama bertemu tahun 2018 hingga menikah tahun 2027"
          width={1080}
          height={1920}
          className="h-auto w-full"
        />
      </div>
    </section>
  );
}
