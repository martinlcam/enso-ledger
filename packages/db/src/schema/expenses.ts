import { pgTable, uuid, varchar, timestamp, decimal, date, text, index } from "drizzle-orm/pg-core";
import { groups } from "./groups";
import { users } from "./users";

export const expenses = pgTable(
  "expenses",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    groupId: uuid("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    paidBy: uuid("paid_by")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("USD"),
    description: varchar("description", { length: 500 }).notNull(),
    category: varchar("category", { length: 50 }),
    date: date("date").notNull(),
    splitType: varchar("split_type", { length: 20 }).notNull().default("equal"), // 'equal' | 'exact' | 'percentage' | 'shares'
    receiptUrl: varchar("receipt_url", { length: 500 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    groupIdIdx: index("expense_group_id_idx").on(table.groupId),
    paidByIdx: index("expense_paid_by_idx").on(table.paidBy),
  })
);

export type Expense = typeof expenses.$inferSelect;
export type NewExpense = typeof expenses.$inferInsert;
