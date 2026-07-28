import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  listCompetitors, getCompetitor, createCompetitor, updateCompetitor, deleteCompetitor,
  listTargetMarket, addTargetMarket, updateTargetMarket, deleteTargetMarket,
  listEventTypes, addEventType, updateEventType, deleteEventType,
  listArtistLineup, addArtistLineup, updateArtistLineup, deleteArtistLineup,
  listPeakHours, addPeakHours, updatePeakHours, deletePeakHours,
  listTopSales, addTopSales, updateTopSales, deleteTopSales,
} from "./db";
import { invokeLLM } from "./_core/llm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { runResearch } from "./research";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  research: router({
    start: publicProcedure.input(z.object({
      instagramUrl: z.string().url(),
      googleMapsUrl: z.string().url(),
      periodDays: z.union([z.literal(30), z.literal(90), z.literal(180)]),
    })).mutation(async ({ input }) => {
      try {
        return await runResearch(input);
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: error instanceof Error ? error.message : "Riset tidak dapat dimulai.",
        });
      }
    }),
  }),

  // ============ COMPETITORS ============
  competitors: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return listCompetitors(ctx.user.id);
    }),
    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return getCompetitor(input.id);
    }),
    create: protectedProcedure.input(z.object({
      name: z.string().min(1),
      instagramUrl: z.string().optional(),
      instagramHandle: z.string().optional(),
      gmapsUrl: z.string().optional(),
      gmapsPlaceName: z.string().optional(),
      description: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      return createCompetitor({ ...input, userId: ctx.user.id });
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      name: z.string().optional(),
      instagramUrl: z.string().optional(),
      instagramHandle: z.string().optional(),
      gmapsUrl: z.string().optional(),
      gmapsPlaceName: z.string().optional(),
      description: z.string().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateCompetitor(id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await deleteCompetitor(input.id);
      return { success: true };
    }),
  }),

  // ============ TARGET MARKET ============
  targetMarket: router({
    list: protectedProcedure.input(z.object({ competitorId: z.number() })).query(async ({ input }) => {
      return listTargetMarket(input.competitorId);
    }),
    add: protectedProcedure.input(z.object({
      competitorId: z.number(),
      ageRange: z.string().optional(),
      genderSplit: z.string().optional(),
      interests: z.string().optional(),
      demographicNote: z.string().optional(),
      sourceUrl: z.string().optional(),
      sourceType: z.enum(["instagram", "gmaps", "other"]).optional(),
      commentQuote: z.string().optional(),
    })).mutation(async ({ input }) => {
      return addTargetMarket(input);
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      ageRange: z.string().optional(),
      genderSplit: z.string().optional(),
      interests: z.string().optional(),
      demographicNote: z.string().optional(),
      sourceUrl: z.string().optional(),
      sourceType: z.enum(["instagram", "gmaps", "other"]).optional(),
      commentQuote: z.string().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateTargetMarket(id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await deleteTargetMarket(input.id);
      return { success: true };
    }),
  }),

  // ============ EVENT TYPES ============
  eventTypes: router({
    list: protectedProcedure.input(z.object({ competitorId: z.number() })).query(async ({ input }) => {
      return listEventTypes(input.competitorId);
    }),
    add: protectedProcedure.input(z.object({
      competitorId: z.number(),
      eventName: z.string().min(1),
      eventType: z.string().min(1),
      engagementScore: z.number().optional(),
      visitCount: z.number().optional(),
      notes: z.string().optional(),
      sourceUrl: z.string().optional(),
      sourceType: z.enum(["instagram", "gmaps", "other"]).optional(),
      commentQuote: z.string().optional(),
    })).mutation(async ({ input }) => {
      return addEventType(input);
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      eventName: z.string().optional(),
      eventType: z.string().optional(),
      engagementScore: z.number().optional(),
      visitCount: z.number().optional(),
      notes: z.string().optional(),
      sourceUrl: z.string().optional(),
      sourceType: z.enum(["instagram", "gmaps", "other"]).optional(),
      commentQuote: z.string().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateEventType(id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await deleteEventType(input.id);
      return { success: true };
    }),
  }),

  // ============ ARTIST LINEUP ============
  artistLineup: router({
    list: protectedProcedure.input(z.object({ competitorId: z.number() })).query(async ({ input }) => {
      return listArtistLineup(input.competitorId);
    }),
    add: protectedProcedure.input(z.object({
      competitorId: z.number(),
      artistName: z.string().min(1),
      artistType: z.string().optional(),
      engagementImpact: z.number().optional(),
      visitImpact: z.number().optional(),
      eventDate: z.string().optional(),
      notes: z.string().optional(),
      sourceUrl: z.string().optional(),
      sourceType: z.enum(["instagram", "gmaps", "other"]).optional(),
      commentQuote: z.string().optional(),
    })).mutation(async ({ input }) => {
      return addArtistLineup(input);
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      artistName: z.string().optional(),
      artistType: z.string().optional(),
      engagementImpact: z.number().optional(),
      visitImpact: z.number().optional(),
      eventDate: z.string().optional(),
      notes: z.string().optional(),
      sourceUrl: z.string().optional(),
      sourceType: z.enum(["instagram", "gmaps", "other"]).optional(),
      commentQuote: z.string().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateArtistLineup(id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await deleteArtistLineup(input.id);
      return { success: true };
    }),
  }),

  // ============ PEAK HOURS ============
  peakHours: router({
    list: protectedProcedure.input(z.object({ competitorId: z.number() })).query(async ({ input }) => {
      return listPeakHours(input.competitorId);
    }),
    add: protectedProcedure.input(z.object({
      competitorId: z.number(),
      dayOfWeek: z.string().optional(),
      timeSlot: z.string().optional(),
      trafficLevel: z.enum(["low", "medium", "high", "very_high"]).optional(),
      notes: z.string().optional(),
      sourceUrl: z.string().optional(),
      sourceType: z.enum(["instagram", "gmaps", "other"]).optional(),
      commentQuote: z.string().optional(),
    })).mutation(async ({ input }) => {
      return addPeakHours(input);
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      dayOfWeek: z.string().optional(),
      timeSlot: z.string().optional(),
      trafficLevel: z.enum(["low", "medium", "high", "very_high"]).optional(),
      notes: z.string().optional(),
      sourceUrl: z.string().optional(),
      sourceType: z.enum(["instagram", "gmaps", "other"]).optional(),
      commentQuote: z.string().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updatePeakHours(id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await deletePeakHours(input.id);
      return { success: true };
    }),
  }),

  // ============ TOP SALES ============
  topSales: router({
    list: protectedProcedure.input(z.object({ competitorId: z.number() })).query(async ({ input }) => {
      return listTopSales(input.competitorId);
    }),
    add: protectedProcedure.input(z.object({
      competitorId: z.number(),
      periodName: z.string().min(1),
      eventType: z.string().optional(),
      revenue: z.string().optional(),
      ticketSales: z.string().optional(),
      performanceMetric: z.string().optional(),
      notes: z.string().optional(),
      sourceUrl: z.string().optional(),
      sourceType: z.enum(["instagram", "gmaps", "other"]).optional(),
      commentQuote: z.string().optional(),
    })).mutation(async ({ input }) => {
      return addTopSales(input);
    }),
    update: protectedProcedure.input(z.object({
      id: z.number(),
      periodName: z.string().optional(),
      eventType: z.string().optional(),
      revenue: z.string().optional(),
      ticketSales: z.string().optional(),
      performanceMetric: z.string().optional(),
      notes: z.string().optional(),
      sourceUrl: z.string().optional(),
      sourceType: z.enum(["instagram", "gmaps", "other"]).optional(),
      commentQuote: z.string().optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updateTopSales(id, data);
      return { success: true };
    }),
    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await deleteTopSales(input.id);
      return { success: true };
    }),
  }),

  // ============ AI INTELLIGENCE SUMMARY ============
  intelligence: router({
    generate: protectedProcedure.input(z.object({
      competitorId: z.number(),
    })).mutation(async ({ input }) => {
      // Gather all data for the competitor
      const [competitor, targetMarket, eventTypes, artistLineup, peakHours, topSales] = await Promise.all([
        getCompetitor(input.competitorId),
        listTargetMarket(input.competitorId),
        listEventTypes(input.competitorId),
        listArtistLineup(input.competitorId),
        listPeakHours(input.competitorId),
        listTopSales(input.competitorId),
      ]);

      if (!competitor) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Competitor not found" });
      }

      // Build a comprehensive prompt from all data
      const dataPrompt = `
Competitor: ${competitor.name}
Instagram: ${competitor.instagramHandle || competitor.instagramUrl || "N/A"}
Google Maps: ${competitor.gmapsPlaceName || competitor.gmapsUrl || "N/A"}

=== TARGET MARKET DATA ===
${targetMarket.length > 0 ? targetMarket.map(e => 
  `- Age: ${e.ageRange || "N/A"}, Gender: ${e.genderSplit || "N/A"}, Interests: ${e.interests || "N/A"}` +
  (e.demographicNote ? `\n  Note: ${e.demographicNote}` : "") +
  (e.sourceUrl ? `\n  Source: ${e.sourceUrl}` : "") +
  (e.commentQuote ? `\n  Quote: "${e.commentQuote}"` : "")
).join("\n") : "No data"}

=== HIGH-TRAFFIC EVENT TYPES ===
${eventTypes.length > 0 ? eventTypes.sort((a, b) => (b.engagementScore || 0) - (a.engagementScore || 0)).map(e =>
  `- ${e.eventName} (${e.eventType}): Engagement ${e.engagementScore || 0}, Visits ${e.visitCount || 0}` +
  (e.notes ? `\n  Notes: ${e.notes}` : "") +
  (e.sourceUrl ? `\n  Source: ${e.sourceUrl}` : "") +
  (e.commentQuote ? `\n  Quote: "${e.commentQuote}"` : "")
).join("\n") : "No data"}

=== ARTIST LINEUP IMPACT ===
${artistLineup.length > 0 ? artistLineup.sort((a, b) => (b.engagementImpact || 0) - (a.engagementImpact || 0)).map(e =>
  `- ${e.artistName} (${e.artistType || "N/A"}): Engagement Impact ${e.engagementImpact || 0}, Visit Impact ${e.visitImpact || 0}` +
  (e.eventDate ? `\n  Date: ${e.eventDate}` : "") +
  (e.notes ? `\n  Notes: ${e.notes}` : "") +
  (e.sourceUrl ? `\n  Source: ${e.sourceUrl}` : "") +
  (e.commentQuote ? `\n  Quote: "${e.commentQuote}"` : "")
).join("\n") : "No data"}

=== PEAK DAYS & HOURS ===
${peakHours.length > 0 ? peakHours.map(e =>
  `- ${e.dayOfWeek || "N/A"} ${e.timeSlot || "N/A"}: Traffic ${e.trafficLevel || "N/A"}` +
  (e.notes ? `\n  Notes: ${e.notes}` : "") +
  (e.sourceUrl ? `\n  Source: ${e.sourceUrl}` : "") +
  (e.commentQuote ? `\n  Quote: "${e.commentQuote}"` : "")
).join("\n") : "No data"}

=== TOP SALES DATA ===
${topSales.length > 0 ? topSales.sort((a, b) => {
  const aRev = parseFloat(a.revenue || "0") || 0;
  const bRev = parseFloat(b.revenue || "0") || 0;
  return bRev - aRev;
}).map(e =>
  `- ${e.periodName} (${e.eventType || "N/A"}): Revenue ${e.revenue || "N/A"}, Ticket Sales ${e.ticketSales || "N/A"}` +
  (e.performanceMetric ? `\n  Metric: ${e.performanceMetric}` : "") +
  (e.sourceUrl ? `\n  Source: ${e.sourceUrl}` : "") +
  (e.commentQuote ? `\n  Quote: "${e.commentQuote}"` : "")
).join("\n") : "No data"}
`;

      const prompt = `You are a competitive intelligence analyst specializing in nightlife and entertainment venues.

Based on the following research data about a competitor venue, provide a comprehensive strategic analysis.

${dataPrompt}

Please provide your analysis in the following format:

## Executive Summary
A brief overview of the competitor's market position and key strengths.

## Target Market Analysis
Key demographic insights and audience profile.

## Winning Event Strategies
Which event types perform best and why.

## Artist Booking Strategy
Which artists drive the most engagement and how to leverage this.

## Optimal Scheduling
Best days and times based on traffic patterns.

## Revenue Insights
Highest-performing revenue streams and monetization strategies.

## Strategic Recommendations
5 actionable recommendations to compete against or learn from this competitor.

Keep the analysis concise, data-driven, and actionable. Use bullet points for clarity.`;

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are a competitive intelligence analyst specializing in nightlife and entertainment venues. Provide data-driven, actionable strategic analysis." },
          { role: "user", content: prompt },
        ],
      });

      return {
        summary: response.choices[0]?.message?.content || "Unable to generate summary. Please check that all data categories have been populated.",
        generatedAt: new Date().toISOString(),
      };
    }),
  }),
});

export type AppRouter = typeof appRouter;
