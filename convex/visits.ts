import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Rekam kedatangan pengunjung (scan ID)
export const recordVisit = mutation({
  args: {
    nim: v.string(),
    purpose: v.string(),
  },
  handler: async (ctx, args) => {
    // Cari mahasiswa berdasarkan NIM
    const mhs = await ctx.db
      .query("mahasiswa")
      .withIndex("by_nim", q => q.eq("nim", args.nim))
      .first();
    if (!mhs) throw new Error(`Mahasiswa dengan NIM ${args.nim} tidak ditemukan.`);

    const visitId = await ctx.db.insert("visits", {
      mahasiswaId: mhs._id,
      visitTime: new Date().toISOString(),
      purpose: args.purpose,
    });

    return { visitId, nama: mhs.nama, nim: mhs.nim, fakultas: mhs.fakultas };
  },
});

export const getTodayVisits = query({
  args: {},
  handler: async (ctx) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const visits = await ctx.db.query("visits").collect();
    const todayVisits = visits.filter(v => new Date(v.visitTime) >= today);

    const result = [];
    for (const visit of todayVisits) {
      const mhs = await ctx.db.get(visit.mahasiswaId);
      result.push({ ...visit, mhs });
    }
    return result.sort((a, b) => new Date(b.visitTime).getTime() - new Date(a.visitTime).getTime());
  },
});

export const getAllVisits = query({
  args: {},
  handler: async (ctx) => {
    const visits = await ctx.db.query("visits").collect();
    const result = [];
    for (const visit of visits) {
      const mhs = await ctx.db.get(visit.mahasiswaId);
      result.push({ ...visit, mhs });
    }
    return result.sort((a, b) => new Date(b.visitTime).getTime() - new Date(a.visitTime).getTime());
  },
});
