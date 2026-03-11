import { mutation } from "./_generated/server";

export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    // ── USERS ─────────────────────────────────────────────────────────
    const roles = [
      { name: "Budi Santoso", username: "mahasiswa", password: "123", role: "mahasiswa" },
      { name: "Siti Petugas", username: "staff", password: "123", role: "staff" },
      { name: "Dr. Kepala", username: "kepala", password: "123", role: "kepala_perpus" },
      { name: "Admin Sistem", username: "admin", password: "123", role: "administrasi" },
      { name: "Teknisi IT", username: "teknisi", password: "123", role: "teknisi" },
    ] as const;

    const userIds: Record<string, any> = {};
    for (const r of roles) {
      let u = await ctx.db.query("users").withIndex("by_username", q => q.eq("username", r.username)).first();
      if (!u) {
        const id = await ctx.db.insert("users", r);
        u = await ctx.db.get(id);
      }
      userIds[r.username] = u!._id;
    }

    // ── MAHASISWA PROFILE ─────────────────────────────────────────────
    const mhsExists = await ctx.db.query("mahasiswa").withIndex("by_userId", q => q.eq("userId", userIds["mahasiswa"])).first();
    if (!mhsExists) {
      await ctx.db.insert("mahasiswa", {
        userId: userIds["mahasiswa"],
        nim: "2100012345",
        nama: "Budi Santoso",
        fakultas: "Fakultas Teknik",
        prodi: "Informatika",
        email: "budi@kampus.ac.id",
      });
    }

    // ── BOOKS ─────────────────────────────────────────────────────────
    const books = [
      { title: "Pemrograman React Native", author: "Rizky Maulana", publisher: "Informatika", year: 2023, isbn: "978-602-111-001", category: "Buku Umum", total: 5, location: "Rak A1" },
      { title: "Struktur Data & Algoritma", author: "Sianipar R.H.", publisher: "Andi Offset", year: 2021, isbn: "978-602-111-002", category: "Buku Khusus", total: 3, location: "Rak A2" },
      { title: "Basis Data Relasional", author: "Dr. Ahmad Zaki", publisher: "Erlangga", year: 2022, isbn: "978-602-111-003", category: "Buku Umum", total: 4, location: "Rak B1" },
      { title: "Jaringan Komputer", author: "Forouzan", publisher: "McGraw-Hill", year: 2020, isbn: "978-602-111-004", category: "Buku Khusus", total: 2, location: "Rak B2" },
      { title: "Kalkulus Lanjut", author: "James Stewart", publisher: "Cengage", year: 2019, isbn: "978-602-111-005", category: "Buku Umum", total: 6, location: "Rak C1" },
    ];

    const bookIds: any[] = [];
    for (const b of books) {
      let existing = await ctx.db.query("books").filter(q => q.eq(q.field("isbn"), b.isbn)).first();
      if (!existing) {
        const id = await ctx.db.insert("books", { ...b, available: b.total, status: "tersedia" });
        existing = await ctx.db.get(id);
      }
      bookIds.push(existing!._id);
    }

    // ── ACTIVE LOAN ────────────────────────────────────────────────────
    const activeExists = await ctx.db.query("loans").withIndex("by_userId", q => q.eq("userId", userIds["mahasiswa"])).filter(q => q.eq(q.field("status"), "dipinjam")).first();
    if (!activeExists) {
      await ctx.db.insert("loans", {
        userId: userIds["mahasiswa"],
        bookId: bookIds[0],
        loanDate: new Date().toISOString(),
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
        status: "dipinjam",
      });
      // Update book stock
      const b = await ctx.db.get(bookIds[0]);
      if (b) await ctx.db.patch(bookIds[0], { available: b.available - 1 });
    }

    // ── NOTIFICATIONS ─────────────────────────────────────────────────
    const notifExists = await ctx.db.query("notifications").withIndex("by_userId", q => q.eq("userId", userIds["mahasiswa"])).first();
    if (!notifExists) {
      await ctx.db.insert("notifications", {
        userId: userIds["mahasiswa"],
        title: "Selamat Datang!",
        message: "Selamat datang di Sistem Perpustakaan Universitas. Selamat membaca!",
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    // ── RECOMMENDATIONS ───────────────────────────────────────────────
    const recExists = await ctx.db.query("recommendations").first();
    if (!recExists) {
      await ctx.db.insert("recommendations", { bookId: bookIds[1], recommendedBy: "sistem", reason: "Buku terpopuler bulan ini" });
      await ctx.db.insert("recommendations", { bookId: bookIds[2], recommendedBy: "fakultas", reason: "Referensi wajib matakuliah Basis Data" });
    }

    // ── MAHASISWA PROFILE FOR VISIT SCAN DEMO ─────────────────────────
    const mhsProfile = await ctx.db.query("mahasiswa").withIndex("by_nim", q => q.eq("nim", "2100012345")).first();
    if (mhsProfile) {
      const todayVisit = await ctx.db.query("visits").withIndex("by_mahasiswaId", q => q.eq("mahasiswaId", mhsProfile._id)).first();
      if (!todayVisit) {
        await ctx.db.insert("visits", {
          mahasiswaId: mhsProfile._id,
          visitTime: new Date().toISOString(),
          purpose: "Belajar / Membaca",
        });
      }
    }

    return "✅ Seed berhasil! Akun: mahasiswa/123, staff/123, kepala/123, admin/123, teknisi/123";
  },
});
