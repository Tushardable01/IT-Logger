import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all logs with pagination
export const getAllLogs = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const logs = await ctx.db
      .query("logs")
      .order("desc")
      .collect();

    return logs;
  },
});

// Search logs
export const searchLogs = query({
  args: { 
    searchTerm: v.string(),
    category: v.optional(v.union(
      v.literal("hardware"),
      v.literal("software"),
      v.literal("network"),
      v.literal("security"),
      v.literal("other")
    )),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    status: v.optional(v.union(
      v.literal("open"),
      v.literal("resolved")
    )),
    needsAttention: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    if (!args.searchTerm.trim()) {
      return [];
    }

    let query = ctx.db
      .query("logs")
      .withSearchIndex("search_logs", (q) => {
        let searchQuery = q.search("message", args.searchTerm);
        
        if (args.category) {
          searchQuery = searchQuery.eq("category", args.category);
        }
        if (args.priority) {
          searchQuery = searchQuery.eq("priority", args.priority);
        }
        if (args.status) {
          searchQuery = searchQuery.eq("status", args.status);
        }
        if (args.needsAttention !== undefined) {
          searchQuery = searchQuery.eq("needsAttention", args.needsAttention);
        }
        
        return searchQuery;
      });

    const results = await query.collect();
    
    // Also search by technician name (client-side filtering for now)
    const allLogs = await ctx.db.query("logs").collect();
    const technicianMatches = allLogs.filter(log => 
      log.technicianName.toLowerCase().includes(args.searchTerm.toLowerCase())
    );
    
    // Combine and deduplicate results
    const combinedResults = [...results];
    technicianMatches.forEach(match => {
      if (!combinedResults.find(result => result._id === match._id)) {
        combinedResults.push(match);
      }
    });
    
    // Sort by creation time (newest first)
    return combinedResults.sort((a, b) => b._creationTime - a._creationTime);
  },
});

// Get logs that need attention
export const getAttentionLogs = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const logs = await ctx.db
      .query("logs")
      .withIndex("by_attention", (q) => q.eq("needsAttention", true))
      .order("desc")
      .collect();

    return logs;
  },
});

// Get logs by status
export const getLogsByStatus = query({
  args: { status: v.union(v.literal("open"), v.literal("resolved")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const logs = await ctx.db
      .query("logs")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .order("desc")
      .collect();

    return logs;
  },
});

// Get solutions for a log
export const getSolutionsForLog = query({
  args: { logId: v.id("logs") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const solutions = await ctx.db
      .query("solutions")
      .withIndex("by_log", (q) => q.eq("logId", args.logId))
      .order("desc")
      .collect();

    return solutions;
  },
});

// Create a new log
export const createLog = mutation({
  args: {
    message: v.string(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    category: v.union(
      v.literal("hardware"),
      v.literal("software"),
      v.literal("network"),
      v.literal("security"),
      v.literal("other")
    ),
    needsAttention: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const logId = await ctx.db.insert("logs", {
      message: args.message,
      technicianName: user.name || user.email || "Unknown",
      technicianId: userId,
      needsAttention: args.needsAttention || false,
      priority: args.priority,
      category: args.category,
      status: "open",
    });

    return logId;
  },
});

// Add solution to a log
export const addSolution = mutation({
  args: {
    logId: v.id("logs"),
    solution: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const log = await ctx.db.get(args.logId);
    if (!log) {
      throw new Error("Log not found");
    }

    const solutionId = await ctx.db.insert("solutions", {
      logId: args.logId,
      solution: args.solution,
      authorName: user.name || user.email || "Unknown",
      authorId: userId,
      isAccepted: false,
    });

    return solutionId;
  },
});

// Accept a solution and mark log as resolved
export const acceptSolution = mutation({
  args: {
    solutionId: v.id("solutions"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found");
    }

    const solution = await ctx.db.get(args.solutionId);
    if (!solution) {
      throw new Error("Solution not found");
    }

    const log = await ctx.db.get(solution.logId);
    if (!log) {
      throw new Error("Log not found");
    }

    // Mark solution as accepted
    await ctx.db.patch(args.solutionId, {
      isAccepted: true,
    });

    // Mark log as resolved
    await ctx.db.patch(solution.logId, {
      status: "resolved",
      resolvedBy: user.name || user.email || "Unknown",
      resolvedById: userId,
      resolvedAt: Date.now(),
    });

    return args.solutionId;
  },
});

// Update a log
export const updateLog = mutation({
  args: {
    id: v.id("logs"),
    message: v.optional(v.string()),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"))),
    category: v.optional(v.union(
      v.literal("hardware"),
      v.literal("software"),
      v.literal("network"),
      v.literal("security"),
      v.literal("other")
    )),
    needsAttention: v.optional(v.boolean()),
    status: v.optional(v.union(
      v.literal("open"),
      v.literal("resolved")
    )),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const { id, ...updates } = args;
    
    // Remove undefined values
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined)
    );

    // If marking as resolved manually, add resolved info
    if (cleanUpdates.status === "resolved") {
      const user = await ctx.db.get(userId);
      if (user) {
        await ctx.db.patch(id, {
          ...cleanUpdates,
          resolvedBy: user.name || user.email || "Unknown",
          resolvedById: userId,
          resolvedAt: Date.now(),
        });
        return id;
      }
    }

    await ctx.db.patch(id, cleanUpdates);
    return id;
  },
});

// Delete a log
export const deleteLog = mutation({
  args: { id: v.id("logs") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Delete all solutions for this log first
    const solutions = await ctx.db
      .query("solutions")
      .withIndex("by_log", (q) => q.eq("logId", args.id))
      .collect();

    for (const solution of solutions) {
      await ctx.db.delete(solution._id);
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Delete a solution
export const deleteSolution = mutation({
  args: { id: v.id("solutions") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const solution = await ctx.db.get(args.id);
    if (!solution) {
      throw new Error("Solution not found");
    }

    // Only allow the author or log creator to delete
    const log = await ctx.db.get(solution.logId);
    if (solution.authorId !== userId && log?.technicianId !== userId) {
      throw new Error("Not authorized to delete this solution");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Toggle attention status
export const toggleAttention = mutation({
  args: { id: v.id("logs") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const log = await ctx.db.get(args.id);
    if (!log) {
      throw new Error("Log not found");
    }

    await ctx.db.patch(args.id, {
      needsAttention: !log.needsAttention,
    });

    return args.id;
  },
});
