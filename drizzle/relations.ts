import { relations } from "drizzle-orm";
import {
  users,
  subscriptions,
  transactions,
  workoutHistory,
  chatArchive,
} from "./schema";

export const usersRelations = relations(users, ({ one, many }) => ({
  subscription: one(subscriptions, {
    fields: [users.id],
    references: [subscriptions.userId],
  }),
  transactions: many(transactions),
  workoutHistory: many(workoutHistory),
  chatArchive: many(chatArchive),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
}));

export const workoutHistoryRelations = relations(workoutHistory, ({ one }) => ({
  user: one(users, {
    fields: [workoutHistory.userId],
    references: [users.id],
  }),
}));

export const chatArchiveRelations = relations(chatArchive, ({ one }) => ({
  user: one(users, {
    fields: [chatArchive.userId],
    references: [users.id],
  }),
}));
