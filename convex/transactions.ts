import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const borrowBook = mutation({
  args: { 
    userId: v.id("users"), 
    bookId: v.id("books") 
  },
  handler: async (ctx, args) => {
    // 1. Cek User (mahasiswa)
    const mahasiswas = await ctx.db
      .query("mahasiswa")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    
    if (!mahasiswas) throw new Error("Mahasiswa tidak ditemukan");

    // 2. Cek limit peminjaman
    const activeLoans = await ctx.db
      .query("transactions")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .filter((q) => q.eq(q.field("status"), "dipinjam"))
      .collect();

    if (activeLoans.length > 0) {
      throw new Error("Anda hanya diperbolehkan meminjam 1 buku.");
    }

    // 3. Cek ketersediaan buku
    const book = await ctx.db.get(args.bookId);
    if (!book || book.jumlah_tersedia < 1) {
      throw new Error("Buku tidak tersedia untuk dipinjam.");
    }

    // 4. Catat transaksi
    const now = new Date();
    const dueDate = new Date();
    dueDate.setDate(now.getDate() + 3); // 3 hari durasi

    await ctx.db.insert("transactions", {
      userId: args.userId,
      bookId: args.bookId,
      tanggal_pinjam: now.toISOString(),
      tanggal_jatuh_tempo: dueDate.toISOString(),
      status: "dipinjam",
    });

    // 5. Update stok buku
    await ctx.db.patch(args.bookId, {
      jumlah_tersedia: book.jumlah_tersedia - 1,
      status_buku: (book.jumlah_tersedia - 1 === 0) ? "dipinjam" : "tersedia",
    });

    return { success: true };
  },
});

export const returnBook = mutation({
  args: { transactionId: v.id("transactions") },
  handler: async (ctx, args) => {
    const loan = await ctx.db.get(args.transactionId);
    if (!loan || loan.status !== "dipinjam") throw new Error("Peminjaman tidak valid.");

    const now = new Date();
    const dueDate = new Date(loan.tanggal_jatuh_tempo);
    
    // Hitung denda
    let denda = 0;
    if (now > dueDate) {
      const diffTime = Math.abs(now.getTime() - dueDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      denda = diffDays * 1000;
    }

    // Update transaksi
    await ctx.db.patch(args.transactionId, {
      status: "dikembalikan",
      tanggal_kembali: now.toISOString(),
      denda: denda,
    });

    // Update stok buku
    const book = await ctx.db.get(loan.bookId);
    if (book) {
      await ctx.db.patch(loan.bookId, {
        jumlah_tersedia: book.jumlah_tersedia + 1,
        status_buku: "tersedia",
      });
    }

    return { success: true, denda: denda };
  },
});

export const getHistory = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const loans = await ctx.db
      .query("transactions")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();

    // Join with book data (simple approach)
    const enriched = await Promise.all(loans.map(async (l) => {
      const b = await ctx.db.get(l.bookId);
      return { 
        ...l, 
        judul: b?.judul || "Buku tidak diketahui", 
        penulis: b?.penulis || "Tidak diketahui" 
      };
    }));

    return enriched;
  },
});
