import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

// Ambil semua buku (dengan filter opsional)
export const list = query({
  args: { searchTerm: v.optional(v.string()), category: v.optional(v.string()) },
  handler: async (ctx, args) => {
    let books = await ctx.db.query("books").collect();
    if (args.searchTerm) {
      const q = args.searchTerm.toLowerCase();
      books = books.filter(b =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q)
      );
    }
    if (args.category) {
      books = books.filter(b => b.category === args.category);
    }
    return books;
  },
});

export const getById = query({
  args: { bookId: v.id("books") },
  handler: async (ctx, args) => ctx.db.get(args.bookId),
});

export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    const books = await ctx.db.query("books").collect();
    const cats = [...new Set(books.map(b => b.category))];
    return cats;
  }
});

export const getRecommendations = query({
  args: {},
  handler: async (ctx) => {
    const recs = await ctx.db.query("recommendations").collect();
    const books = [];
    for (const rec of recs) {
      const book = await ctx.db.get(rec.bookId);
      if (book) books.push({ ...book, reason: rec.reason });
    }
    if (books.length === 0) {
      // fallback: return 5 books with most available
      const all = await ctx.db.query("books").collect();
      return all.slice(0, 5);
    }
    return books;
  },
});

// Staff/Admin: Tambah buku baru
export const addBook = mutation({
  args: {
    title: v.string(),
    author: v.string(),
    publisher: v.string(),
    year: v.number(),
    isbn: v.string(),
    category: v.string(),
    total: v.number(),
    location: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("books", {
      ...args,
      available: args.total,
      status: "tersedia",
    });
  },
});

// Staff/Admin: Edit buku
export const updateBook = mutation({
  args: {
    bookId: v.id("books"),
    title: v.optional(v.string()),
    author: v.optional(v.string()),
    publisher: v.optional(v.string()),
    year: v.optional(v.number()),
    category: v.optional(v.string()),
    total: v.optional(v.number()),
    available: v.optional(v.number()),
    location: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, { bookId, ...updates }) => {
    const filtered = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
    await ctx.db.patch(bookId, filtered);
  },
});

// Staff/Admin: Hapus buku
export const deleteBook = mutation({
  args: { bookId: v.id("books") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.bookId);
  },
});
