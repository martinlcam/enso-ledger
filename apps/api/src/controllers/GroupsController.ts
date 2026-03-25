import {
  Controller,
  Get,
  Post,
  Patch,
  Route,
  Tags,
  Body,
  Path,
  Security,
  Request,
} from "@tsoa/runtime";
import { db } from "@enso-ledger/db";
import { groups, groupMembers, users } from "@enso-ledger/db";
import { eq, and, gte } from "drizzle-orm";
import { nanoid } from "nanoid";

// Explicit response interface for TSOA
interface GroupMemberResponse {
  userId: string;
  role: string;
  joinedAt: Date;
  email: string;
  name: string | null;
}

interface GroupResponse {
  id: string;
  name: string;
  description: string | null;
  currency: string;
  createdBy: string;
  inviteCode: string;
  createdAt: Date;
  members?: GroupMemberResponse[];
}

interface CreateGroupRequest {
  name: string;
  description?: string;
  currency?: string;
}

interface JoinGroupRequest {
  inviteCode: string;
}

interface UpdateGroupRequest {
  name?: string;
  description?: string;
  currency?: string;
}

@Route("groups")
@Tags("Groups")
@Security("bearer")
export class GroupsController extends Controller {
  /**
   * Get all groups for the authenticated user
   */
  @Get()
  public async getGroups(@Request() req: any): Promise<GroupResponse[]> {
    const userId = req.user.id;

    const userGroups = await db
      .select()
      .from(groupMembers)
      .where(eq(groupMembers.userId, userId))
      .innerJoin(groups, eq(groups.id, groupMembers.groupId));

    return userGroups.map((ug) => ug.groups);
  }

  /**
   * Get a specific group by ID
   */
  @Get("{id}")
  public async getGroup(@Path() id: string, @Request() req: any): Promise<GroupResponse> {
    const userId = req.user.id;

    // Verify user is member
    const [member] = await db
      .select()
      .from(groupMembers)
      .where(and(eq(groupMembers.groupId, id), eq(groupMembers.userId, userId)))
      .limit(1);

    if (!member) {
      this.setStatus(403);
      throw new Error("Unauthorized");
    }

    const [group] = await db.select().from(groups).where(eq(groups.id, id)).limit(1);

    if (!group) {
      this.setStatus(404);
      throw new Error("Group not found");
    }

    const membersWithUsers = await db
      .select({
        userId: groupMembers.userId,
        role: groupMembers.role,
        joinedAt: groupMembers.joinedAt,
        email: users.email,
        name: users.name,
      })
      .from(groupMembers)
      .innerJoin(users, eq(users.id, groupMembers.userId))
      .where(eq(groupMembers.groupId, id));

    const members: GroupMemberResponse[] = membersWithUsers.map((m) => ({
      userId: m.userId,
      role: m.role,
      joinedAt: m.joinedAt,
      email: m.email,
      name: m.name,
    }));

    return { ...group, members };
  }

  /**
   * Create a new group
   */
  @Post()
  public async createGroup(
    @Body() body: CreateGroupRequest,
    @Request() req: any
  ): Promise<GroupResponse> {
    const userId = req.user.id;
    const inviteCode = nanoid(8);

    const [newGroup] = await db
      .insert(groups)
      .values({
        name: body.name,
        description: body.description,
        currency: body.currency || "USD",
        createdBy: userId,
        inviteCode,
      })
      .returning();

    // Add creator as admin
    await db.insert(groupMembers).values({
      groupId: newGroup.id,
      userId,
      role: "admin",
    });

    this.setStatus(201);
    return newGroup;
  }

