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
    // yang TIDAK bisa jalan di Cloudflare Workers. Set unoptimized supaya
    // <Image> merender <img> biasa — gambar tetap tampil normal
    // langsung dari raw.githubusercontent.com.
    unoptimized: true,
  },
  // Driver libsql versi node punya native binding — jangan di-bundle,
  // cukup di-require langsung dari node_modules saat LOCAL DEV saja.
  // Di Cloudflare production pakai @libsql/client/web (pure fetch).
  serverExternalPackages: ["@libsql/client"],
};

export default nextConfig;
