"use client";

import Image from "next/image";
import { useState } from "react";
import { MEDIA } from "@/lib/wedding-config";

const CLOSING_PRIMARY =
  MEDIA.closing ??
  "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/CLOSING.jpg";
const CLOSING_FALLBACK =
  "https://cdn.jsdelivr.net/gh/Redpannnn/aset-memoraa@main/IRA-RIAN/CLOSING.jpg";

/**
 * Revisi: seluruh teks penutup dihapus; slide terakhir menampilkan
 * gambar CLOSING.jpg dari aset remote IRA-RIAN.
 */
export function ClosingSection() {
  const [src, setSrc] = useState(CLOSING_PRIMARY);

  return (
    <section
      id="closing"
      aria-label="Penutup dan ucapan terima kasih"
      className="relative flex w-full flex-col items-center overflow-hidden bg-[#4a3626]"
    >
      <div className="relative z-10 w-full">
        <Image
          src={src}
          alt="Penutup dan ucapan terima kasih pernikahan Ira & Rian"
          width={1080}
          height={1920}
          sizes="100vw"
          onError={() => {
            if (src !== CLOSING_FALLBACK) {
              setSrc(CLOSING_FALLBACK);
            }
          }}
          className="block h-auto w-full object-contain"
        />
      </div>
    </section>
  );
}
