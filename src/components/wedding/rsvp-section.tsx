"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { IMAGES } from "@/lib/wedding-config";
import { Reveal } from "./reveal";

type Attendance = "hadir" | "tidak" | "ragu";

type RsvpEntry = {
  id: string;
  name: string;
  attendance: string;
  count: number;
  message: string;
  createdAt: string;
};

const ATTENDANCE_OPTIONS: ReadonlyArray<readonly [Attendance, string]> = [
  ["hadir", "Hadir"],
  ["tidak", "Tidak Hadir"],
  ["ragu", "Masih Ragu"],
];

const ATTENDANCE_LABEL: Record<string, string> = {
  hadir: "Hadir",
  tidak: "Tidak Hadir",
  ragu: "Masih Ragu",
};

export function RsvpSection() {
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState<Attendance>("hadir");
  const [guests, setGuests] = useState("1");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [entries, setEntries] = useState<RsvpEntry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(true);

  const loadEntries = useCallback(async () => {
    try {
      const res = await fetch("/api/rsvp", { cache: "no-store" });
      const json = (await res.json()) as { rows?: RsvpEntry[] };
      if (res.ok) setEntries(json.rows ?? []);
    } catch {
      /* ignore, empty state will show */
    } finally {
      setLoadingEntries(false);
    }
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          attendance,
          count: attendance === "tidak" ? 1 : Number(guests),
          message,
        }),
      });
      const json = (await res.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!res.ok) {
        toast.error(json?.error ?? "Gagal mengirim konfirmasi. Coba lagi ya.");
        return;
      }
      toast.success("Terima kasih! Konfirmasimu sudah kami terima.");
      setMessage("");
      await loadEntries();
    } catch {
      toast.error("Terjadi kesalahan jaringan. Coba lagi ya.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="rsvp"
      aria-label="RSVP dan ucapan"
      className="relative flex min-h-svh flex-col items-center overflow-hidden px-6 pb-16 pt-8 sm:pb-24 sm:pt-12"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${IMAGES.pattern})` }}
      />

      {/*
        rangkaian bunga gantung di pojok kiri atas & kanan atas (mirror).
        z-[1] → di atas wallpaper, di bawah konten (z-10)
      */}
      <Image
        src={IMAGES.rsvpCorner}
        alt=""
        aria-hidden
        width={480}
        height={1952}
        className="pointer-events-none absolute left-0 top-0 z-[1] w-24 sm:w-32"
      />
      <Image
        src={IMAGES.rsvpCorner}
        alt=""
        aria-hidden
        width={480}
        height={1952}
        className="pointer-events-none absolute right-0 top-0 z-[1] w-24 sm:w-32 -scale-x-100"
      />

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center">
        <Reveal className="flex flex-col items-center">
          {/*
            ornamen lengkung dengan ruang kosong di tengah — tulisan RSVP
            duduk di sela-selanya. z-20 → paling atas, nimpa rangkaian bunga
            pojok kiri/kanan (z-[1])
          */}
          <div className="relative z-20">
            <Image
              src={IMAGES.rsvpOrnament}
              alt=""
              aria-hidden
              width={1487}
              height={922}
              className="h-auto w-[340px] sm:w-[420px]"
            />
            <h2 className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2 font-script text-2xl text-[#5d4230] sm:text-[28px]">
              RSVP
            </h2>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mt-4 w-full">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-5 rounded-2xl border border-[#caa870]/70 bg-[#f8f0e1]/85 p-6 shadow-md backdrop-blur-sm sm:p-8"
          >
            <div className="grid gap-2">
              <Label htmlFor="rsvp-name" className="text-[#5d4230]">
                Nama Lengkap
              </Label>
              <Input
                id="rsvp-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tulis nama lengkapmu"
                required
                minLength={2}
                maxLength={80}
                className="border-[#caa870] bg-white/60 text-[#5d4230] placeholder:text-[#b39b7e] focus-visible:ring-[#8a6a4b]/40"
              />
            </div>

            <div className="grid gap-2">
              <Label className="text-[#5d4230]">Kehadiran</Label>
              <RadioGroup
                value={attendance}
                onValueChange={(v) => setAttendance(v as Attendance)}
                className="flex flex-wrap gap-2"
              >
                {ATTENDANCE_OPTIONS.map(([value, label]) => (
                  <Label
                    key={value}
                    htmlFor={`att-${value}`}
                    className="flex cursor-pointer items-center rounded-full border border-[#caa870] bg-white/50 px-4 py-2 text-sm font-normal text-[#5d4230] transition-colors has-[button[data-state=checked]]:bg-[#5d4230] has-[button[data-state=checked]]:text-[#f6ecd9]"
                  >
                    <RadioGroupItem value={value} id={`att-${value}`} className="sr-only" />
                    {label}
                  </Label>
                ))}
              </RadioGroup>
            </div>

            {attendance !== "tidak" && (
              <div className="grid gap-2">
                <Label htmlFor="rsvp-guests" className="text-[#5d4230]">
                  Jumlah Tamu
                </Label>
                <Select value={guests} onValueChange={setGuests}>
                  <SelectTrigger
                    id="rsvp-guests"
                    className="w-full border-[#caa870] bg-white/60 text-[#5d4230]"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["1", "2", "3", "4", "5"].map((n) => (
                      <SelectItem key={n} value={n}>
                        {n} Orang
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="rsvp-message" className="text-[#5d4230]">
                Ucapan &amp; Doa
              </Label>
              <Textarea
                id="rsvp-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tulis ucapan dan doa terbaikmu untuk kedua mempelai"
                rows={4}
                maxLength={500}
                className="resize-none border-[#caa870] bg-white/60 text-[#5d4230] placeholder:text-[#b39b7e] focus-visible:ring-[#8a6a4b]/40"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting || name.trim().length < 2}
              className="w-full rounded-full bg-[#5d4230] py-2.5 text-sm uppercase tracking-[0.2em] text-[#f6ecd9] shadow-lg transition-colors hover:bg-[#6d5039]"
            >
              {submitting ? "Mengirim..." : "Kirim Konfirmasi"}
            </Button>
          </form>
        </Reveal>

        <Reveal delay={0.15} className="mt-10 w-full">
          {/*
            pita "Wedding Wishes" pengganti judul teks "Ucapan & Doa" —
            judul tetap ada buat screen reader (sr-only)
          */}
          <h3 className="sr-only">Ucapan &amp; Doa</h3>
          <Image
            src={IMAGES.wishesBanner}
            alt=""
            aria-hidden
            width={1492}
            height={508}
            className="mx-auto h-auto w-[282px] sm:w-[317px]"
          />

          {loadingEntries ? (
            <div className="flex flex-col gap-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-xl bg-[#f8f0e1]/70"
                  aria-hidden
                />
              ))}
            </div>
          ) : entries.length === 0 ? (
            <p className="text-center font-elegant text-sm italic text-[#8a6a4b]">
              Belum ada ucapan. Jadilah yang pertama mengirim doa!
            </p>
          ) : (
            <div className="fancy-scroll max-h-96 space-y-3 overflow-y-auto pr-2">
              {entries.map((entry) => (
                <article
                  key={entry.id}
                  className="rounded-xl border border-[#caa870]/60 bg-white/60 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-elegant text-base font-semibold text-[#5d4230]">
                      {entry.name}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${
                        entry.attendance === "hadir"
                          ? "bg-[#5d4230] text-[#f6ecd9]"
                          : "border border-[#8a6a4b] text-[#8a6a4b]"
                      }`}
                    >
                      {ATTENDANCE_LABEL[entry.attendance] ?? entry.attendance}
                    </span>
                    {entry.attendance === "hadir" && entry.count > 0 && (
                      <span className="text-[11px] text-[#8a6a4b]">
                        ({entry.count} tamu)
                      </span>
                    )}
                  </div>
                  {entry.message && (
                    <p className="mt-2 font-elegant text-sm leading-relaxed text-[#6b4e37]">
                      {entry.message}
                    </p>
                  )}
                  <time
                    dateTime={entry.createdAt}
                    className="mt-2 block text-[11px] text-[#b39b7e]"
                  >
                    {new Date(entry.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                </article>
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
