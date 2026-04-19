import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { verifyToken, badRequest, unauthorized, serverError } from "@/lib/api-auth";
import { PointsSchema } from "@/lib/validators/schemas";
import { POINTS, COLLECTIONS } from "@/lib/constants";

/**
 * POST /api/points
 * Updates a user's point balance based on venue interactions.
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
    const validation = PointsSchema.safeParse(body);
    if (!validation.success) {
      return badRequest(validation.error.message);
    }

    const { userId, action } = validation.data;

    // Security check: Target user must be the acting user
    if (userId !== decodedToken.uid) {
      return unauthorized("Cannot modify points for another user");
    }

    // 3. Determine Points Increment
    const pointsMap: Record<string, number> = {
      'followed_route_suggestion': POINTS.ROUTE_FOLLOWED,
      'offpeak_entry': POINTS.OFFPEAK_ENTRY,
      'low_density_purchase': POINTS.LOW_DENSITY_PURCHASE,
      'feedback_survey': POINTS.FEEDBACK_SURVEY,
      'redeem_voucher_150': POINTS.REDEEM_FOOD,
      'redeem_voucher_300': POINTS.REDEEM_DRINK,
      'redeem_voucher_1200': POINTS.REDEEM_VIP,
    };

    const pointsToAward = pointsMap[action];
    if (pointsToAward === undefined) {
      return badRequest("Invalid action type");
    }

    // 4. Atomic Update
    const userRef = adminDb.collection(COLLECTIONS.USERS).doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return badRequest("User profile not found");
    }

    const currentPoints = userSnap.data()?.points || 0;
    if (currentPoints + pointsToAward < 0) {
      return badRequest("Insufficient points balance");
    }

    await userRef.update({ 
      points: adminDb.FieldValue.increment(pointsToAward),
      lastPointsUpdate: adminDb.FieldValue.serverTimestamp(),
      lastAction: action
    });

    return NextResponse.json({ 
      success: true, 
      awarded: pointsToAward,
      newTotal: currentPoints + pointsToAward 
    });

  } catch (error: any) {
    console.error("Points API error:", error);
    return serverError();
  }
}
