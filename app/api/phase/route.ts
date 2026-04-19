import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminMessaging } from "@/lib/firebase-admin";
import { verifyToken, badRequest, unauthorized, forbidden, serverError } from "@/lib/api-auth";
import { PhaseSchema } from "@/lib/validators/schemas";
import { predictPhaseTip } from "@/lib/gemini/prediction";
import { COLLECTIONS } from "@/lib/constants";

/**
 * POST /api/phase
 * Updates the match phase and broadcasts an AI-powered proactive tip.
 * Restricted to authenticated Admins.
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

    // 2. Verify Admin Role
    const userSnap = await adminDb.collection(COLLECTIONS.USERS).doc(decodedToken.uid).get();
    if (!userSnap.exists || userSnap.data()?.role !== 'admin') {
      return forbidden("Only administrators can update match phase");
    }

    // 3. Validate Input
    const body = await req.json();
    const validation = PhaseSchema.safeParse(body);
    if (!validation.success) {
      return badRequest(validation.error.message);
    }

    const { eventId, phase } = validation.data;

    // 4. Update Event Phase
    const eventRef = adminDb.collection(COLLECTIONS.EVENTS).doc(eventId);
    const eventSnap = await eventRef.get();
    if (!eventSnap.exists) {
      return badRequest("Event not found");
    }
    const eventData = eventSnap.data()!;

    await eventRef.update({ phase, lastPhaseUpdate: adminDb.FieldValue.serverTimestamp() });

    // 5. Generate Proactive AI Tip
    const { tip } = await predictPhaseTip({
      sport: eventData.sport,
      newPhase: phase,
      totalCapacity: eventData.totalCapacity || 30000
    });

    // 6. Persistence of Phase Change Tip
    await eventRef.collection("phaseUpdates").doc(phase).set({
      phase,
      tip,
      timestamp: adminDb.FieldValue.serverTimestamp(),
      updatedBy: decodedToken.uid
    });

    // 7. Broadcast Update via FCM Topic
    try {
      await adminMessaging.send({
        topic: `event_${eventId}`,
        notification: {
          title: `Match Update: ${phase.toUpperCase()}`,
          body: tip,
        },
        data: {
          type: 'phase_change',
          newPhase: phase,
        },
        android: { priority: 'high' }
      });
    } catch (fcmError) {
      console.warn("FCM Phase broadcast failed", fcmError);
    }

    return NextResponse.json({ success: true, phase, tip });

  } catch (error: any) {
    console.error("Phase update API error:", error);
    return serverError();
  }
}
