/**
 * ─────────────────────────────────────────────────────────────
 *  DATABASE LAYER — kompatibel Cloudflare Workers (OpenNext)
 * ─────────────────────────────────────────────────────────────
 *
 *  Pakai @libsql/client/web langsung (BUKAN Prisma client).
 *  Client versi /web ini pure fetch (tanpa native binding), jadi
 *  jalan mulus di Cloudflare Workers, Vercel, dan Node.
 *
 *  STRATEGI (urutan prioritas):
 *   1. DATABASE_URL = libsql://... → remote Turso (+ DATABASE_AUTH_TOKEN).
 *      Di sini dipakai @libsql/client/web — kompatibel Cloudflare Workers.
 *   2. DATABASE_URL = file:...     → SQLite file lokal (hanya local dev,
 *      jalan di Node). Di Cloudflare/Vercel ini DITOLAK dengan pesan
 *      yang jelas, karena filesystem serverless tidak bisa nulis file.
 *   3. Kosong/invalid              → fallback file:./db/wedding.db
 *      (HANYA di local dev. Di Cloudflare/Vercel dilempar pesan error
 *      yang menjelaskan solusinya.)
 *
 *  Tabel dibuat otomatis (CREATE TABLE IF NOT EXISTS) tiap kali
 *  ensureTables dipanggil di awal route handler — self-healing,
 *  nggak perlu jalankan migrasi manual, langsung aman dideploy.
 *
 *  PENTING: getClient() sekarang ASYNC — pemanggil wajib `await getClient()`.
 */
import { createClient, type Client } from "@libsql/client/web";
import path from "path";

/** Deteksi: kode ini jalan di Cloudflare Workers? */
function isCloudflareWorkers(): boolean {
  return (
    typeof navigator !== "undefined" &&
    navigator.userAgent === "Cloudflare-Workers"
  );
}

const MSG_ENV_KOSONG =
  "DATABASE_URL belum terbaca di deployment ini (env kosong). " +
  "1) Cloudflare: buka Workers & Pages → project ini → Settings → " +
  "Variables and Secrets → tambahkan DATABASE_URL (libsql://... dari Turso) " +
  "dan DATABASE_AUTH_TOKEN, lalu klik Redeploy. " +
  "2) Vercel (kalau balik ke sana): add env untuk semua environment " +
  "(Production + Preview) lalu Redeploy. " +
  "Env baru TIDAK berlaku untuk deployment lama — selalu redeploy setelah " +
  "nambah/mengubah env.";

const MSG_FILE_DI_SERVERLESS =
  "DATABASE_URL masih memakai file: (SQLite lokal). Filesystem Cloudflare " +
  "Workers/Vercel tidak bisa membuka/menulis file SQLite. Pakai Turso: set " +
  "DATABASE_URL = libsql://... dan DATABASE_AUTH_TOKEN di Settings → " +
  "Variables and Secrets (atau di Vercel: Environment Variables), lalu Redeploy.";

function resolveDbUrl(): {
  url: string;
  authToken?: string;
  isFile: boolean;
} {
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
    // Remote Turso / libsql server — ini jalur utama production.
    if (
      raw.startsWith("libsql:") ||
      raw.startsWith("http:") ||
      raw.startsWith("https:")
    ) {
      return {
        url: raw,
        authToken: process.env.DATABASE_AUTH_TOKEN,
        isFile: false,
      };
    }
    // file: — di serverless pasti gagal, kasih pesan yang jelas.
    if (isCloudflareWorkers() || process.env.VERCEL) {
      throw new Error(MSG_FILE_DI_SERVERLESS);
    }
    // file: — kalau relative, arahkan ke folder db/ (khusus local dev)
    const filePath = raw.slice("file:".length);
    if (filePath && !path.isAbsolute(filePath)) {
      return {
        url: `file:${path.resolve(process.cwd(), "db", filePath)}`,
        isFile: true,
      };
    }
    return { url: raw, isFile: true };
  }

  // Fallback: SQLite file lokal di folder db/ — HANYA local dev (Node).
  if (isCloudflareWorkers() || process.env.VERCEL) {
    throw new Error(MSG_ENV_KOSONG);
  }

  return {
    url: `file:${path.resolve(process.cwd(), "db", "wedding.db")}`,
    isFile: true,
  };
}

async function createSingletonClient(): Promise<Client> {
  const { url, authToken, isFile } = resolveDbUrl();
  console.log(
    "[db] Using",
    isFile ? "SQLite (local file)" : "Turso/libsql (remote)",
    url.replace(/:\/\/[^@]*/, "://***")
  );

  if (isFile) {
    // Local dev di Node saja — file: tidak didukung client /web.
    // @libsql/client (node) di-external-kan via serverExternalPackages,
    // jadi tidak pernah ikut ter-bundle ke worker Cloudflare.
    const nodeClient = await import("@libsql/client");
    return nodeClient.createClient({ url, authToken }) as Client;
  }

  // Remote (Turso) — @libsql/client/web: pure fetch, kompatibel
  // Cloudflare Workers, Vercel, dan Node.
  return createClient({ url, authToken });
}

const globalForLibsql = globalThis as unknown as {
  __weddingLibsqlClient?: Client;
  __weddingLibsqlClientPromise?: Promise<Client>;
};

/** Singleton @libsql/client (web) — aman untuk Turso & Cloudflare. ASYNC. */
export async function getClient(): Promise<Client> {
  const cached = globalForLibsql.__weddingLibsqlClient;
  if (cached) return cached;
  if (!globalForLibsql.__weddingLibsqlClientPromise) {
    globalForLibsql.__weddingLibsqlClientPromise = createSingletonClient().then(
      (client) => {
        globalForLibsql.__weddingLibsqlClient = client;
        return client;
      }
    );
  }
  return globalForLibsql.__weddingLibsqlClientPromise;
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
