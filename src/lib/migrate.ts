/**
 * ─────────────────────────────────────────────────────────────
 *  DATABASE LAYER — kompatibel Cloudflare Pages (next-on-pages)
 * ─────────────────────────────────────────────────────────────
 *
 *  Pakai @libsql/client/web langsung (BUKAN Prisma client).
 *  Client versi /web ini pure fetch (tanpa native binding), jadi
 *  jalan mulus di runtime Edge Cloudflare Pages, Vercel, dan Node.
 *
 *  SEMUA route API di project ini berjalan di runtime "edge"
 *  (wajib untuk adapter next-on-pages), jadi:
 *   • Hanya url remote (libsql:// / https://) yang didukung.
 *   • Fallback SQLite lokal (file:) SUDAH TIDAK ADA — file: tidak
 *     didukung client /web dan filesystem edge tidak bisa menulis.
 *   • Konsekuensi: local dev (`next dev`) juga butuh kredensial
 *     Turso — isi file .env.local dengan DATABASE_URL +
 *     DATABASE_AUTH_TOKEN sebelum `bun run dev`.
 *
 *  Tabel dibuat otomatis (CREATE TABLE IF NOT EXISTS) tiap kali
 *  ensureTables dipanggil di awal route handler — self-healing,
 *  nggak perlu jalankan migrasi manual, langsung aman dideploy.
 */
import { createClient, type Client } from "@libsql/client/web";

/** Deteksi: kode ini jalan di Cloudflare (Pages Functions / Workers)? */
function isCloudflareRuntime(): boolean {
  return (
    typeof navigator !== "undefined" &&
    navigator.userAgent === "Cloudflare-Workers"
  );
}

const MSG_ENV_KOSONG_CLOUDFLARE =
  "DATABASE_URL belum terbaca di deployment ini (env kosong). " +
  "1) Di Cloudflare Pages: Settings → Environment variables → tambahkan " +
  "DATABASE_URL (libsql://... dari Turso) dan DATABASE_AUTH_TOKEN untuk " +
  "Production DAN Preview, lalu klik Retry deployment / deploy ulang. " +
  "Env baru TIDAK berlaku untuk deployment lama — selalu redeploy setelah " +
  "nambah/mengubah env.";

const MSG_ENV_KOSONG_LOCAL =
  "DATABASE_URL belum terbaca saat local dev. Karena semua route API " +
  "memakai runtime edge, SQLite lokal (file:) tidak lagi didukung — " +
  "buat file .env.local di root project berisi DATABASE_URL " +
  "(libsql://... dari Turso) dan DATABASE_AUTH_TOKEN, lalu restart " +
  "`bun run dev`.";

const MSG_FILE_TIDAK_DIDUKUNG =
  "DATABASE_URL memakai file: (SQLite lokal) — tidak didukung di runtime " +
  "edge (Cloudflare Pages) dan tidak didukung @libsql/client/web. Pakai " +
  "Turso: DATABASE_URL = libsql://... + DATABASE_AUTH_TOKEN.";

function resolveDbUrl(): { url: string; authToken?: string } {
  const raw = (process.env.DATABASE_URL ?? "").trim();
  const valid =
    raw &&
    raw !== "undefined" &&
    raw !== "null" &&
    (raw.startsWith("libsql:") ||
      raw.startsWith("http:") ||
      raw.startsWith("https:") ||
      raw.startsWith("file:"));

  if (valid) {
    // Remote Turso / libsql server — jalur utama, satu-satunya yang didukung.
    if (
      raw.startsWith("libsql:") ||
      raw.startsWith("http:") ||
      raw.startsWith("https:")
    ) {
      return { url: raw, authToken: process.env.DATABASE_AUTH_TOKEN };
    }
    // file: — tidak didukung di edge (lokal maupun serverless).
    throw new Error(MSG_FILE_TIDAK_DIDUKUNG);
  }

  // Env kosong/invalid — pesan berbeda antara deployment dan local dev.
  if (isCloudflareRuntime() || process.env.VERCEL) {
    throw new Error(MSG_ENV_KOSONG_CLOUDFLARE);
  }
  throw new Error(MSG_ENV_KOSONG_LOCAL);
}

const globalForLibsql = globalThis as unknown as {
  __weddingLibsqlClient?: Client;
};

/** Singleton @libsql/client/web — sinkron, aman untuk Turso & Pages edge. */
export function getClient(): Client {
  if (globalForLibsql.__weddingLibsqlClient) {
    return globalForLibsql.__weddingLibsqlClient;
  }
  const { url, authToken } = resolveDbUrl();
  const isRemote = !url.startsWith("file:");
  console.log(
    "[db] Using",
    isRemote ? "Turso/libsql (remote)" : "SQLite (local file)",
    url.replace(/:\/\/[^@]*/, "://***")
  );
  const client = createClient({ url, authToken });
  globalForLibsql.__weddingLibsqlClient = client;
  return client;
}

/** Cuid-like id generator. */
export function genId(): string {
  return (
    "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
  );
}

/**
 * Pastikan tabel Guest & Rsvp sudah ada (idempotent, self-healing).
 * Dipanggil di awal tiap route handler.
 */
export async function ensureTables(client: Client): Promise<void> {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS "Rsvp" (
      "id"         TEXT NOT NULL PRIMARY KEY,
      "name"       TEXT NOT NULL,
      "attendance" TEXT NOT NULL,
      "count"      INTEGER NOT NULL DEFAULT 1,
      "message"    TEXT,
      "createdAt"  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await client.execute(`
    CREATE TABLE IF NOT EXISTS "Guest" (
      "id"        TEXT NOT NULL PRIMARY KEY,
      "code"      TEXT NOT NULL,
      "name"      TEXT NOT NULL,
      "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await client.execute(
    `CREATE UNIQUE INDEX IF NOT EXISTS "Guest_code_key" ON "Guest"("code")`
  );
}

/** Bikin kode unik dari nama tamu (slug sederhana). */
export function slugifyName(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "") || "tamu"
  );
}

/** Pastikan kode tamu unik — kalau tabrakan, tambahkan angka di belakang. */
export async function uniqueCode(
  client: Client,
  base: string,
  takenCodes: Set<string> = new Set(),
  excludeId?: string
): Promise<string> {
  let attempt = 1;
  let final = base;
  for (;;) {
    if (!takenCodes.has(final)) {
      const existing = await client.execute({
        sql: excludeId
          ? "SELECT 1 FROM Guest WHERE code = ? AND id != ?"
          : "SELECT 1 FROM Guest WHERE code = ?",
        args: excludeId ? [final, excludeId] : [final],
      });
      if (existing.rows.length === 0) break;
    }
    attempt++;
    final = `${base}-${attempt}`;
  }
  takenCodes.add(final);
  return final;
}
