import { NextResponse } from "next/server";

// Wajib untuk Cloudflare Pages (next-on-pages): route dinamis harus edge.
export const runtime = "edge";

export async function GET() {
  return NextResponse.json({ message: "Hello, world!" });
}
