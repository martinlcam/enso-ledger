import { pgTable, uuid, decimal, timestamp, index } from "drizzle-orm/pg-core";
import { groups } from "./groups";
import { users } from "./users";

export const settlements = pgTable(
  "settlements",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    fromUserId: uuid("from_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    toUserId: uuid("to_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    groupIdIdx: index("settlement_group_id_idx").on(table.groupId),
    fromUserIdIdx: index("settlement_from_user_id_idx").on(table.fromUserId),
    toUserIdIdx: index("settlement_to_user_id_idx").on(table.toUserId),
  })
);

export type Settlement = typeof settlements.$inferSelect;
export type NewSettlement = typeof settlements.$inferInsert;
