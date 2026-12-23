import { NextResponse } from "next/server";

/**
 * DIAGNOSA DATABASE — /api/db-check
 *
 * Buka <domain>/api/db-check di browser.
 *
 * Route ini TIDAK dipakai aplikasi — fungsinya cuma buat ngediagnose
 * kenapa koneksi ke Turso ditolak (mis. "SERVER_ERROR: Server returned
 * HTTP status 400"). Klien @libsql/client menyembunyikan isi jawaban
 * server, padahal di situ tertulis penyebab sebenarnya (token salah,
 * database ke-pause, URL salah, dsb). Route ini manggil endpoint HTTP
 * Turso langsung dan nampilin status + isi jawabannya mentah,
 * plus interpretasi bahasa Indonesia.
 *
 * Keamanan: token TIDAK pernah ditampilkan (cuma status terisi/panjangnya).
 * Setelah masalah beres, route ini boleh dihapus tanpa efek apa pun.
 */

// Wajib untuk Cloudflare Pages (next-on-pages): route dinamis harus edge.
export const runtime = "edge";

export const dynamic = "force-dynamic";

function maskHost(raw: string): string {
  // libsql://nama-db-org.turso.io → tampilkan apa adanya (host bukan rahasia,
  // dan justru perlu terlihat biar salah ketik langsung ketahuan).
  return raw;
}

export async function GET() {
  const raw = (process.env.DATABASE_URL ?? "").trim();
  const token = (process.env.DATABASE_AUTH_TOKEN ?? "").trim();

  const report: Record<string, unknown> = {
    waktu: new Date().toISOString(),
    env: {
      DATABASE_URL_terbaca: raw ? true : false,
      DATABASE_URL_nilai: raw ? maskHost(raw) : "(kosong / tidak terbaca di function ini)",
      DATABASE_AUTH_TOKEN_terisi: token ? true : false,
      DATABASE_AUTH_TOKEN_panjang: token ? token.length : 0,
      DATABASE_AUTH_TOKEN_awalan: token ? token.slice(0, 4) : "(kosong)",
    },
  };

  if (!raw) {
    return NextResponse.json(
      {
        ...report,
        kesimpulan:
          "DATABASE_URL tidak terbaca di function ini. Env baru tidak berlaku untuk deployment lama — tambahkan env di Vercel (All Environments) lalu Redeploy, dan pastikan commit terbaru sudah terdeploy.",
      },
      { status: 200 }
    );
  }

  if (raw.startsWith("file:")) {
    return NextResponse.json(
      {
        ...report,
        kesimpulan:
          "DATABASE_URL masih file: (SQLite lokal). Filesystem Vercel read-only — wajib pakai Turso: libsql://... + DATABASE_AUTH_TOKEN, lalu Redeploy.",
      },
      { status: 200 }
    );
  }

  // libsql://host → https://host ; http/https dipakai apa adanya
  const base = raw
    .replace(/^libsql:\/\//, "https://")
    .replace(/\/+$/, "");

  report.endpoint_yang_dites = base;

  const timeout = (ms: number) => {
    const c = new AbortController();
    setTimeout(() => c.abort(), ms);
    return c.signal;
  };

  // 1) /version — endpoint health ringan
  try {
    const r = await fetch(`${base}/version`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal: timeout(10000),
    });
    const bodyText = (await r.text()).slice(0, 300);
    report.health_version = { status: r.status, isi: bodyText || "(kosong)" };
  } catch (e) {
    report.health_version = {
      error: e instanceof Error ? e.message : String(e),
      arti: "Host gak bisa dihubungi (DNS/network) — kemungkinan URL salah ketik.",
    };
  }

  // 2) /v2/pipeline — endpoint yang persis dipakai klien libsql
  try {
    const r = await fetch(`${base}/v2/pipeline`, {
      method: "POST",
      headers: {
        Authorization: token ? `Bearer ${token}` : "",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ requests: [] }),
      signal: timeout(10000),
    });
    const bodyText = (await r.text()).slice(0, 500);
    report.pipeline_v2 = { status: r.status, isi: bodyText || "(kosong)" };

    // Interpretasi otomatis
    const b = bodyText.toLowerCase();
    if (r.status === 200) {
      report.kesimpulan =
        "Kredensial & URL BENAR — server Turso menjawab 200. Kalau guest manager masih error, berarti deployment yang jalan belum pakai env ini: klik Redeploy di Vercel, pastiin commit terbaru (yang mengandung migrate.ts terbaru) sudah terdeploy.";
    } else if (r.status === 401 || r.status === 403) {
      report.kesimpulan =
        "TOKEN salah/expired/bukan milik database ini. Buat token baru: dashboard Turso → database → Connect/Token, atau CLI: turso db tokens create <nama-db> — lalu update DATABASE_AUTH_TOKEN di Vercel dan Redeploy.";
    } else if (r.status === 404) {
      report.kesimpulan =
        "Database gak ditemukan di URL itu. Cek lagi libsql URL-nya (dashboard Turso → database lu → Connect → libsql URL, atau CLI: turso db show <nama-db> --url). Hati-hati jangan sampai memakai URL dashboard/api.";
    } else if (r.status === 400 && b.includes("paused")) {
      report.kesimpulan =
        "Database Turso lu SEDANG PAUSE (fitur free tier: database yang lama gak dipakai di-pause otomatis). Resume: dashboard Turso → pilih database → tombol Resume, atau CLI: turso db resume <nama-db>. Setelah resume, coba lagi.";
    } else if (r.status === 400) {
      report.kesimpulan =
        "Server menolak request (400). Kalau isi jawabannya HTML/bukan JSON, hampir pasti DATABASE_URL bukan endpoint database (mis. URL dashboard Turso atau service lain). Ambil URL yang benar berformat libsql://nama-db-org.turso.io. Kalau isinya menyebut paused, resume database-nya.";
    } else {
      report.kesimpulan =
        "Server menjawab selain 200/400/401/404 — lihat isi jawaban di atas untuk petunjuk, atau kirim screenshot hasil halaman ini.";
    }
  } catch (e) {
    report.pipeline_v2 = {
      error: e instanceof Error ? e.message : String(e),
      arti: "Gak sampai ke server (network/DNS) — cek URL.",
    };
    report.kesimpulan =
      "Request bahkan gak sampai ke server. Kemungkinan DATABASE_URL salah ketik (cek domain) atau jaringan function terblokir.";
  }

  return NextResponse.json(report, { status: 200 });
}
