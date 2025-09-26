import { pgEnum, pgTable, text, timestamp, uuid, varchar, boolean, integer, json } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// 角色枚举：system=系统管理员，admin=普通管理员
export const adminRole = pgEnum("admin_role", ["system", "admin"]);

// 管理员用户表（为兼容Postgres命名，实际表名使用下划线）
export const adminUsers = pgTable("admin_users", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  // 使用 scrypt 派生密钥：格式 scrypt:<salt>:<hex>
  passwordHash: text("password_hash").notNull(),
  role: adminRole("role").notNull().default("admin"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().default(sql`now()`),
});

// 会话表（7天有效期）
export const adminSessions = pgTable("admin_sessions", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  userId: uuid("user_id").notNull().references(() => adminUsers.id, { onDelete: "cascade" }),
  // 随机的会话token（uuid），同时也作为cookie的值
  sessionToken: varchar("session_token", { length: 128 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export type AdminUser = typeof adminUsers.$inferSelect;
export type NewAdminUser = typeof adminUsers.$inferInsert;
export type AdminSession = typeof adminSessions.$inferSelect;
export type NewAdminSession = typeof adminSessions.$inferInsert;

// Supabase 中的 words 表（public.words）
// 注意列名大小写需与现有表一致（使用双引号），否则 Postgres 将区分大小写
export const words = pgTable("words", {
  wordRank: integer("wordRank").notNull(),
  headWord: text("headWord"),
  content: json("content"), // Supabase 定义为 json（非 jsonb）
  bookId: text("bookId"),
});

export type Word = typeof words.$inferSelect;

// 单词书表 books
export const books = pgTable("books", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  wordsCount: integer("words_count").notNull().default(0),
  coverUrl: text("cover_url"),
  bookId: varchar("book_id", { length: 128 }).notNull().unique(),
  // 以 text[] 存储标签；UI 用逗号分隔字符串进行转换
  tags: text("tags").array(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().default(sql`now()`),
});

export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;
