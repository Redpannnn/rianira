import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

/*
  PENTING (fix deploy Vercel):
  next/font/google diganti dengan <link> Google Fonts biasa.
  next/font/google butuh fetch ke fonts.googleapis.com SAAT BUILD —
  di Turbopack (Next 16) ini sering gagal dengan error
  "next/font/google queries have exactly one entry" → build error 40x.
  Dengan <link>, font di-download browser tamu saat runtime,
  build jadi 100% tidak tergantung jaringan Google Fonts.
  Variabel CSS-nya didefinisikan manual di src/app/globals.css.
*/

export const metadata: Metadata = {
  title: "The Wedding of Ira & Rian | 11 Januari 2027",
  description:
    "Undangan pernikahan Ira & Rian — Senin, 11 Januari 2027. Kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu.",
  openGraph: {
    title: "The Wedding of Ira & Rian",
    description:
      "Kami mengundang Bapak/Ibu/Saudara/i untuk hadir di hari bahagia kami — Senin, 11 Januari 2027.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600;1,700&family=Geist:wght@100..900&family=Geist+Mono:wght@100..900&family=Great+Vibes&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#efe6d6] text-foreground">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
