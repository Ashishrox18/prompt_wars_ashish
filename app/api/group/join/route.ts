import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { verifyToken, badRequest, unauthorized, serverError } from "@/lib/api-auth";
import { GroupJoinSchema } from "@/lib/validators/schemas";
import { COLLECTIONS } from "@/lib/constants";

/**
 * POST /api/group/join
 * Joins a user to a squad via a squad code.
 * Secured with Firebase ID token and Zod validation.
 */
export async function POST(req: NextRequest) {
  try {
    // 1. Verify Authentication
    let decodedToken;
    try {
      decodedToken = await verifyToken(req);
    } catch (e) {
      return unauthorized();
    }

    // 2. Validate Input
    const body = await req.json();
    const validation = GroupJoinSchema.safeParse(body);
    if (!validation.success) {
      return badRequest(validation.error.message);
    }

    const { userId, groupCode } = validation.data;

    // Security check: Target user must be the acting user
    if (userId !== decodedToken.uid) {
      return unauthorized("Cannot join group as another user");
    }

    // 3. Find Group by Code
    // We search the 'groups' collection for a document where 'code' matches
    const groupQuery = await adminDb.collection(COLLECTIONS.GROUPS)
      .where('code', '==', groupCode)
      .limit(1)
      .get();

    if (groupQuery.empty) {
      return badRequest("Group code not found");
    }

    const groupDoc = groupQuery.docs[0];
    const groupId = groupDoc.id;

    // 4. Atomic Updates
    const batch = adminDb.batch();

    // Add user to members array in group
    batch.update(groupDoc.ref, {
      members: adminDb.FieldValue.arrayUnion(userId)
    });

    // Update user's group reference
    batch.update(adminDb.collection(COLLECTIONS.USERS).doc(userId), {
      groupId: groupId
    });

    await batch.commit();

    return NextResponse.json({ success: true, groupId });

  } catch (error: any) {
    console.error("Group Join API error:", error);
    return serverError();
  }
}
