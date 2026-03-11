import { mutation } from "./_generated/server";

export const seedBooks = mutation({
  args: {},
  handler: async (ctx) => {
    const books = [
      // ── INFORMATIKA & KOMPUTER ────────────────────────────────────
      { title: "Algoritma dan Pemrograman", author: "Rinaldi Munir", publisher: "Informatika Bandung", year: 2021, isbn: "978-602-6232-10-1", category: "Informatika", total: 5, available: 5, location: "Rak A1", status: "tersedia" },
      { title: "Struktur Data dan Algoritma dengan C++", author: "Moh. Sjukani", publisher: "Mitra Wacana Media", year: 2022, isbn: "978-602-318-456-2", category: "Informatika", total: 4, available: 4, location: "Rak A1", status: "tersedia" },
      { title: "Pemrograman React Native untuk Pemula", author: "Rizky Maulana Nugraha", publisher: "Elex Media Komputindo", year: 2023, isbn: "978-602-04-2671-3", category: "Informatika", total: 3, available: 3, location: "Rak A2", status: "tersedia" },
      { title: "Database System Concepts, 7th Edition", author: "Silberschatz, Korth, Sudarshan", publisher: "McGraw-Hill", year: 2022, isbn: "978-981-3149-62-5", category: "Informatika", total: 3, available: 3, location: "Rak A2", status: "tersedia" },
      { title: "Kecerdasan Buatan dan Machine Learning", author: "I Putu Agus Eka Pratama", publisher: "Informatika Bandung", year: 2021, isbn: "978-602-6232-21-7", category: "Informatika", total: 4, available: 4, location: "Rak A3", status: "tersedia" },
      { title: "Jaringan Komputer dan Internet", author: "Tanenbaum", publisher: "Pearson", year: 2020, isbn: "978-013-468-505-6", category: "Informatika", total: 2, available: 2, location: "Rak A3", status: "tersedia" },
      { title: "Computer Organization and Architecture", author: "William Stallings", publisher: "Pearson", year: 2019, isbn: "978-013-459-419-6", category: "Informatika", total: 2, available: 2, location: "Rak A4", status: "tersedia" },
      { title: "Keamanan Sistem Informasi", author: "Charles Pfleeger", publisher: "Prentice Hall", year: 2020, isbn: "978-013-239-077-7", category: "Informatika", total: 2, available: 2, location: "Rak A4", status: "tersedia" },

      // ── MATEMATIKA ────────────────────────────────────────────────
      { title: "Kalkulus: Early Transcendentals", author: "James Stewart", publisher: "Cengage Learning", year: 2021, isbn: "978-131-381-552-1", category: "Matematika", total: 6, available: 6, location: "Rak B1", status: "tersedia" },
      { title: "Aljabar Linear dan Matriks", author: "Howard Anton", publisher: "Erlangga", year: 2020, isbn: "978-602-241-920-5", category: "Matematika", total: 4, available: 4, location: "Rak B1", status: "tersedia" },
      { title: "Statistika Matematika", author: "Sudjana", publisher: "Tarsito", year: 2019, isbn: "978-602-7530-22-6", category: "Matematika", total: 5, available: 5, location: "Rak B2", status: "tersedia" },
      { title: "Matematika Diskrit", author: "Rinaldi Munir", publisher: "Informatika Bandung", year: 2022, isbn: "978-602-6232-30-9", category: "Matematika", total: 4, available: 4, location: "Rak B2", status: "tersedia" },

      // ── FISIKA & TEKNIK ───────────────────────────────────────────
      { title: "Fisika untuk Sains dan Teknik", author: "Serway & Jewett", publisher: "Cengage", year: 2020, isbn: "978-130-566-924-4", category: "Teknik", total: 5, available: 5, location: "Rak C1", status: "tersedia" },
      { title: "Elektronika Dasar", author: "Albert Paul Malvino", publisher: "Erlangga", year: 2021, isbn: "978-602-241-840-6", category: "Teknik", total: 3, available: 3, location: "Rak C1", status: "tersedia" },
      { title: "Rangkaian Listrik", author: "William Hayt", publisher: "McGraw-Hill", year: 2019, isbn: "978-981-4577-29-5", category: "Teknik", total: 3, available: 3, location: "Rak C2", status: "tersedia" },
      { title: "Penelitian Operasional", author: "Taha", publisher: "Pearson", year: 2020, isbn: "978-013-438-243-3", category: "Teknik", total: 2, available: 2, location: "Rak C2", status: "tersedia" },

      // ── MANAJEMEN & BISNIS ────────────────────────────────────────
      { title: "Manajemen: Edisi 14", author: "Stephen P. Robbins", publisher: "Erlangga", year: 2022, isbn: "978-602-241-950-2", category: "Manajemen", total: 4, available: 4, location: "Rak D1", status: "tersedia" },
      { title: "Pengantar Akuntansi", author: "Warren, Reeve, Duchac", publisher: "Salemba Empat", year: 2021, isbn: "978-602-234-356-1", category: "Manajemen", total: 5, available: 5, location: "Rak D1", status: "tersedia" },
      { title: "Manajemen Sumber Daya Manusia", author: "Hasibuan", publisher: "Bumi Aksara", year: 2020, isbn: "978-602-217-556-3", category: "Manajemen", total: 4, available: 4, location: "Rak D2", status: "tersedia" },
      { title: "Ekonomi Mikro: Suatu Pengantar", author: "Sadono Sukirno", publisher: "Rajawali Pers", year: 2021, isbn: "978-602-425-411-9", category: "Manajemen", total: 5, available: 5, location: "Rak D2", status: "tersedia" },

      // ── BAHASA & KOMUNIKASI ───────────────────────────────────────
      { title: "Bahasa Indonesia untuk Perguruan Tinggi", author: "Moeliono", publisher: "Gramedia", year: 2020, isbn: "978-602-037-856-4", category: "Bahasa", total: 6, available: 6, location: "Rak E1", status: "tersedia" },
      { title: "English for Academic Purposes", author: "Jordan R.R.", publisher: "Cambridge University Press", year: 2019, isbn: "978-052-143-651-1", category: "Bahasa", total: 4, available: 4, location: "Rak E1", status: "tersedia" },
      { title: "Public Speaking dan Komunikasi Efektif", author: "Jalaludin Rakhmat", publisher: "Rosda", year: 2020, isbn: "978-602-446-302-5", category: "Bahasa", total: 3, available: 3, location: "Rak E2", status: "tersedia" },

      // ── HUKUM ─────────────────────────────────────────────────────
      { title: "Pengantar Ilmu Hukum", author: "Sudikno Mertokusumo", publisher: "Liberty", year: 2021, isbn: "978-602-212-344-1", category: "Hukum", total: 4, available: 4, location: "Rak F1", status: "tersedia" },
      { title: "Hukum Perdata: Suatu Pengantar", author: "Abdulkadir Muhammad", publisher: "Citra Aditya Bakti", year: 2020, isbn: "978-602-200-455-2", category: "Hukum", total: 3, available: 3, location: "Rak F1", status: "tersedia" },

      // ── KESEHATAN ─────────────────────────────────────────────────
      { title: "Anatomi dan Fisiologi untuk Keperawatan", author: "Pearce Evelyn", publisher: "EGC", year: 2021, isbn: "978-602-014-291-7", category: "Kesehatan", total: 4, available: 4, location: "Rak G1", status: "tersedia" },
      { title: "Farmakologi Dasar dan Klinik", author: "Katzung", publisher: "EGC", year: 2020, isbn: "978-602-014-180-4", category: "Kesehatan", total: 3, available: 3, location: "Rak G1", status: "tersedia" },

      // ── PENDIDIKAN ────────────────────────────────────────────────
      { title: "Teori Belajar dan Pembelajaran", author: "Udin Syaefudin Saud", publisher: "Alfabeta", year: 2020, isbn: "978-602-289-345-7", category: "Pendidikan", total: 4, available: 4, location: "Rak H1", status: "tersedia" },
      { title: "Metodologi Penelitian Pendidikan", author: "Sugiyono", publisher: "Alfabeta", year: 2022, isbn: "978-602-289-450-8", category: "Pendidikan", total: 5, available: 5, location: "Rak H1", status: "tersedia" },
      { title: "Psikologi Pendidikan", author: "Abin Syamsuddin", publisher: "Rosda", year: 2021, isbn: "978-602-446-299-8", category: "Pendidikan", total: 3, available: 3, location: "Rak H2", status: "tersedia" },
    ];

    let added = 0;
    for (const book of books) {
      const exists = await ctx.db.query("books")
        .filter(q => q.eq(q.field("isbn"), book.isbn))
        .first();
      if (!exists) {
        await ctx.db.insert("books", book);
        added++;
      }
    }

    return `✅ Seed buku selesai. ${added} buku baru ditambahkan (${books.length - added} sudah ada).`;
  },
});
