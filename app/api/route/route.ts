import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminRtdb } from "@/lib/firebase-admin";
import { getRoutingRecommendation, parseRoutingResponse, RouteParams } from "@/lib/gemini/routing";
import { verifyToken, badRequest, unauthorized, serverError } from "@/lib/api-auth";
import { RouteRequestSchema } from "@/lib/validators/schemas";

/**
 * POST /api/route
 * Fetches AI-powered routing recommendation for a fan.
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
    const validation = RouteRequestSchema.safeParse(body);
    if (!validation.success) {
      return badRequest(validation.error.message);
    }

    const { eventId, currentZone, destinationType } = validation.data;

    // 3. Fetch Venue Context
    const eventSnap = await adminDb.collection("events").doc(eventId).get();
    if (!eventSnap.exists) {
      return badRequest("Event not found");
    }
    const eventData = eventSnap.data()!;

    // Fetch Stalls
    const stallsSnapshot = await adminDb.collection("events").doc(eventId).collection("stalls")
      .where("type", "==", destinationType)
      .where("isOpen", "==", true)
      .get();
    
    // Fetch live queue info
    const stallDataPromises = stallsSnapshot.docs.map(async (doc) => {
      const dbData = doc.data();
      const rtdbSnap = await adminRtdb.ref(`liveData/${eventId}/queues/${doc.id}`).once("value");
      const liveData = rtdbSnap.val() || { waitTime: dbData.waitTimeMinutes || 0 };
      return {
        id: doc.id,
        name: dbData.name,
        zoneId: dbData.zoneId,
        waitTime: liveData.waitTime,
        walkingTime: Math.floor(Math.random() * 8) + 2 // Simulated walk time for demo
      };
    });
    
    const nearbyOptions = await Promise.all(stallDataPromises);

    // Fetch Density map
    const densitySnap = await adminRtdb.ref(`liveData/${eventId}/crowd`).once("value");
    const densityMap = densitySnap.val() || {};

    // 4. Get AI Recommendation
    const params: RouteParams = {
      sport: eventData.sport,
      totalCapacity: eventData.totalCapacity || 30000,
      matchPhase: eventData.phase || "live",
      currentZone,
      destinationType,
      nearbyOptions,
      densityMap
    };

    const prediction = await getRoutingRecommendation(params);

    // 5. Award Points for using AI routing (via Admin SDK)
    await adminDb.collection("users").doc(decodedToken.uid).update({
      points: adminDb.FieldValue.increment(5)
    }).catch(e => console.error("Failed to award routing points:", e));

    return NextResponse.json(prediction);

  } catch (error: any) {
    console.error("Routing API error:", error);
    return serverError();
  }
}
