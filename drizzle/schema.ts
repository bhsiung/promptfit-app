import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ── Users ──────────────────────────────────────────────────────────────────────
export const users = sqliteTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name"),
  tier: text("tier", { enum: ["free", "pro"] })
    .notNull()
    .default("free"),
  fitnessLevel: text("fitness_level", {
    enum: ["beginner", "intermediate", "advanced"],
  }),
  goals: text("goals"), // JSON array
  equipment: text("equipment"), // JSON array
  injuries: text("injuries"),
  createdAt: text("created_at").default(sql`(datetime('now'))`),
  updatedAt: text("updated_at").default(sql`(datetime('now'))`),
});

// ── Subscriptions ──────────────────────────────────────────────────────────────
export const subscriptions = sqliteTable("subscriptions", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  stripeCustomerId: text("stripe_customer_id").unique(),
  stripeSubscriptionId: text("stripe_subscription_id").unique(),
  plan: text("plan", { enum: ["monthly", "yearly"] }),
  status: text("status", {
    enum: ["none", "active", "past_due", "canceled"],
  })
    .notNull()
    .default("none"),
  currentPeriodStart: text("current_period_start"),
  currentPeriodEnd: text("current_period_end"),
  updatedAt: text("updated_at").default(sql`(datetime('now'))`),
});

// ── Transactions ───────────────────────────────────────────────────────────────
export const transactions = sqliteTable("transactions", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  stripePaymentIntentId: text("stripe_payment_intent_id").unique(),
  amountCents: integer("amount_cents").notNull(),
  currency: text("currency").notNull().default("usd"),
  status: text("status", {
    enum: ["succeeded", "failed", "refunded"],
  }).notNull(),
  description: text("description"),
  createdAt: text("created_at").default(sql`(datetime('now'))`),
});

// ── Workout History ────────────────────────────────────────────────────────────
export const workoutHistory = sqliteTable(
  "workout_history",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    planId: text("plan_id").notNull(),
    planTitle: text("plan_title"),
    completedAt: text("completed_at").default(sql`(datetime('now'))`),
    durationSec: integer("duration_sec"),
    feedback: text("feedback"),
    rating: integer("rating"),
  },
  (table) => [index("idx_workout_user_completed").on(table.userId, table.completedAt)]
);

// ── Chat Archive ───────────────────────────────────────────────────────────────
export const chatArchive = sqliteTable(
  "chat_archive",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sessionId: text("session_id").notNull(),
    messages: text("messages").notNull(), // JSON
    messageCount: integer("message_count").default(0),
    createdAt: text("created_at").default(sql`(datetime('now'))`),
  },
  (table) => [index("idx_chat_user_created").on(table.userId, table.createdAt)]
);
