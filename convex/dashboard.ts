import { v } from "convex/values";
import { query } from "./_generated/server";

export const getStudentDashboard = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    // 1. Profil Mahasiswa
    const profile = await ctx.db
      .query("mahasiswa")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    
    const user = await ctx.db.get(args.userId);

    // 2. Transaksi & Statistik
    const allTransactions = await ctx.db
      .query("transactions")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    const currentLoans = [];
    const historyCount = allTransactions.filter(t => t.status === "dikembalikan").length;
    
    for (const t of allTransactions) {
      if (t.status === "dipinjam") {
        const book = await ctx.db.get(t.bookId);
        currentLoans.push({
          ...t,
          judul: book?.judul || "Buku tidak diketahui",
          penulis: book?.penulis || "Tidak diketahui",
          // Indikator keterlambatan sederhana
          isLate: new Date(t.tanggal_jatuh_tempo) < new Date(),
        });
      }
    }

    // 3. Poin Membaca
    const pointsData = await ctx.db
      .query("points")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    // 4. Kunjungan
    const visits = await ctx.db
      .query("visits")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .collect();

    // 5. Notifikasi
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(5);

    // 6. Rekomendasi (Sederhana: Ambil buku dengan rating tinggi)
    const recommendations = await ctx.db
      .query("books")
      .order("desc")
      .take(5);

    // 7. Aktivitas Terakhir (Gabungan dari transaksi terakhir)
    const recentActivity = allTransactions
      .sort((a, b) => new Date(b.tanggal_pinjam).getTime() - new Date(a.tanggal_pinjam).getTime())
      .slice(0, 5);

    const enrichedActivity = await Promise.all(recentActivity.map(async (act) => {
      const b = await ctx.db.get(act.bookId);
      return {
        ...act,
        judul: b?.judul,
      };
    }));

    return {
      studentInfo: {
        nama: profile?.nama || user?.nama,
        nim: profile?.nim || "-",
        fakultas: profile?.fakultas || "-",
        prodi: profile?.prodi || "-",
        avatar: user?.avatar_url || null,
      },
      stats: {
        dipinjam: currentLoans.length,
        riwayat: historyCount,
        poin: pointsData?.total_points || 0,
        kunjungan: visits.length,
      },
      currentLoans,
      notifications,
      recommendations,
      pointsHistory: pointsData?.history || [],
      recentActivity: enrichedActivity,
    };
  },
});
