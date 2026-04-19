import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminRtdb } from "@/lib/firebase-admin";
import { verifyToken, badRequest, unauthorized, serverError } from "@/lib/api-auth";
import { COLLECTIONS } from "@/lib/constants";

/**
 * GET /api/stalls
 * Returns a list of all stalls for an event, enriched with live queue data.
 * Secured with Firebase ID token.
 */
export async function GET(req: NextRequest) {
  try {
    // 1. Verify Authentication
    try {
      await verifyToken(req);
    } catch (e) {
      return unauthorized();
    }

    // 2. Extract Query Params
    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get('eventId');
    const type = searchParams.get('type');

    if (!eventId) {
      return badRequest("Missing eventId");
    }

    // 3. Fetch Stall Data
    let stallsQuery: any = adminDb.collection(COLLECTIONS.EVENTS).doc(eventId).collection("stalls");
    if (type && type !== 'all') {
      stallsQuery = stallsQuery.where("type", "==", type);
    }

    const stallsSnapshot = await stallsQuery.get();
    
    // 4. Enrich with Live Queue Data from RTDB
    const rtdbSnap = await adminRtdb.ref(`liveData/${eventId}/queues`).once("value");
    const liveQueues = rtdbSnap.val() || {};

    const stallsList = stallsSnapshot.docs.map((doc) => {
      const dbData = doc.data();
      const liveData = liveQueues[doc.id] || {};
      
      return {
        id: doc.id,
        ...dbData,
        waitTimeMinutes: liveData.waitTime ?? dbData.waitTimeMinutes ?? 0,
        isOpen: liveData.isOpen ?? dbData.isOpen ?? true,
      };
    });

    // 5. Fallback for Demo Environment
    // If no stalls are found in DB, return seed-ready mock data for the dashboard demo
    if (stallsList.length === 0) {
      const mockStalls = getMockStalls(type);
      return NextResponse.json({ stalls: mockStalls });
    }

    return NextResponse.json({ stalls: stallsList });

  } catch (error: any) {
    console.error("Stalls API error:", error);
    return serverError();
  }
}

/**
 * Returns mock data for demo and testing purposes.
 */
function getMockStalls(type: string | null) {
  const allMocks = [
    { id: "s1", name: "Premium Burgers", type: "food", waitTimeMinutes: 5, isOpen: true, zoneId: "North Stand", coordinates: { lat: 19.0440, lng: 72.8218 } },
    { id: "s2", name: "Spicy Tacos", type: "food", waitTimeMinutes: 12, isOpen: true, zoneId: "South Stand", coordinates: { lat: 19.0441, lng: 72.8219 } },
    { id: "s3", name: "Stadium Pizzas", type: "food", waitTimeMinutes: 18, isOpen: true, zoneId: "East Stand", coordinates: { lat: 19.0442, lng: 72.8220 } },
    { id: "s5", name: "Chill Drinks", type: "beverages", waitTimeMinutes: 1, isOpen: true, zoneId: "North Stand", coordinates: { lat: 19.0443, lng: 72.8221 } },
    { id: "s8", name: "North Toilets", type: "toilet", waitTimeMinutes: 0, isOpen: true, zoneId: "North Stand", coordinates: { lat: 19.0444, lng: 72.8222 } },
    { id: "s11", name: "Official Merch", type: "merchandise", waitTimeMinutes: 25, isOpen: true, zoneId: "East Stand", coordinates: { lat: 19.0445, lng: 72.8223 } },
  ];
  return type && type !== 'all' ? allMocks.filter(m => m.type === type) : allMocks;
}
