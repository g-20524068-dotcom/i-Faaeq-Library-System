import { LucideIcon } from "lucide-react";

export type Role = "ADMIN" | "PENGAWAS" | "GURU";

export interface User {
  username: string;
  peranan: Role;
  nama_penuh: string;
}

export interface Book {
  nomborPerolehan: string;
  judul: string;
  nomborPanggilan: string;
  pengarang: string;
  penerbit: string;
  tempatTerbitan: string;
  tahunTerbitan: string;
  harga: string;
  sumberPerolehan: string;
  tarikhDaftar: string;
  halaman: string;
  isbn: string;
  lokasiRak: string;
  kategori: string;
  warna: string;
  noKelas: string;
  katalog: string;
  status: string;
  barkode: string;
  image?: string;
  imejUrl?: string;
}

export interface Member {
  idAhli: string;
  nama: string;
  peranan: string;
  kelasJawatan: string;
  email: string;
  statusAhli: string;
  tarikhDaftar: string;
  barkodAhli: string;
  qrCodeUrl: string;
}

export interface UsageLog {
  ID_REKOD?: number;
  TARIKH: string;
  MASA: string;
  ID_AHLI: string;
  NAMA: string;
  KELAS: string;
  AKTIVITI: string;
  PERANTI_PENDAFTAR: string;
  CATATAN: string;
}

export interface Loan {
  ID_PINJAMAN?: number;
  TARIKH_PINJAM: string;
  ID_AHLI: string;
  NAMA_AHLI: string;
  BARKODE_AHLI: string;
  BARKODE_BUKU: string;
  JUDUL: string;
  TARIKH_DUE: string;
  TARIKH_PULANG?: string;
  STATUS_PINJAMAN: string;
  PETUGAS: string;
  DENDA?: number;
}

export interface BBMBooking {
  ID_TEMPAHAN?: number;
  EMAIL_GURU: string;
  NAMA_GURU: string;
  TARIKH_GUNA: string;
  MASA_MULA: string;
  MASA_TAMAT: string;
  JENIS_BAHAN: string;
  SENARAI_BAHAN: string;
  JUMLAH_BAHAN: number;
  STATUS_TEMPAHAN: string;
}

export interface RoomBooking {
  ID_TEMPAHAN?: number;
  EMAIL_GURU: string;
  NAMA_GURU: string;
  RUANG: string;
  TARIKH_GUNA: string;
  MASA_MULA: string;
  MASA_TAMAT: string;
  KELAS: string;
  AKTIVITI: string;
  STATUS: string;
}
