import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ─── BORROWING ───────────────────────────────────────────────────

export const borrowBook = mutation({
  args: {
    userId: v.id("users"),
    bookId: v.id("books"),
  },
  handler: async (ctx, args) => {
    // Cek limit: 1 buku aktif per mahasiswa
    const active = await ctx.db
      .query("loans")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .filter(q => q.eq(q.field("status"), "dipinjam"))
      .collect();
    if (active.length > 0) throw new Error("Anda sudah memiliki buku yang dipinjam.");

    const book = await ctx.db.get(args.bookId);
    if (!book || book.available < 1) throw new Error("Buku tidak tersedia.");

    const durationDays = book.category === "Buku Khusus" ? 3 : 7;
    const now = new Date();
    const due = new Date(now);
    due.setDate(due.getDate() + durationDays);

    const loanId = await ctx.db.insert("loans", {
      userId: args.userId,
      bookId: args.bookId,
      loanDate: now.toISOString(),
      dueDate: due.toISOString(),
      status: "dipinjam",
    });

    await ctx.db.patch(args.bookId, {
      available: book.available - 1,
      status: book.available - 1 === 0 ? "habis" : "tersedia",
    });

    // Kirim notifikasi ke user
    await ctx.db.insert("notifications", {
      userId: args.userId,
      title: "Peminjaman Berhasil",
      message: `Buku "${book.title}" berhasil dipinjam. Kembalikan sebelum ${due.toLocaleDateString("id-ID")}.`,
      read: false,
      createdAt: now.toISOString(),
    });

    return loanId;
  },
});

// Staff mencatat pengembalian (by loanId)
export const returnBook = mutation({
  args: { loanId: v.id("loans") },
  handler: async (ctx, args) => {
    const loan = await ctx.db.get(args.loanId);
    if (!loan || loan.status !== "dipinjam") throw new Error("Peminjaman tidak ditemukan.");

    const now = new Date();
    const due = new Date(loan.dueDate);
    const isLate = now > due;

    const daysDiff = isLate
      ? Math.ceil((now.getTime() - due.getTime()) / (1000 * 60 * 60 * 24))
      : 0;
    const fine = daysDiff * 20000; // Rp20.000/hari

    await ctx.db.patch(args.loanId, {
      status: isLate ? "terlambat" : "dikembalikan",
      returnDate: now.toISOString(),
    });

    if (isLate) {
      await ctx.db.insert("fines", {
        loanId: args.loanId,
        amount: fine,
        paymentStatus: "belum_bayar",
      });

      await ctx.db.insert("notifications", {
        userId: loan.userId,
        title: "⚠️ Buku Terlambat Dikembalikan",
        message: `Terlambat ${daysDiff} hari. Denda: Rp${fine.toLocaleString("id-ID")}.`,
        read: false,
        createdAt: now.toISOString(),
      });
    }

    // Kembalikan stok buku
    const book = await ctx.db.get(loan.bookId);
    if (book) {
      await ctx.db.patch(loan.bookId, {
        available: book.available + 1,
        status: "tersedia",
      });
    }

    // Tambah poin membaca jika tidak terlambat
    if (!isLate) {
      const mhs = await ctx.db.query("mahasiswa")
        .withIndex("by_userId", q => q.eq("userId", loan.userId))
        .first();
      if (mhs) {
        await ctx.db.insert("reading_points", {
          mahasiswaId: mhs._id,
          bookId: loan.bookId,
          points: 10,
          createdAt: now.toISOString(),
        });
      }
    }

    return { isLate, daysDiff, fine };
  },
});

// ─── QUERIES ────────────────────────────────────────────────────

export const getActiveLoans = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .filter(q => q.eq(q.field("status"), "dipinjam"))
      .collect();
    return await enrichLoans(ctx, loans);
  },
});

export const getHistory = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .order("desc")
      .collect();
    return await enrichLoans(ctx, loans);
  },
});

export const getAllActiveLoans = query({
  args: {},
  handler: async (ctx) => {
    const loans = await ctx.db
      .query("loans")
      .filter(q => q.eq(q.field("status"), "dipinjam"))
      .collect();
    const result = [];
    for (const loan of loans) {
      const book = await ctx.db.get(loan.bookId);
      const user = await ctx.db.get(loan.userId);
      result.push({ ...loan, book, user });
    }
    return result;
  },
});

export const getLoanById = query({
  args: { loanId: v.id("loans") },
  handler: async (ctx, args) => {
    const loan = await ctx.db.get(args.loanId);
    if (!loan) return null;
    const book = await ctx.db.get(loan.bookId);
    const user = await ctx.db.get(loan.userId);
    return { ...loan, book, user };
  },
});

export const getFinesForUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const loans = await ctx.db
      .query("loans")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .collect();
    const fines = [];
    for (const loan of loans) {
      const fine = await ctx.db
        .query("fines")
        .withIndex("by_loanId", q => q.eq("loanId", loan._id))
        .first();
      if (fine) {
        const book = await ctx.db.get(loan.bookId);
        fines.push({ ...fine, loan, book });
      }
    }
    return fines;
  },
});

export const payFine = mutation({
  args: { fineId: v.id("fines") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.fineId, {
      paymentStatus: "lunas",
      paymentDate: new Date().toISOString(),
    });
  },
});

// Laporan: statistik total
export const getReportStats = query({
  args: {},
  handler: async (ctx) => {
    const allLoans = await ctx.db.query("loans").collect();
    const allUsers = await ctx.db.query("users").collect();
    const allBooks = await ctx.db.query("books").collect();
    const allFines = await ctx.db.query("fines").collect();
    const visits = await ctx.db.query("visits").collect();

    const activeLoans = allLoans.filter(l => l.status === "dipinjam");
    const lateLoans = allLoans.filter(l => l.status === "terlambat");
    const unpaidFines = allFines.filter(f => f.paymentStatus === "belum_bayar");
    const totalFineAmount = unpaidFines.reduce((acc, f) => acc + f.amount, 0);

    return {
      totalUsers: allUsers.length,
      totalBooks: allBooks.length,
      totalLoans: allLoans.length,
      activeLoans: activeLoans.length,
      lateLoans: lateLoans.length,
      totalVisits: visits.length,
      unpaidFines: unpaidFines.length,
      totalFineAmount,
    };
  },
});

// Helper
async function enrichLoans(ctx: any, loans: any[]) {
  const result = [];
  for (const loan of loans) {
    const book = await ctx.db.get(loan.bookId);
    const now = new Date();
    const due = new Date(loan.dueDate);
    const daysLeft = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    result.push({ ...loan, book, daysLeft });
  }
  return result;
}
