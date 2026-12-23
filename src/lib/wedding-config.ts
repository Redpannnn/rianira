export const IMAGES = {
  cover: "/wedding/cover.png",
  pattern: "/wedding/bg-pattern.png",
  countdownArt: "/wedding/countdown-art.png",
  corner: "/wedding/corner.png",
  bottomDeco: "/wedding/deco-trim.png",
  coin: "/wedding/coin-trim.png",
  frame: "/wedding/frame.png",
  flowerOverlay: "/wedding/flower-overlay.gif",
  divider: "/wedding/divider-soft.png",
  galleryPetals: "/wedding/gallery-petals.png",
  eventSideDeco: "/wedding/event-side-deco.png",
  handsDivider: "/wedding/hands-divider.png",
  rsvpCorner: "/wedding/rsvp-corner.png",
  rsvpOrnament: "/wedding/rsvp-ornament.png",
  wishesBanner: "/wedding/wishes-banner.png",
} as const;

// Revisi: aset slide utama dipindah ke repo remote (sudah jadi gambar/video
// jadi — tidak perlu host sendiri). Nama tamu di cover diisi lewat ?to=kode.
export const MEDIA = {
  opening:
    "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/OPENING.jpg",
  coupleVideo:
    "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/COUPLEP2.mp4",
  event:
    "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/EVENT.jpg",
  closing:
    "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/CLOSING.jpg",
} as const;

// Lagu latar: mulai autoplay tepat setelah tombol "Open Invitation" diklik
// (slide cover ditutup / masuk slide 2). Loop sampai tamu menyalakan/mematikan
// lewat tombol musik di pojok kanan atas.
//
// CATATAN: nama file di repo aset-memoraa adalah dayasmara.mp3 (bukan
// dayamasmara.mp3). Kalau nanti file-nya di-rename, sesuaikan URL di bawah.
export const MUSIC = {
  url: "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/dayasmara.mp3",
} as const;

export const WEDDING = {
  // Urutan tampil mengikuti permintaan: Ira & Rian (wanita dulu)
  couple: "Ira & Rian",
  brideShort: "Ira",
  groomShort: "Rian",
  bride: {
    nick: "Ira",
    name: "Ira Safira",
    parents: "Putri dari Bapak Romli & Ibu Mar'ah",
    photo: "/wedding/bride.webp",
  },
  groom: {
    nick: "Rian",
    name: "M.Rian Adi Saputra",
    parents: "Putra dari Bapak Rianto & Ibu Suhaiyah",
    photo: "/wedding/groom.webp",
  },
  dateLabel: "11 Januari 2027",
  // Countdown mengarah ke akad nikah: 11 Januari 2027 pukul 10:10 WIB
  targetISO: "2027-01-11T10:10:00+07:00",
  address:
    "Jl.Kh.Munir KP. Karanganyar RT 001 RW 002, Ds.Singamerta, Kec.Ciruas, Kab.Serang-Banten",
  quote:
    "what greater thing is there for two human souls, than to feel that they are joined for life-to strength each other in all labor. to rest on each other in silent unspeakable memories at the moment of the last parting ? being deeply loved by someone gives you strength, while loving someone deeply gives you.",
} as const;

export interface WeddingEvent {
  title: string;
  day: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  maps: string;
}

export const EVENTS: readonly WeddingEvent[] = [
  {
    title: "Akad Nikah",
    day: "Senin",
    date: "11 Januari 2027",
    time: "10:10 WIB – selesai",
    venue: "Kediaman Mempelai",
    address: WEDDING.address,
    maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(WEDDING.address)}`,
  },
  {
    title: "Resepsi",
    day: "Senin",
    date: "11 Januari 2027",
    time: "11:30 WIB – selesai",
    venue: "Kediaman Mempelai",
    address: WEDDING.address,
    maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(WEDDING.address)}`,
  },
] as const;

// Revisi: foto galeri diganti 7 foto baru dari aset remote.
export const GALLERY = [
  {
    src: "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/3.jpg",
    alt: "Galeri foto pernikahan Ira & Rian 3",
  },
  {
    src: "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/4.jpg",
    alt: "Galeri foto pernikahan Ira & Rian 4",
  },
  {
    src: "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/5.jpg",
    alt: "Galeri foto pernikahan Ira & Rian 5",
  },
  {
    src: "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/6.jpg",
    alt: "Galeri foto pernikahan Ira & Rian 6",
  },
  {
    src: "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/7.jpg",
    alt: "Galeri foto pernikahan Ira & Rian 7",
  },
  {
    src: "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/8.jpg",
    alt: "Galeri foto pernikahan Ira & Rian 8",
  },
  {
    src: "https://raw.githubusercontent.com/Redpannnn/aset-memoraa/main/IRA-RIAN/9.jpg",
    alt: "Galeri foto pernikahan Ira & Rian 9",
  },
] as const;
