import { NextResponse } from "next/server";
import { adminDb, adminRtdb } from "@/lib/firebase-admin";

export async function POST(req: Request) {
  try {
    const { name, venue, sport, capacity, adminId } = await req.json();

    // 1. Create the Event
    const eventRef = adminDb.collection("events").doc();
    const eventId = eventRef.id;

    await eventRef.set({
      name,
      venue,
      sport,
      totalCapacity: capacity,
      status: "live",
      phase: "pre",
      date: Date.now(),
      createdBy: adminId || "admin",
      mapImageUrl: "/stadium_map.png"
    });

    // 2. Auto-Seed Zones
    const zonesData = [
      { id: "zone-north", name: "North Stand", capacity: Math.floor(capacity/4), currentCount: 0, densityLevel: "low", coordinates: { x: 50, y: 10, width: 200, height: 50 } },
      { id: "zone-south", name: "South Stand", capacity: Math.floor(capacity/4), currentCount: 0, densityLevel: "low", coordinates: { x: 50, y: 240, width: 200, height: 50 } },
      { id: "zone-east", name: "East Stand", capacity: Math.floor(capacity/4), currentCount: 0, densityLevel: "low", coordinates: { x: 260, y: 70, width: 50, height: 160 } },
      { id: "zone-west", name: "West Stand", capacity: Math.floor(capacity/4), currentCount: 0, densityLevel: "low", coordinates: { x: 10, y: 70, width: 50, height: 160 } },
    ];

    for (const z of zonesData) {
      await eventRef.collection("zones").doc(z.id).set(z);
      await adminRtdb.ref(`liveData/${eventId}/crowd/${z.id}`).set({
        count: 0,
        density: "low"
      });
    }

    // 3. Auto-Seed Default Stalls
    const stallsData = [
      { id: "s1", name: "Premier Burgers", type: "food", waitTimeMinutes: 5, isOpen: true, zoneId: "zone-north", coordinates: { x: 80, y: 30 } },
      { id: "s2", name: "South Tacos", type: "food", waitTimeMinutes: 8, isOpen: true, zoneId: "zone-south", coordinates: { x: 120, y: 250 } },
      { id: "s3", name: "North Beverages", type: "beverages", waitTimeMinutes: 2, isOpen: true, zoneId: "zone-north", coordinates: { x: 150, y: 30 } },
      { id: "s4", name: "East Toilets", type: "toilet", waitTimeMinutes: 0, isOpen: true, zoneId: "zone-east", coordinates: { x: 280, y: 100 } },
    ];

    for (const s of stallsData) {
      await eventRef.collection("stalls").doc(s.id).set(s);
      await adminRtdb.ref(`liveData/${eventId}/queues/${s.id}`).set({
        waitTime: s.waitTimeMinutes,
        isOpen: s.isOpen,
        lastUpdated: Date.now()
      });
    }

    // 4. Auto-Seed Gates
    const gatesData = [
      { id: "gate-a", name: "Gate A", isOpen: true, queueLength: 10, assignedSections: ["North Stand"], coordinates: { x: 150, y: 0 } },
      { id: "gate-b", name: "Gate B", isOpen: true, queueLength: 15, assignedSections: ["South Stand"], coordinates: { x: 150, y: 300 } },
    ];

    for (const g of gatesData) {
      await eventRef.collection("gates").doc(g.id).set(g);
    }

    return NextResponse.json({ success: true, eventId });
  } catch (error: any) {
    console.error("Create Event Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
