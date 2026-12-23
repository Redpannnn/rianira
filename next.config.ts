import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Aset slide (galeri, event, story) diambil dari repo remote
  // — wajib didaftarkan biar next/image mau mengoptimalkannya.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
        pathname: "/Redpannnn/aset-memoraa/**",
      },
    ],
    // Optimasi gambar bawaan Next.js memakai `sharp` (native module),
    // yang tidak tersedia di runtime Edge (Cloudflare Pages Functions).
    // Set unoptimized supaya <Image> merender <img> biasa — gambar tetap
    // tampil normal langsung dari raw.githubusercontent.com.
    unoptimized: true,
  },
};

export default nextConfig;
