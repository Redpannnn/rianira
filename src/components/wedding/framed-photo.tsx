import Image from "next/image";
import { IMAGES } from "@/lib/wedding-config";

export function FramedPhoto({ src, alt }: { src: string; alt: string }) {
  return (
    // revisi: gedein ~25% (240→300px, sm 288→360px)
    <div className="relative aspect-[1492/1926] w-[300px] sm:w-[360px]">
      {/* photo sits behind the frame, sized to fully cover the oval opening */}
      <div className="absolute inset-x-[20%] bottom-[17%] top-[25%] overflow-hidden">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 640px) 300px, 360px"
          className="object-cover"
        />
      </div>
      <Image
        src={IMAGES.frame}
        alt=""
        aria-hidden
        fill
        sizes="(max-width: 640px) 300px, 360px"
        className="pointer-events-none select-none object-contain drop-shadow-xl"
      />
    </div>
  );
}
