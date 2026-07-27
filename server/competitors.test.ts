import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

// Mock the db module to avoid actual database calls
vi.mock("./db", () => ({
  listCompetitors: vi.fn().mockResolvedValue([]),
  getCompetitor: vi.fn().mockResolvedValue(null),
  createCompetitor: vi.fn().mockResolvedValue({ id: 1, name: "Test Venue", userId: 1, createdAt: new Date(), updatedAt: new Date() }),
  updateCompetitor: vi.fn().mockResolvedValue(undefined),
  deleteCompetitor: vi.fn().mockResolvedValue(undefined),
  listTargetMarket: vi.fn().mockResolvedValue([]),
  addTargetMarket: vi.fn().mockResolvedValue({ id: 1, competitorId: 1 }),
  deleteTargetMarket: vi.fn().mockResolvedValue(undefined),
  listEventTypes: vi.fn().mockResolvedValue([]),
  addEventType: vi.fn().mockResolvedValue({ id: 1, competitorId: 1 }),
  deleteEventType: vi.fn().mockResolvedValue(undefined),
  listArtistLineup: vi.fn().mockResolvedValue([]),
  addArtistLineup: vi.fn().mockResolvedValue({ id: 1, competitorId: 1 }),
  deleteArtistLineup: vi.fn().mockResolvedValue(undefined),
  listPeakHours: vi.fn().mockResolvedValue([]),
  addPeakHours: vi.fn().mockResolvedValue({ id: 1, competitorId: 1 }),
  deletePeakHours: vi.fn().mockResolvedValue(undefined),
  listTopSales: vi.fn().mockResolvedValue([]),
  addTopSales: vi.fn().mockResolvedValue({ id: 1, competitorId: 1 }),
  deleteTopSales: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [{ message: { content: "## Strategic Analysis\nTest summary content" } }],
  }),
}));

function createTestContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-openid",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as TrpcContext["res"],
  };
}

describe("competitors router", () => {
  it("lists competitors for authenticated user", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.competitors.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("creates a competitor profile with required fields", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.competitors.create({
      name: "Test Venue",
      instagramUrl: "https://instagram.com/testvenue",
      gmapsUrl: "https://maps.google.com/testvenue",
    });
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("name");
  });

  it("creates a competitor with minimal required field (name only)", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.competitors.create({
      name: "Minimal Venue",
    });
    expect(result).toHaveProperty("id");
    expect(result.name).toBeTruthy();
  });
});

describe("targetMarket router", () => {
  it("lists target market entries for a competitor", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.targetMarket.list({ competitorId: 1 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("adds a target market entry with source reference", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.targetMarket.add({
      competitorId: 1,
      ageRange: "21-30",
      genderSplit: "60% F / 40% M",
      interests: "EDM, Streetwear",
      sourceUrl: "https://instagram.com/p/test123",
      sourceType: "instagram",
      commentQuote: "Great crowd, mostly young professionals",
    });
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("competitorId");
  });

  it("deletes a target market entry", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.targetMarket.delete({ id: 1 });
    expect(result).toEqual({ success: true });
  });
});

describe("eventTypes router", () => {
  it("lists event types for a competitor", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.eventTypes.list({ competitorId: 1 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("adds an event type entry", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.eventTypes.add({
      competitorId: 1,
      eventName: "Neon Nights",
      eventType: "Club Night",
      engagementScore: 85,
      visitCount: 500,
      sourceUrl: "https://instagram.com/p/event123",
      sourceType: "instagram",
      commentQuote: "Best DJ night ever!",
    });
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("competitorId");
  });
});

describe("artistLineup router", () => {
  it("lists artist lineup entries", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.artistLineup.list({ competitorId: 1 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("adds an artist lineup entry with engagement metrics", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.artistLineup.add({
      competitorId: 1,
      artistName: "DJ Snake",
      artistType: "DJ",
      engagementImpact: 95,
      visitImpact: 90,
      eventDate: "Jan 15, 2024",
      sourceUrl: "https://instagram.com/p/artist123",
      sourceType: "instagram",
      commentQuote: "This artist always fills the venue",
    });
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("competitorId");
  });
});

describe("peakHours router", () => {
  it("lists peak hours entries", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.peakHours.list({ competitorId: 1 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("adds a peak hours entry with traffic level", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.peakHours.add({
      competitorId: 1,
      dayOfWeek: "Saturday",
      timeSlot: "22:00-23:00",
      trafficLevel: "very_high",
      sourceUrl: "https://maps.google.com/review/123",
      sourceType: "gmaps",
      commentQuote: "Always packed on Saturday nights",
    });
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("competitorId");
  });

  it("accepts all valid traffic levels", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const levels = ["low", "medium", "high", "very_high"] as const;
    for (const level of levels) {
      const result = await caller.peakHours.add({
        competitorId: 1,
        dayOfWeek: "Friday",
        timeSlot: "21:00-22:00",
        trafficLevel: level,
      });
      expect(result).toHaveProperty("id");
    }
  });
});

describe("topSales router", () => {
  it("lists top sales entries", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.topSales.list({ competitorId: 1 });
    expect(Array.isArray(result)).toBe(true);
  });

  it("adds a top sales entry with revenue data", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.topSales.add({
      competitorId: 1,
      periodName: "NYE 2024",
      eventType: "Festival",
      revenue: "Rp 500,000,000",
      ticketSales: "2,500 tickets",
      performanceMetric: "Sold out in 3 hours",
      sourceUrl: "https://instagram.com/p/sales123",
      sourceType: "instagram",
      commentQuote: "Incredible value for money",
    });
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("competitorId");
  });
});

describe("intelligence router", () => {
  it("generates AI intelligence summary from competitor data", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // Mock getCompetitor to return a competitor
    const { getCompetitor } = await import("./db");
    vi.mocked(getCompetitor).mockResolvedValueOnce({
      id: 1,
      name: "Test Venue",
      userId: 1,
      instagramUrl: "https://instagram.com/testvenue",
      instagramHandle: "@testvenue",
      gmapsUrl: "https://maps.google.com/testvenue",
      gmapsPlaceName: "Test Venue",
      description: "A test venue",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await caller.intelligence.generate({ competitorId: 1 });
    expect(result).toHaveProperty("summary");
    expect(result).toHaveProperty("generatedAt");
    expect(typeof result.summary).toBe("string");
  });

  it("throws error when competitor not found", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const { getCompetitor } = await import("./db");
    vi.mocked(getCompetitor).mockResolvedValueOnce(null);

    await expect(
      caller.intelligence.generate({ competitorId: 999 })
    ).rejects.toThrow();
  });
});

describe("auth router", () => {
  it("returns current user info", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toHaveProperty("id");
    expect(result).toHaveProperty("name");
  });
});
