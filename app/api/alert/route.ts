import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminMessaging } from "@/lib/firebase-admin";
import { verifyToken, badRequest, unauthorized, forbidden, serverError } from "@/lib/api-auth";
import { AlertSchema } from "@/lib/validators/schemas";
import { COLLECTIONS } from "@/lib/constants";

/**
 * POST /api/alert
 * Broadcasts an emergency or info alert to event attendees.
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
      return forbidden("Only administrators can broadcast alerts");
    }

    // 3. Validate Input
    const body = await req.json();
    const validation = AlertSchema.safeParse(body);
    if (!validation.success) {
      return badRequest(validation.error.message);
    }

    const { eventId, type, message, affectedZones } = validation.data;

    // 4. Persistence
    const alertRef = adminDb.collection(COLLECTIONS.ALERTS).doc();
    const alertData = {
      eventId,
      type,
      message,
      affectedZones,
      createdAt: adminDb.FieldValue.serverTimestamp(),
      createdBy: decodedToken.uid,
      isActive: true
    };
    
    await alertRef.set(alertData);

    // 5. Multicast FCM to Event Topic
    try {
      // Robust payload for all platforms
      await adminMessaging.send({
        topic: `event_${eventId}`,
        notification: {
          title: `VenueIQ: ${type.toUpperCase()}`,
          body: message,
        },
        data: {
          alertId: alertRef.id,
          type,
          affectedZones: JSON.stringify(affectedZones),
          click_action: 'FLUTTER_NOTIFICATION_CLICK', // standard fallback
        },
        android: {
          priority: (type === 'emergency' || type === 'evacuation') ? 'high' : 'normal',
        },
        apns: {
          payload: {
            aps: {
              sound: 'default'
            }
          }
        }
      });
    } catch (msgError) {
      console.error("FCM broadcast warning:", msgError);
      // We don't fail the request if just messaging fails (common in sandbox)
    }

    return NextResponse.json({ 
      success: true, 
      alertId: alertRef.id,
      timestamp: Date.now() 
    });

  } catch (error: any) {
    console.error("Alert API error:", error);
    return serverError();
  }
}
