export type UserToken = string;

export interface User {
  id_user: number;
  nama: string;
  username: string;
  role: 'mahasiswa' | 'staff' | 'kepala_perpus' | 'teknisi';
  status: string;
}

export interface Book {
  id_buku: number;
  judul: string;
  penulis: string;
  penerbit: string;
  tahun_terbit: number;
  isbn: string;
  id_kategori: number;
  nama_kategori?: string;
  jumlah_total: number;
  jumlah_tersedia: number;
  lokasi_rak: string;
  status_buku: 'tersedia' | 'dipinjam';
  reviews?: Review[];
}

export interface Review {
  id_rating: number;
  id_buku: number;
  id_mahasiswa: number;
  nama_mahasiswa: string;
  rating: number;
  komentar: string;
}

export interface HistoryItem {
  id_peminjaman: number;
  id_mahasiswa: number;
  nama_mahasiswa?: string;
  nim?: string;
  tanggal_pinjam: string;
  tanggal_jatuh_tempo: string;
  tanggal_kembali?: string;
  status: 'dipinjam' | 'dikembalikan';
  jumlah_denda?: number;
  status_bayar?: string;
  judul: string;
  penulis: string;
}

export interface DashboardStats {
  peminjaman_aktif: number;
  buku_terpopuler: {
    judul: string;
    total_pinjam: number;
  }[];
  tren_kunjungan: {
    tujuan_kunjungan: string;
    jumlah: number;
  }[];
  aktivitas_pengguna: {
    role: string;
    jumlah: number;
  }[];
}
