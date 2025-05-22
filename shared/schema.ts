import { pgTable, text, serial, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User schema for authentication and preferences
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Product schema for storing product information
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  price: text("price").notNull(),
  imageUrl: text("image_url").notNull(),
  sourceUrl: text("source_url").notNull(),
  affiliateLink: text("affiliate_link").notNull(),
  source: text("source").notNull(), // Amazon, Admitad, Impact
  category: text("category").notNull(),
  featureVector: jsonb("feature_vector"), // For visual search similarity
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// SearchHistory schema for storing user search history
export const searchHistory = pgTable("search_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  searchQuery: text("search_query"),
  imageUrl: text("image_url"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Categories schema for managing product categories
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  icon: text("icon").notNull(),
  active: boolean("active").default(true).notNull(),
});

// AffiliateSettings schema for managing affiliate source settings
export const affiliateSettings = pgTable("affiliate_settings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  apiKey: text("api_key"),
  secret: text("secret"),
  accountId: text("account_id"),
  affiliateTag: text("affiliate_tag"),
  active: boolean("active").default(true).notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertProductSchema = createInsertSchema(products).omit({ id: true, createdAt: true });
export const insertSearchHistorySchema = createInsertSchema(searchHistory).omit({ id: true, timestamp: true });
export const insertCategorySchema = createInsertSchema(categories).omit({ id: true });
export const insertAffiliateSettingsSchema = createInsertSchema(affiliateSettings).omit({ id: true });

// Type definitions
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;

export type SearchHistory = typeof searchHistory.$inferSelect;
export type InsertSearchHistory = z.infer<typeof insertSearchHistorySchema>;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type AffiliateSetting = typeof affiliateSettings.$inferSelect;
export type InsertAffiliateSetting = z.infer<typeof insertAffiliateSettingsSchema>;
