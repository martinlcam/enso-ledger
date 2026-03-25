import { Controller, Get, Route, Tags, Security, Request } from "@tsoa/runtime";
import { db } from "@enso-ledger/db";
import { groupMembers, users } from "@enso-ledger/db";
import { and, eq, inArray, ne } from "drizzle-orm";

interface FriendResponse {
  userId: string;
  email: string;
  name: string | null;
}

/** Request with authenticated user (set by auth middleware). */
interface AuthRequest {
  user: { id: string };
}

/**
 * Phase 2.1 Dashboard – Friends list: people you share at least one group with.
 */
@Route("friends")
@Tags("Friends")
@Security("bearer")
export class FriendsController extends Controller {
  @Get()
  public async getFriends(@Request() req: AuthRequest): Promise<FriendResponse[]> {
    const userId = req.user.id;

    const myGroupIds = await db
      .select({ groupId: groupMembers.groupId })
      .from(groupMembers)
      .where(eq(groupMembers.userId, userId));

    const groupIdList = myGroupIds.map((r) => r.groupId);
    if (groupIdList.length === 0) return [];

    const otherMemberIds = await db
      .selectDistinct({ userId: groupMembers.userId })
      .from(groupMembers)
      .where(
        and(
          inArray(groupMembers.groupId, groupIdList),
          ne(groupMembers.userId, userId)
        )
      );

    const userIdList = otherMemberIds.map((r) => r.userId);
    if (userIdList.length === 0) return [];

    const friendRows = await db
      .select({
        userId: users.id,
        email: users.email,
        name: users.name,
      })
      .from(users)
      .where(inArray(users.id, userIdList));

    return friendRows.map((r) => ({
      userId: r.userId,
      email: r.email,
      name: r.name,
    }));
  }
}
