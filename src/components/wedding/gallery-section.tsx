"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GALLERY, IMAGES } from "@/lib/wedding-config";
import { Reveal } from "./reveal";

export function GallerySection() {
  const [selected, setSelected] = useState(0);
  const total = GALLERY.length;

  const handlePrev = useCallback(() => {
    setSelected((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleNext = useCallback(() => {
    setSelected((prev) => (prev + 1) % total);
  }, [total]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  return (
    <section
      id="gallery"
      aria-label="Galeri foto"
      className="relative flex min-h-svh flex-col items-center overflow-hidden px-6 py-16 sm:py-24"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${IMAGES.pattern})` }}
      />

      {/*
        taburan kelopak bunga — di ATAS wallpaper/pattern (z-[1])
        tapi di BAWAH gambar gallery (konten z-10)
      */}
      <Image
        src={IMAGES.galleryPetals}
        alt=""
        aria-hidden
        fill
        sizes="100vw"
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full object-cover"
      />

      <div
        onKeyDown={handleKeyDown}
        className="relative z-10 flex w-full max-w-md flex-col items-center"
      >
        <Reveal>
          <h2 className="font-script text-4xl text-[#5d4230] sm:text-5xl">
            Our Gallery
          </h2>
        </Reveal>

        {/* Preview besar + tombol panah kiri/kanan */}
        <Reveal delay={0.1} className="mt-8 w-full">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border-4 border-[#f8f0e1] shadow-xl ring-1 ring-[#caa870]/70">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={GALLERY[selected].src}
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute inset-0"
              >
                <Image
                  src={GALLERY[selected].src}
                  alt={GALLERY[selected].alt}
                  fill
                  sizes="(max-width: 640px) 90vw, 448px"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Foto sebelumnya"
                  className="absolute left-3 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#caa870]/60 bg-[#f8f0e1]/90 text-[#5d4230] shadow-md backdrop-blur-sm transition hover:scale-105 hover:bg-[#5d4230] hover:text-[#f6ecd9] active:scale-95"
                >
                  <ChevronLeft className="size-5" aria-hidden />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Foto berikutnya"
                  className="absolute right-3 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#caa870]/60 bg-[#f8f0e1]/90 text-[#5d4230] shadow-md backdrop-blur-sm transition hover:scale-105 hover:bg-[#5d4230] hover:text-[#f6ecd9] active:scale-95"
                >
                  <ChevronRight className="size-5" aria-hidden />
                </button>
              </>
            )}

            <span className="pointer-events-none absolute bottom-3 right-3 z-20 rounded-full bg-[#5d4230]/80 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[#f6ecd9] backdrop-blur-sm">
              {selected + 1} / {total}
            </span>
          </div>
        </Reveal>

        {/* Thumbnail kecil: satu baris horizontal */}
        <Reveal delay={0.15} className="mt-4 w-full">
          <div
            role="tablist"
            aria-label="Pilih foto"
            className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {GALLERY.map((g, i) => (
              <button
                key={g.src}
                type="button"
                role="tab"
                aria-selected={selected === i}
                aria-label={`Tampilkan foto ${i + 1}`}
                onClick={() => setSelected(i)}
                className={`relative size-14 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-200 sm:size-16 ${
                  selected === i
                    ? "border-[#8a6a4b] opacity-100 shadow-md"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={g.src}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