  /**
   * Join a group using an invite code
   */
  @Post("join")
  public async joinGroup(
    @Body() body: JoinGroupRequest,
    @Request() req: any
  ): Promise<{ success: boolean; group: GroupResponse }> {
    const userId = req.user.id;
    const { inviteCode } = body;

    // Find group by invite code (check expiration - 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [group] = await db
      .select()
      .from(groups)
      .where(
        and(
          eq(groups.inviteCode, inviteCode),
          gte(groups.createdAt, sevenDaysAgo)
        )
      )
      .limit(1);

    if (!group) {
      this.setStatus(404);
      throw new Error("Invalid or expired invite code");
    }

    // Check if already a member
    const [existing] = await db
      .select()
      .from(groupMembers)
      .where(and(eq(groupMembers.groupId, group.id), eq(groupMembers.userId, userId)))
      .limit(1);

    if (existing) {
      this.setStatus(400);
      throw new Error("Already a member");
    }

    // Add user to group
    await db.insert(groupMembers).values({
      groupId: group.id,
      userId,
      role: "member",
    });

    return { success: true, group };
  }

  /**
   * Update group (name, description, currency) – group settings.
   */
  @Patch("{id}")
  public async updateGroup(
    @Path() id: string,
    @Body() body: UpdateGroupRequest,
    @Request() req: any
  ): Promise<GroupResponse> {
    const userId = req.user.id;

    const [member] = await db
      .select()
      .from(groupMembers)
      .where(and(eq(groupMembers.groupId, id), eq(groupMembers.userId, userId)))
      .limit(1);

    if (!member) {
      this.setStatus(403);
      throw new Error("Unauthorized");
    }

    const [group] = await db.select().from(groups).where(eq(groups.id, id)).limit(1);
    if (!group) {
      this.setStatus(404);
      throw new Error("Group not found");
    }

    const updates: Partial<{ name: string; description: string | null; currency: string }> = {};
    if (body.name !== undefined) updates.name = body.name;
    if (body.description !== undefined) updates.description = body.description;
    if (body.currency !== undefined) updates.currency = body.currency;

    if (Object.keys(updates).length === 0) return { ...group, members: undefined };

    const [updated] = await db
      .update(groups)
      .set(updates)
      .where(eq(groups.id, id))
      .returning();

    return updated!;
  }

  /**
   * Invite someone to the group by email (sends join link via Resend)
   */
  @Post("{id}/invite")
  public async inviteByEmail(
    @Path() id: string,
    @Body() body: { email: string },
    @Request() req: any
  ): Promise<{ success: boolean }> {
    const userId = req.user.id;

    const [member] = await db
      .select()
      .from(groupMembers)
      .where(and(eq(groupMembers.groupId, id), eq(groupMembers.userId, userId)))
      .limit(1);

    if (!member) {
      this.setStatus(403);
      throw new Error("Unauthorized");
    }

    const [group] = await db.select().from(groups).where(eq(groups.id, id)).limit(1);
    if (!group) {
      this.setStatus(404);
      throw new Error("Group not found");
    }

    const email = typeof body.email === "string" ? body.email.trim() : null;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.setStatus(400);
      throw new Error("Valid email required");
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      this.setStatus(503);
      throw new Error("Email invite not configured (RESEND_API_KEY)");
    }

    const Resend = (await import("resend")).default;
    const resend = new Resend(resendApiKey);
    const baseUrl = process.env.NEXTAUTH_URL || process.env.WEB_URL || "http://localhost:3000";
    const joinUrl = `${baseUrl}/join/${group.inviteCode}`;

    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || "Enso Ledger <onboarding@resend.dev>",
      to: email,
      subject: `You're invited to join ${group.name} on Enso Ledger`,
      html: `<h1>Join ${group.name}</h1><p>You've been invited. <a href="${joinUrl}">Join with this link</a></p><p>Or use invite code: <strong>${group.inviteCode}</strong></p><p>Expires in 7 days.</p>`,
      text: `Join ${group.name}: ${joinUrl}\nInvite code: ${group.inviteCode}\nExpires in 7 days.`,
    });

    if (error) {
      this.setStatus(500);
      throw new Error(error.message);
    }

    return { success: true };
  }
}
