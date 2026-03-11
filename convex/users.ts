import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const login = mutation({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_username", (q) => q.eq("username", args.username))
      .first();

    if (!user || user.password !== args.password) {
      throw new Error("Username atau password salah");
    }

    const mahasiswa = user.role === "mahasiswa" 
      ? await ctx.db.query("mahasiswa").withIndex("by_userId", q => q.eq("userId", user._id)).first()
      : null;

    return {
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
      mahasiswa: mahasiswa,
      token: "demo-token-" + user._id,
    };
  },
});

export const getMe = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    const mahasiswa = await ctx.db
      .query("mahasiswa")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
    return { user, mahasiswa };
  },
});

export const searchUsers = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    if (!args.query || args.query.length < 2) return [];
    const q = args.query.toLowerCase();
    const users = await ctx.db.query("users").collect();
    return users.filter(u =>
      u.name.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q)
    ).slice(0, 10);
  },
});
