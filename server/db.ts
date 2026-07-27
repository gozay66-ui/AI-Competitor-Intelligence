import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users, competitors, targetMarketEntries, eventTypeEntries,
  artistLineupEntries, peakHoursEntries, topSalesEntries,
  type InsertCompetitor, type InsertTargetMarketEntry,
  type InsertEventTypeEntry, type InsertArtistLineupEntry,
  type InsertPeakHoursEntry, type InsertTopSalesEntry,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}



// ============ COMPETITORS ============

export async function listCompetitors(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(competitors).where(eq(competitors.userId, userId)).orderBy(competitors.updatedAt);
}

export async function getCompetitor(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(competitors).where(eq(competitors.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCompetitor(input: InsertCompetitor) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(competitors).values(input);
  return { id: Number(result[0].insertId) };
}

export async function updateCompetitor(id: number, input: Partial<InsertCompetitor>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(competitors).set(input).where(eq(competitors.id, id));
}

export async function deleteCompetitor(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(competitors).where(eq(competitors.id, id));
}

// ============ TARGET MARKET ============

export async function listTargetMarket(competitorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(targetMarketEntries).where(eq(targetMarketEntries.competitorId, competitorId));
}

export async function addTargetMarket(input: InsertTargetMarketEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(targetMarketEntries).values(input);
  return { id: Number(result[0].insertId) };
}

export async function updateTargetMarket(id: number, input: Partial<InsertTargetMarketEntry>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(targetMarketEntries).set(input).where(eq(targetMarketEntries.id, id));
}

export async function deleteTargetMarket(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(targetMarketEntries).where(eq(targetMarketEntries.id, id));
}

// ============ EVENT TYPES ============

export async function listEventTypes(competitorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(eventTypeEntries).where(eq(eventTypeEntries.competitorId, competitorId));
}

export async function addEventType(input: InsertEventTypeEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(eventTypeEntries).values(input);
  return { id: Number(result[0].insertId) };
}

export async function updateEventType(id: number, input: Partial<InsertEventTypeEntry>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(eventTypeEntries).set(input).where(eq(eventTypeEntries.id, id));
}

export async function deleteEventType(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(eventTypeEntries).where(eq(eventTypeEntries.id, id));
}

// ============ ARTIST LINEUP ============

export async function listArtistLineup(competitorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(artistLineupEntries).where(eq(artistLineupEntries.competitorId, competitorId));
}

export async function addArtistLineup(input: InsertArtistLineupEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(artistLineupEntries).values(input);
  return { id: Number(result[0].insertId) };
}

export async function updateArtistLineup(id: number, input: Partial<InsertArtistLineupEntry>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(artistLineupEntries).set(input).where(eq(artistLineupEntries.id, id));
}

export async function deleteArtistLineup(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(artistLineupEntries).where(eq(artistLineupEntries.id, id));
}

// ============ PEAK HOURS ============

export async function listPeakHours(competitorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(peakHoursEntries).where(eq(peakHoursEntries.competitorId, competitorId));
}

export async function addPeakHours(input: InsertPeakHoursEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(peakHoursEntries).values(input);
  return { id: Number(result[0].insertId) };
}

export async function updatePeakHours(id: number, input: Partial<InsertPeakHoursEntry>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(peakHoursEntries).set(input).where(eq(peakHoursEntries.id, id));
}

export async function deletePeakHours(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(peakHoursEntries).where(eq(peakHoursEntries.id, id));
}

// ============ TOP SALES ============

export async function listTopSales(competitorId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(topSalesEntries).where(eq(topSalesEntries.competitorId, competitorId));
}

export async function addTopSales(input: InsertTopSalesEntry) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(topSalesEntries).values(input);
  return { id: Number(result[0].insertId) };
}

export async function updateTopSales(id: number, input: Partial<InsertTopSalesEntry>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(topSalesEntries).set(input).where(eq(topSalesEntries.id, id));
}

export async function deleteTopSales(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(topSalesEntries).where(eq(topSalesEntries.id, id));
}
