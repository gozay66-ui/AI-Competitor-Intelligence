import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Competitor profiles - stores IG and GMaps info for each competitor.
 */
export const competitors = mysqlTable("competitors", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 256 }).notNull(),
  instagramUrl: varchar("instagramUrl", { length: 512 }),
  instagramHandle: varchar("instagramHandle", { length: 128 }),
  gmapsUrl: varchar("gmapsUrl", { length: 512 }),
  gmapsPlaceName: varchar("gmapsPlaceName", { length: 256 }),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Competitor = typeof competitors.$inferSelect;
export type InsertCompetitor = typeof competitors.$inferInsert;

/**
 * Target Market data entries.
 */
export const targetMarketEntries = mysqlTable("targetMarketEntries", {
  id: int("id").autoincrement().primaryKey(),
  competitorId: int("competitorId").notNull(),
  ageRange: varchar("ageRange", { length: 64 }),
  genderSplit: varchar("genderSplit", { length: 128 }),
  interests: varchar("interests", { length: 512 }),
  demographicNote: text("demographicNote"),
  sourceUrl: varchar("sourceUrl", { length: 512 }),
  sourceType: mysqlEnum("sourceType", ["instagram", "gmaps", "other"]).default("instagram"),
  commentQuote: text("commentQuote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TargetMarketEntry = typeof targetMarketEntries.$inferSelect;
export type InsertTargetMarketEntry = typeof targetMarketEntries.$inferInsert;

/**
 * High-Traffic Event Types data entries.
 */
export const eventTypeEntries = mysqlTable("eventTypeEntries", {
  id: int("id").autoincrement().primaryKey(),
  competitorId: int("competitorId").notNull(),
  eventName: varchar("eventName", { length: 256 }).notNull(),
  eventType: varchar("eventType", { length: 128 }).notNull(),
  engagementScore: int("engagementScore").default(0),
  visitCount: int("visitCount").default(0),
  notes: text("notes"),
  sourceUrl: varchar("sourceUrl", { length: 512 }),
  sourceType: mysqlEnum("sourceType", ["instagram", "gmaps", "other"]).default("instagram"),
  commentQuote: text("commentQuote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EventTypeEntry = typeof eventTypeEntries.$inferSelect;
export type InsertEventTypeEntry = typeof eventTypeEntries.$inferInsert;

/**
 * Artist Lineup Impact data entries.
 */
export const artistLineupEntries = mysqlTable("artistLineupEntries", {
  id: int("id").autoincrement().primaryKey(),
  competitorId: int("competitorId").notNull(),
  artistName: varchar("artistName", { length: 256 }).notNull(),
  artistType: varchar("artistType", { length: 128 }),
  engagementImpact: int("engagementImpact").default(0),
  visitImpact: int("visitImpact").default(0),
  eventDate: varchar("eventDate", { length: 64 }),
  notes: text("notes"),
  sourceUrl: varchar("sourceUrl", { length: 512 }),
  sourceType: mysqlEnum("sourceType", ["instagram", "gmaps", "other"]).default("instagram"),
  commentQuote: text("commentQuote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ArtistLineupEntry = typeof artistLineupEntries.$inferSelect;
export type InsertArtistLineupEntry = typeof artistLineupEntries.$inferInsert;

/**
 * Peak Days & Hours data entries.
 */
export const peakHoursEntries = mysqlTable("peakHoursEntries", {
  id: int("id").autoincrement().primaryKey(),
  competitorId: int("competitorId").notNull(),
  dayOfWeek: varchar("dayOfWeek", { length: 32 }),
  timeSlot: varchar("timeSlot", { length: 64 }),
  trafficLevel: mysqlEnum("trafficLevel", ["low", "medium", "high", "very_high"]).default("medium"),
  notes: text("notes"),
  sourceUrl: varchar("sourceUrl", { length: 512 }),
  sourceType: mysqlEnum("sourceType", ["instagram", "gmaps", "other"]).default("instagram"),
  commentQuote: text("commentQuote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PeakHoursEntry = typeof peakHoursEntries.$inferSelect;
export type InsertPeakHoursEntry = typeof peakHoursEntries.$inferInsert;

/**
 * Top Sales Data entries.
 */
export const topSalesEntries = mysqlTable("topSalesEntries", {
  id: int("id").autoincrement().primaryKey(),
  competitorId: int("competitorId").notNull(),
  periodName: varchar("periodName", { length: 256 }).notNull(),
  eventType: varchar("eventType", { length: 128 }),
  revenue: varchar("revenue", { length: 128 }),
  ticketSales: varchar("ticketSales", { length: 128 }),
  performanceMetric: text("performanceMetric"),
  notes: text("notes"),
  sourceUrl: varchar("sourceUrl", { length: 512 }),
  sourceType: mysqlEnum("sourceType", ["instagram", "gmaps", "other"]).default("instagram"),
  commentQuote: text("commentQuote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TopSalesEntry = typeof topSalesEntries.$inferSelect;
export type InsertTopSalesEntry = typeof topSalesEntries.$inferInsert;
