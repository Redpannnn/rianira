"use client";

import Image from "next/image";
import { IMAGES } from "@/lib/wedding-config";
import { Countdown } from "./countdown";
import { Reveal } from "./reveal";

export function CountdownSection() {
  return (
    <section
      id="countdown"
      aria-label="Countdown menuju hari pernikahan"
      className="relative flex min-h-svh flex-col items-center overflow-x-clip pt-14 sm:pt-16"
    >
      {/* Wallpaper */}
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${IMAGES.pattern})` }}
      />

      {/* Corner ornaments (kiri & kanan di-mirror lewat wrapper terpisah) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[5]">
        <div className="absolute right-0 top-0 -translate-y-[14%]">
          <Image
            src={IMAGES.corner}
            alt=""
            width={957}
            height={2202}
            priority
            className="h-[72vh] max-h-[900px] w-auto sm:h-[86vh]"
          />
        </div>
        <div className="absolute left-0 top-0 -translate-y-[14%] -scale-x-100">
          <Image
            src={IMAGES.corner}
            alt=""
            width={957}
            height={2202}
            priority
            className="h-[72vh] max-h-[900px] w-auto sm:h-[86vh]"
          />
        </div>
      </div>

      {/* Konten utama */}
      <div className="relative z-20 flex w-full flex-1 flex-col items-center px-6">
        <Reveal className="mt-8 w-[66%] max-w-[473px] sm:mt-12">
          <div className="relative">
            <Image
              src={IMAGES.countdownArt}
              alt="Ilustrasi mempelai"
              width={1228}
              height={1520}
              priority
              className="h-auto w-full drop-shadow-2xl"
            />
            <Image
              src={IMAGES.flowerOverlay}
              alt=""
              aria-hidden
              width={400}
              height={400}
              unoptimized
              className="pointer-events-none absolute -bottom-[22%] left-1/2 z-10 w-[120%] max-w-none -translate-x-1/2"
            />
          </div>
        </Reveal>

        <Reveal
          delay={0.15}
          className="mt-auto flex w-full flex-col items-center pt-24 sm:translate-y-8 sm:pt-36"
        >
          <p className="font-elegant text-xs uppercase tracking-[0.4em] text-[#6b4e37] sm:text-sm">
            Menuju Hari Bahagia
          </p>
          <div className="mt-4 flex w-full justify-center">
            <Countdown />
          </div>
        </Reveal>
      </div>

      {/* House trim bawah dengan fade mask */}
      <Reveal delay={0.2} className="relative z-10 -mt-10 w-full sm:-mt-16">
        <Image
          src={IMAGES.bottomDeco}
          alt=""
          aria-hidden
          width={1492}
          height={1060}
          className="h-auto w-full"
          style={{
            maskImage: "linear-gradient(to bottom, black 80%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 80%, transparent 100%)",
          }}
        />
      </Reveal>

      {/* Coin ornaments menjorok ke section berikutnya */}
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 z-30 w-16 translate-y-1/2 sm:w-24"
      >
        <div className="-scale-x-100">
          <Image
            src={IMAGES.coin}
            alt=""
            width={348}
            height={819}
            className="h-auto w-full"
          />
        </div>
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-0 z-30 w-16 translate-y-1/2 sm:w-24"
      >
        <Image
          src={IMAGES.coin}
          alt=""
          width={348}
          height={819}
          className="h-auto w-full"
        />
      </div>
    </section>
  );
}
