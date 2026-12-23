"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CalendarHeart,
  CheckCircle2,
  Copy,
  HeartHandshake,
  HelpCircle,
  Info,
  Loader2,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { WEDDING } from "@/lib/wedding-config";

type Guest = { id: string; code: string; name: string; createdAt: string };
type Rsvp = {
  id: string;
  name: string;
  attendance: string;
  count: number;
  message: string | null;
  createdAt: string;
};

const THEME = {
  bg: "bg-[#5d4230]",
  hover: "hover:bg-[#6d5039]",
  text: "text-[#5d4230]",
};

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "green" | "red" | "amber" | "plain";
}) {
  const tones: Record<string, string> = {
    green: "bg-[#5d4230] text-[#f6ecd9]",
    red: "bg-red-50 text-red-700 border border-red-200",
    amber: "bg-amber-50 text-amber-800 border border-amber-200",
    plain: "bg-white/85 text-[#5d4230] border border-[#5d4230]/15",
  };
  const iconTones: Record<string, string> = {
    green: "text-white/80",
    red: "text-red-400",
    amber: "text-amber-400",
    plain: "text-[#5d4230]/60",
  };
  return (
    <div
      className={`rounded-2xl p-4 shadow-sm transition hover:shadow-md ${tones[tone]}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p
          className={`text-xs font-medium ${
            tone === "green" ? "text-white/80" : "opacity-70"
          }`}
        >
          {label}
        </p>
        <Icon className={`h-4.5 w-4.5 shrink-0 ${iconTones[tone]}`} />
      </div>
      <p className="mt-1.5 text-2xl font-semibold tabular-nums md:text-3xl">
        {value}
      </p>
      {sub && (
        <p
          className={`mt-0.5 text-xs ${
            tone === "green" ? "text-white/70" : "opacity-60"
          }`}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

function attendanceBadge(attendance: string) {
  if (attendance === "hadir") {
    return (
      <Badge className="rounded-full bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
        Hadir
      </Badge>
    );
  }
  if (attendance === "tidak") {
    return (
      <Badge className="rounded-full bg-red-100 text-red-700 hover:bg-red-100">
        Tidak Hadir
      </Badge>
    );
  }
  return (
    <Badge className="rounded-full bg-amber-100 text-amber-800 hover:bg-amber-100">
      Masih Ragu
    </Badge>
  );
}

function formatTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Parse textarea multi-baris → daftar tamu. Format tiap baris: `Nama` atau `Nama; kode`. */
function parseGuestLines(text: string): { name: string; code?: string }[] {
  const out: { name: string; code?: string }[] = [];
  for (const line of text.split("\n")) {
    const raw = line.trim();
    if (!raw) continue;
    const idx = raw.indexOf(";");
    if (idx === -1) {
      out.push({ name: raw });
      continue;
    }
    const name = raw.slice(0, idx).trim();
    const code = raw.slice(idx + 1).trim();
    if (name) out.push({ name, code: code || undefined });
  }
  return out;
}

/**
 * Susun pesan undangan siap kirim (WhatsApp) untuk satu tamu.
 * Edit teks template langsung di sini bila perlu.
 */
function buildInviteMessage(name: string, url: string) {
  const couple = `${WEDDING.bride.name} & ${WEDDING.groom.name}`;
  return [
    "Assalamualikum Wr. Wb",
    "",
    `Dengan memohon Rahmat Dan Ridho Allah SWT, Dan tanpa mengurangi rasa hormat kami. melalui media sosial ini, kami *${couple}* mengundang Bapak/Ibu/Sdr/i ${name} untuk berkenan hadir di acara pernikahan kami.`,
    "",
    "Detail Acara:",
    `Link undangan: ${url}`,
    "",
    "Merupakan suatu kehormatan dan kebahagiaan jika Anda bersedia hadir dan turut memberikan doa restu untuk kami",
    "",
    `Terimakasih kami sampaikan Bapak/Ibu/Sdr/i ${name}.`,
    "",
    "Wassalamualaikum Wr.Wb",
  ].join("\n");
}

export default function GuestManager() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [rsvps, setRsvps] = useState<Rsvp[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Guest | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Guest | null>(null);

  // Dialog Tambah: textarea multi-baris — satu tamu per baris, opsional `Nama; kode`
  const [addText, setAddText] = useState("");
  const [formName, setFormName] = useState("");
  const [formCode, setFormCode] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [g, r] = await Promise.all([
        fetch("/api/guests").then((res) => res.json()),
        fetch("/api/rsvp").then((res) => res.json()),
      ]);
      if (g?.ok) setGuests(g.rows as Guest[]);
      else toast.error(g?.error ?? "Gagal memuat daftar tamu");
      if (r?.ok) setRsvps(r.rows as Rsvp[]);
      else toast.error(r?.error ?? "Gagal memuat RSVP");
    } catch {
      toast.error("Gagal memuat data. Periksa koneksi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Hasil parsing textarea "Tambah Tamu" (dipakai untuk preview jumlah)
  const addGuests = useMemo(() => parseGuestLines(addText), [addText]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) => g.name.toLowerCase().includes(q) || g.code.toLowerCase().includes(q)
    );
  }, [guests, search]);

  const stats = useMemo(() => {
    const hadir = rsvps.filter((r) => r.attendance === "hadir");
    const orangHadir = hadir.reduce((sum, r) => sum + r.count, 0);
    return {
      hadir: hadir.length,
      orangHadir,
      tidak: rsvps.filter((r) => r.attendance === "tidak").length,
      ragu: rsvps.filter((r) => r.attendance === "ragu").length,
    };
  }, [rsvps]);

  const submitAdd = async () => {
    if (addGuests.length === 0) return;
    setSaving(true);
    try {
      const res = await fetch("/api/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guests: addGuests }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal menyimpan");
      toast.success(`${data.added} tamu berhasil ditambahkan`, {
        description: data.errors?.length
          ? `Dilewati: ${data.errors.join(", ")}`
          : "Semua link undangan siap dibagikan.",
      });
      setAddOpen(false);
      setAddText("");
      await load();
    } catch (err) {
      toast.error("Gagal menambah tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const submitEdit = async () => {
    if (!editTarget || !formName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/guests?id=${encodeURIComponent(editTarget.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: formName.trim(), code: formCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal menyimpan");
      toast.success("Perubahan disimpan");
      setEditTarget(null);
      await load();
    } catch (err) {
      toast.error("Gagal mengedit tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const submitDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/guests?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data?.error ?? "Gagal menghapus");
      toast.success(`Tamu "${deleteTarget.name}" dihapus`);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error("Gagal menghapus tamu", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  // Tombol "Salin" — salin pesan undangan lengkap (template + link tamu)
  const copyInvite = async (guest: Guest) => {
    const url = `${window.location.origin}/?to=${guest.code}`;
    try {
      await navigator.clipboard.writeText(buildInviteMessage(guest.name, url));
      toast.success("Pesan undangan disalin", {
        description: `${guest.name} — siap ditempel di WhatsApp.`,
      });
    } catch {
      toast.error("Gagal menyalin pesan", { description: url });
    }
  };

  return (
    <div className="flex min-h-svh flex-col bg-gradient-to-b from-[#f8f0e1] via-[#f6ecd9] to-[#efe6d6]">
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 md:px-6 md:py-10">
        {/* Header */}
        <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#6d5039] via-[#5d4230] to-[#3f2c1d] p-6 text-white shadow-xl md:p-8">
          <HeartHandshake
            aria-hidden
            className="pointer-events-none absolute -right-6 -top-6 h-36 w-36 text-white/10"
          />
          <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-white/70">
                <CalendarHeart className="h-4 w-4" aria-hidden />
                Guest Manager
              </p>
              <h1 className="mt-2 font-script text-4xl md:text-5xl">
                {WEDDING.couple}
              </h1>
              <p className="mt-1.5 text-sm text-white/80">
                {WEDDING.dateLabel} &bull; {WEDDING.address}
              </p>
            </div>
            <a
              href="/"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur transition hover:bg-white/20"
            >
              Lihat Undangan
            </a>
          </div>
        </header>

        {/* Statistik */}
        <section
          aria-label="Statistik RSVP"
          className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4"
        >
          <StatCard
            label="Total Tamu"
            value={guests.length}
            icon={Users}
            tone="green"
          />
          <StatCard
            label="Konfirmasi Hadir"
            value={stats.hadir}
            sub={`${stats.orangHadir} orang`}
            icon={CheckCircle2}
            tone="plain"
          />
          <StatCard
            label="Tidak Hadir"
            value={stats.tidak}
            icon={XCircle}
            tone="red"
          />
          <StatCard
            label="Masih Ragu"
            value={stats.ragu}
            icon={HelpCircle}
            tone="amber"
          />
        </section>

        {/* Tabs */}
        <Tabs defaultValue="tamu" className="mt-6">
          <TabsList className="grid h-11 w-full grid-cols-2 rounded-full bg-[#e9dcc3] p-1">
            <TabsTrigger
              value="tamu"
              className="rounded-full text-sm data-[state=active]:bg-[#5d4230] data-[state=active]:text-white"
            >
              Daftar Tamu
            </TabsTrigger>
            <TabsTrigger
              value="rsvp"
              className="rounded-full text-sm data-[state=active]:bg-[#5d4230] data-[state=active]:text-white"
            >
              RSVP &amp; Doa
            </TabsTrigger>
          </TabsList>

          {/* ── Tab Daftar Tamu ── */}
          <TabsContent value="tamu" className="mt-4">
            <Card className="rounded-2xl border-[#5d4230]/15 bg-white/85 shadow-sm backdrop-blur">
              <div className="flex flex-col gap-3 border-b border-[#5d4230]/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative sm:w-72">
                  <Search
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a6a4b]"
                    aria-hidden
                  />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama atau kode..."
                    aria-label="Cari tamu"
                    className="rounded-full border-[#5d4230]/25 bg-white pl-9 focus-visible:ring-[#5d4230]/40"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      setAddText("");
                      setAddOpen(true);
                    }}
                    className={`gap-2 rounded-full ${THEME.bg} ${THEME.hover}`}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden />
                    Tambah Tamu
                  </Button>
                </div>
              </div>

              <CardContent className="p-0">
                <div className="scrollbar-thin max-h-[480px] overflow-auto">
                  <Table>
                    <TableHeader className="sticky top-0 z-10 bg-white/95 backdrop-blur">
                      <TableRow className="border-[#5d4230]/10 hover:bg-transparent">
                        <TableHead className="w-12 text-[#6b4e37]">No</TableHead>
                        <TableHead className="text-[#6b4e37]">Nama Tamu</TableHead>
                        <TableHead className="text-[#6b4e37]">Kode</TableHead>
                        <TableHead className="text-center text-[#6b4e37]">
                          Pesan Undangan
                        </TableHead>
                        <TableHead className="text-right text-[#6b4e37]">
                          Aksi
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <TableRow key={i} className="border-[#5d4230]/10">
                            <TableCell colSpan={5}>
                              <Skeleton className="h-8 w-full bg-[#5d4230]/10" />
                            </TableCell>
                          </TableRow>
                        ))
                      ) : filtered.length === 0 ? (
                        <TableRow className="border-[#5d4230]/10">
                          <TableCell
                            colSpan={5}
                            className="py-10 text-center text-sm text-[#8a6a4b]"
                          >
                            {guests.length === 0
                              ? "Belum ada tamu. Klik “Tambah Tamu” untuk mulai."
                              : "Tidak ada tamu yang cocok dengan pencarian."}
                          </TableCell>
                        </TableRow>
                      ) : (
                        filtered.map((guest, i) => (
                          <TableRow
                            key={guest.id}
                            className="border-[#5d4230]/10 hover:bg-[#5d4230]/5"
                          >
                            <TableCell className="tabular-nums text-[#8a6a4b]">
                              {i + 1}
                            </TableCell>
                            <TableCell className="font-medium text-[#4a3626]">
                              {guest.name}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className="rounded-full border-[#5d4230]/30 bg-[#f8f0e1] font-mono text-xs font-normal text-[#5d4230]"
                              >
                                {guest.code}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => copyInvite(guest)}
                                aria-label={`Salin pesan undangan untuk ${guest.name}`}
                                className="h-8 gap-1.5 rounded-full text-[#5d4230] hover:bg-[#5d4230]/10"
                              >
                                <Copy className="h-3.5 w-3.5" aria-hidden />
                                Salin
                              </Button>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => {
                                    setEditTarget(guest);
                                    setFormName(guest.name);
                                    setFormCode(guest.code);
                                  }}
                                  aria-label={`Edit ${guest.name}`}
                                  className="h-8 w-8 rounded-full text-[#6b4e37] hover:bg-[#5d4230]/10"
                                >
                                  <Pencil className="h-4 w-4" aria-hidden />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => setDeleteTarget(guest)}
                                  aria-label={`Hapus ${guest.name}`}
                                  className="h-8 w-8 rounded-full text-red-500 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-[#8a6a4b]">
              <Info className="h-3.5 w-3.5 shrink-0" aria-hidden />
              Format link undangan: {" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#5d4230]">
                .../?to=kode-tamu
              </code>{" "}
              — nama tamu otomatis tampil di cover.
            </p>
          </TabsContent>

          {/* ── Tab RSVP & Doa ── */}
          <TabsContent value="rsvp" className="mt-4">
            <Card className="rounded-2xl border-[#5d4230]/15 bg-white/85 shadow-sm backdrop-blur">
              <CardContent className="p-0">
                <div className="scrollbar-thin max-h-[520px] overflow-auto">
                  <Table>
                    <TableHeader className="sticky top-0 z-10 bg-white/95 backdrop-blur">
                      <TableRow className="border-[#5d4230]/10 hover:bg-transparent">
                        <TableHead className="text-[#6b4e37]">Nama</TableHead>
                        <TableHead className="text-[#6b4e37]">Kehadiran</TableHead>
                        <TableHead className="text-center text-[#6b4e37]">
                          Jumlah
                        </TableHead>
                        <TableHead className="text-[#6b4e37]">Pesan &amp; Doa</TableHead>
                        <TableHead className="text-[#6b4e37]">Waktu</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                          <TableRow key={i} className="border-[#5d4230]/10">
                            <TableCell colSpan={5}>
                              <Skeleton className="h-8 w-full bg-[#5d4230]/10" />
                            </TableCell>
                          </TableRow>
                        ))
                      ) : rsvps.length === 0 ? (
                        <TableRow className="border-[#5d4230]/10">
                          <TableCell
                            colSpan={5}
                            className="py-10 text-center text-sm text-[#8a6a4b]"
                          >
                            Belum ada konfirmasi masuk.
                          </TableCell>
                        </TableRow>
                      ) : (
                        rsvps.map((r) => (
                          <TableRow
                            key={r.id}
                            className="border-[#5d4230]/10 hover:bg-[#5d4230]/5"
                          >
                            <TableCell className="font-medium text-[#4a3626]">
                              {r.name}
                            </TableCell>
                            <TableCell>{attendanceBadge(r.attendance)}</TableCell>
                            <TableCell className="text-center tabular-nums text-[#4a3626]">
                              {r.count}
                            </TableCell>
                            <TableCell className="max-w-[260px] text-sm text-[#6b4e37]">
                              {r.message ? (
                                <span className="line-clamp-2">{r.message}</span>
                              ) : (
                                <span className="opacity-40">&mdash;</span>
                              )}
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-xs text-[#8a6a4b]">
                              {formatTime(r.createdAt)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer sticky ke bawah */}
      <footer className="mt-auto border-t border-[#5d4230]/10 bg-white/60 py-4 text-center text-xs text-[#8a6a4b] backdrop-blur">
        Guest Manager &mdash; Undangan {WEDDING.couple} &bull; {WEDDING.dateLabel}
      </footer>

      {/* Dialog Tambah Tamu — bisa banyak tamu sekaligus */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className={`${THEME.text}`}>Tambah Tamu</DialogTitle>
            <DialogDescription>
              Satu nama per baris — bisa tambah banyak tamu sekaligus. Untuk kode
              custom tulis <code className="font-mono">Nama; kode</code>, kalau
              tidak kode dibuat otomatis dari nama.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="guest-names" className="text-[#4a3626]">
              Daftar Nama Tamu <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="guest-names"
              value={addText}
              onChange={(e) => setAddText(e.target.value)}
              rows={7}
              placeholder={
                "Budi Santoso\nSiti Aminah\nKeluarga Besar Pak Joko; keluarga-joko"
              }
              className="scrollbar-thin resize-none rounded-xl border-[#5d4230]/25 focus-visible:ring-[#5d4230]/40"
            />
            {addGuests.length > 0 && (
              <p className="text-xs text-[#8a6a4b]">
                {addGuests.length} tamu siap ditambahkan.
              </p>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setAddOpen(false)}
              className="rounded-full"
            >
              Batal
            </Button>
            <Button
              disabled={saving || addGuests.length === 0}
              onClick={submitAdd}
              className={`gap-2 rounded-full ${THEME.bg} ${THEME.hover}`}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              {saving
                ? "Menyimpan..."
                : addGuests.length > 1
                  ? `Tambah ${addGuests.length} Tamu`
                  : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Edit Tamu */}
      <Dialog
        open={!!editTarget}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle className={`${THEME.text}`}>Edit Tamu</DialogTitle>
            <DialogDescription>
              Ubah nama dan/atau kode link undangan tamu.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="edit-name" className="text-[#4a3626]">
                Nama Tamu
              </Label>
              <Input
                id="edit-name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="rounded-xl border-[#5d4230]/25 focus-visible:ring-[#5d4230]/40"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-code" className="text-[#4a3626]">
                Kode
              </Label>
              <Input
                id="edit-code"
                value={formCode}
                onChange={(e) => setFormCode(e.target.value)}
                className="rounded-xl border-[#5d4230]/25 font-mono focus-visible:ring-[#5d4230]/40"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setEditTarget(null)}
              className="rounded-full"
            >
              Batal
            </Button>
            <Button
              disabled={saving || !formName.trim()}
              onClick={submitEdit}
              className={`gap-2 rounded-full ${THEME.bg} ${THEME.hover}`}
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* AlertDialog Hapus */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent className="max-w-sm rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#4a3626]">
              Hapus tamu?
            </AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{deleteTarget?.name}&rdquo; akan dihapus permanen. Link
              undangan yang sudah dibagikan tidak akan berfungsi lagi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="rounded-full">Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={submitDelete}
              disabled={saving}
              className="rounded-full bg-red-600 hover:bg-red-700"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
