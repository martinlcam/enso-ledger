export * from "./auth";
export * from "./users";
export * from "./groups";
export * from "./group-members";
export * from "./expenses";
export * from "./expense-splits";
export * from "./settlements";
export * from "./subscriptions";

import { user, account, session, verificationToken } from "./auth";
import { users } from "./users";
import { groups } from "./groups";
import { groupMembers } from "./group-members";
import { expenses } from "./expenses";
import { expenseSplits } from "./expense-splits";
import { settlements } from "./settlements";
import { subscriptions } from "./subscriptions";

export const schema = {
  user,
  account,
  session,
  verificationToken,
  users,
  groups,
  groupMembers,
  expenses,
  expenseSplits,
  settlements,
  subscriptions,
};
