import { pgTable, uuid, decimal, index } from "drizzle-orm/pg-core";
import { expenses } from "./expenses";
import { users } from "./users";

export const expenseSplits = pgTable(
  "expense_splits",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    expenseId: uuid("expense_id")
      .notNull()
      .references(() => expenses.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amountOwed: decimal("amount_owed", { precision: 10, scale: 2 }).notNull(),
  },
  (table) => ({
    expenseIdIdx: index("expense_split_expense_id_idx").on(table.expenseId),
    userIdIdx: index("expense_split_user_id_idx").on(table.userId),
  })
);

export type ExpenseSplit = typeof expenseSplits.$inferSelect;
export type NewExpenseSplit = typeof expenseSplits.$inferInsert;
