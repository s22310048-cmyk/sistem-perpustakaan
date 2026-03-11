import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const login = mutation({
  args: { 
    username: v.string(), 
    password: v.string(), 
    role: v.string() 
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .first();

    if (!user) {
      throw new Error("Pengguna tidak ditemukan");
    }

    // Note: Use proper hashing (like bcrypt in a real backend function if using convex edge actions)
    // For simplicity here, we compare directly (but you should use ctx.action for proper bcrypt hashing)
    if (user.password !== args.password) {
      throw new Error("Password salah");
    }

    if (args.role === 'admin' && !['staff', 'kepala_perpus', 'teknisi'].includes(user.role)) {
      throw new Error("Bukan akun Admin/Staff.");
    }
    if (args.role === 'mahasiswa' && user.role !== 'mahasiswa') {
      throw new Error("Bukan akun Mahasiswa.");
    }

    // In local development we don't need JWT if we just pass user data, 
    // but Convex provides its own auth if needed.
    return {
      user: {
        id_user: user._id,
        nama: user.nama,
        username: user.username,
        role: user.role,
        status: user.status
      },
      token: "convex_token" // Replace with real logic if needed
    };
  },
});

export const register = mutation({
  args: {
    nama: v.string(),
    username: v.string(),
    password: v.string(),
    email: v.optional(v.string()),
    nim: v.string(),
    fakultas: v.optional(v.string()),
    prodi: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .first();
    
    if (existing) {
      throw new Error("Username sudah terdaftar");
    }

    const userId = await ctx.db.insert("users", {
      nama: args.nama,
      username: args.username,
      password: args.password,
      role: "mahasiswa",
      status: "aktif",
    });

    await ctx.db.insert("mahasiswa", {
      nim: args.nim,
      nama: args.nama,
      fakultas: args.fakultas,
      prodi: args.prodi,
      email: args.email,
      userId: userId,
    });

    return { success: true };
  },
});
