import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    username: v.string(),
    password: v.string(),
    role: v.union(v.literal("mahasiswa"), v.literal("staff"), v.literal("kepala_perpus"), v.literal("teknisi")),
  }).index("by_username", ["username"]),

  mahasiswa: defineTable({
    userId: v.id("users"),
    nim: v.string(),
    nama: v.string(),
    fakultas: v.string(),
    prodi: v.string(),
    email: v.string(),
  }).index("by_userId", ["userId"]).index("by_nim", ["nim"]),

  books: defineTable({
    title: v.string(),
    author: v.string(),
    publisher: v.string(),
    year: v.number(),
    isbn: v.string(),
    category: v.string(),
    total: v.number(),
    available: v.number(),
    location: v.string(),
    status: v.string(), // "tersedia", "habis"
  }).index("by_category", ["category"]),

  loans: defineTable({
    userId: v.id("users"),
    bookId: v.id("books"),
    loanDate: v.string(),
    dueDate: v.string(),
    returnDate: v.optional(v.string()),
    status: v.string(), // "dipinjam", "dikembalikan", "terlambat"
  }).index("by_userId", ["userId"]),

  fines: defineTable({
    loanId: v.id("loans"),
    amount: v.number(),
    paymentStatus: v.string(), // "belum_bayar", "lunas"
    paymentDate: v.optional(v.string()),
  }).index("by_loanId", ["loanId"]),

  visits: defineTable({
    mahasiswaId: v.id("mahasiswa"),
    visitTime: v.string(),
    purpose: v.string(),
  }).index("by_mahasiswaId", ["mahasiswaId"]),

  ratings: defineTable({
    bookId: v.id("books"),
    mahasiswaId: v.id("mahasiswa"),
    rating: v.number(),
    comment: v.string(),
    createdAt: v.string(),
  }).index("by_bookId", ["bookId"]),

  recommendations: defineTable({
    bookId: v.id("books"),
    recommendedBy: v.string(), // "sistem", "fakultas"
    reason: v.string(),
  }),

  notifications: defineTable({
    userId: v.id("users"),
    title: v.string(),
    message: v.string(),
    read: v.boolean(),
    createdAt: v.string(),
  }).index("by_userId", ["userId"]),

  reading_points: defineTable({
    mahasiswaId: v.id("mahasiswa"),
    bookId: v.id("books"),
    points: v.number(),
    review: v.optional(v.string()),
    createdAt: v.string(),
  }).index("by_mahasiswaId", ["mahasiswaId"]),
});
