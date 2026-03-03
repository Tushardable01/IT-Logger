import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  logs: defineTable({
    message: v.string(),
    technicianName: v.string(),
    technicianId: v.id("users"),
    needsAttention: v.boolean(),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high")),
    category: v.union(
      v.literal("hardware"),
      v.literal("software"),
      v.literal("network"),
      v.literal("security"),
      v.literal("other")
    ),
    status: v.union(
      v.literal("open"),
      v.literal("resolved")
    ),
    resolvedBy: v.optional(v.string()),
    resolvedById: v.optional(v.id("users")),
    resolvedAt: v.optional(v.number()),
  })
    .index("by_technician", ["technicianId"])
    .index("by_attention", ["needsAttention"])
    .index("by_status", ["status"])
    .searchIndex("search_logs", {
      searchField: "message",
      filterFields: ["category", "priority", "status", "needsAttention"],
    }),
  
  solutions: defineTable({
    logId: v.id("logs"),
    solution: v.string(),
    authorName: v.string(),
    authorId: v.id("users"),
    isAccepted: v.boolean(),
  })
    .index("by_log", ["logId"])
    .index("by_author", ["authorId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
