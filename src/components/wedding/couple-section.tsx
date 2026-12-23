"use client";

import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { IMAGES, WEDDING } from "@/lib/wedding-config";

export function CoupleSection() {
  const scrollToDetails = () => {
    document.getElementById("countdown")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="couple"
      aria-label="Nama mempelai"
      className="relative flex h-svh flex-col items-center overflow-hidden"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${IMAGES.cover})` }}
      />

      {/*
        Nama mempelai: ukuran & posisi disamain persis dengan tulisan
        di section 1 (cover) — phone 47px, desktop 65px (ikutan revisi
        terakhir cover), anchored bottom-[35vh] / md:bottom-[31vh],
        plus halo krem papercut yang sama biar konsisten
      */}
      <div
        className="absolute inset-x-0 bottom-[35vh] z-10 flex flex-col items-center px-6 text-center md:bottom-[31vh]"
        style={{
          textShadow:
            "0 0 4px rgba(248,240,225,1), 0 0 9px rgba(248,240,225,1), 0 0 16px rgba(248,240,225,0.92), 0 0 26px rgba(248,240,225,0.7)",
        }}
      >
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="font-script text-[47px] leading-tight text-[#5d4230] sm:text-[58px] md:text-[65px]"
        >
          {WEDDING.brideShort}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="my-1 font-script text-[24px] text-[#8a6a4b] sm:text-[29px] md:text-[25px]"
        >
          &amp;
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.45, ease: "easeOut" }}
          className="font-script text-[47px] leading-tight text-[#5d4230] sm:text-[58px] md:text-[65px]"
        >
          {WEDDING.groomShort}
        </motion.h2>
      </div>

      <button
        type="button"
        onClick={scrollToDetails}
        aria-label="Gulir ke bawah"
        className="absolute bottom-6 left-1/2 z-10 -translate-x-1/2 rounded-full p-2 text-[#6b4e37]/80 transition-colors hover:text-[#5d4230]"
      >
        <ChevronDown className="size-6 animate-bounce sm:size-7" aria-hidden />
      </button>
    </section>
  );
}
