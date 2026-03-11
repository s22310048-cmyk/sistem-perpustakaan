import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const getStudentPoints = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const mhs = await ctx.db.query("mahasiswa")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .first();
    if (!mhs) return { total: 0, history: [] };

    const entries = await ctx.db
      .query("reading_points")
      .withIndex("by_mahasiswaId", q => q.eq("mahasiswaId", mhs._id))
      .order("desc")
      .collect();

    const enriched = [];
    for (const e of entries) {
      const book = await ctx.db.get(e.bookId);
      enriched.push({ ...e, book });
    }

    const total = entries.reduce((acc, e) => acc + e.points, 0);
    return { total, history: enriched };
  },
});

// Tebus poin (redeem)
export const redeemPoints = mutation({
  args: { userId: v.id("users"), cost: v.number(), reward: v.string() },
  handler: async (ctx, args) => {
    const mhs = await ctx.db.query("mahasiswa")
      .withIndex("by_userId", q => q.eq("userId", args.userId))
      .first();
    if (!mhs) throw new Error("Profil mahasiswa tidak ditemukan.");

    const entries = await ctx.db
      .query("reading_points")
      .withIndex("by_mahasiswaId", q => q.eq("mahasiswaId", mhs._id))
      .collect();

    const total = entries.reduce((acc, e) => acc + e.points, 0);
    if (total < args.cost) throw new Error(`Poin tidak cukup. Poin Anda: ${total}`);

    // Kurangi poin dengan mencatat entri negatif
    const firstBook = entries[0]?.bookId;
    if (firstBook) {
      await ctx.db.insert("reading_points", {
        mahasiswaId: mhs._id,
        bookId: firstBook,
        points: -args.cost,
        review: `Tebus: ${args.reward}`,
        createdAt: new Date().toISOString(),
      });
    }

    await ctx.db.insert("notifications", {
      userId: args.userId,
      title: "🎁 Poin Berhasil Ditebus!",
      message: `Anda telah menebus ${args.cost} poin untuk hadiah: ${args.reward}.`,
      read: false,
      createdAt: new Date().toISOString(),
    });

    return { success: true };
  },
});
