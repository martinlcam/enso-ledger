import { pgTable, uuid, varchar, timestamp, index } from "drizzle-orm/pg-core";
import { groups } from "./groups";
import { users } from "./users";

export const groupMembers = pgTable(
  "group_members",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 20 }).notNull().default("member"), // 'admin' | 'member'
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
  },
  (table) => ({
    groupIdIdx: index("group_id_idx").on(table.groupId),
    userIdIdx: index("user_id_idx").on(table.userId),
  })
);

export type GroupMember = typeof groupMembers.$inferSelect;
export type NewGroupMember = typeof groupMembers.$inferInsert;
