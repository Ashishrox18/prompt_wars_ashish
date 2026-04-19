import { NextResponse } from "next/server";
import { adminDb, adminRtdb, adminAuth } from "@/lib/firebase-admin";

export async function POST() {
  try {
    // 1. Create Admin User
    try {
      await adminAuth.createUser({
        uid: "admin-seed-uid",
        email: "admin@venueiq.com",
        password: "VenueIQ@2025",
        displayName: "Venue Admin",
      });
    } catch (e: any) {
      if (e.code !== "auth/email-already-exists") {
        throw e;
      }
    }

    // Assign Role in Firestore
    await adminDb.collection("users").doc("admin-seed-uid").set({
      role: "admin",
      displayName: "Venue Admin",
      email: "admin@venueiq.com",
      points: 0,
      createdAt: Date.now(),
    });

    // 2. Create Sample Event
    const eventId = "seed-event-123";
    const eventRef = adminDb.collection("events").doc(eventId);
    
    await eventRef.set({
      name: "IPL 2025 — MI vs CSK",
      sport: "cricket",
      venue: "Wankhede Stadium, Mumbai",
      date: Date.now() + 86400000, // tomorrow
      status: "live",
      totalCapacity: 33000,
      mapImageUrl: "https://example.com/placeholder-map.png",
      createdBy: "admin-seed-uid",
      phase: "pre"
    });

    // 3. Create Sample Zones
    const zonesData = [
      { id: "zone-north", name: "North Stand", capacity: 5500, currentCount: 1200, densityLevel: "low", coordinates: { x: 50, y: 10, width: 200, height: 50 } },
      { id: "zone-south", name: "South Stand", capacity: 5500, currentCount: 4800, densityLevel: "critical", coordinates: { x: 50, y: 240, width: 200, height: 50 } },
      { id: "zone-east", name: "East Stand", capacity: 6000, currentCount: 3000, densityLevel: "medium", coordinates: { x: 260, y: 70, width: 50, height: 160 } },
      { id: "zone-west", name: "West Stand", capacity: 6000, currentCount: 2500, densityLevel: "low", coordinates: { x: 10, y: 70, width: 50, height: 160 } },
      { id: "zone-vip", name: "VIP Pavilion", capacity: 2000, currentCount: 1800, densityLevel: "high", coordinates: { x: 100, y: 20, width: 100, height: 30 } },
      { id: "zone-media", name: "Media Box", capacity: 500, currentCount: 200, densityLevel: "low", coordinates: { x: 120, y: 260, width: 60, height: 20 } },
    ];

    for (const z of zonesData) {
      await eventRef.collection("zones").doc(z.id).set(z);
      // Also init RTDB live crowd
      await adminRtdb.ref(`liveData/${eventId}/crowd/${z.id}`).set({
        count: z.currentCount,
        density: z.densityLevel
      });
    }

    // 4. Create Sample Stalls
    const stallsData = [
      { id: "stall-food-1", type: "food", name: "Burger King", waitTimeMinutes: 5, isOpen: true, zoneId: "zone-north", coordinates: { x: 80, y: 30 } },
      { id: "stall-food-2", type: "food", name: "Pizza Hut", waitTimeMinutes: 25, isOpen: true, zoneId: "zone-south", coordinates: { x: 120, y: 250 } },
      { id: "stall-food-3", type: "food", name: "Local Snacks", waitTimeMinutes: 10, isOpen: true, zoneId: "zone-east", coordinates: { x: 280, y: 100 } },
      { id: "stall-food-4", type: "food", name: "Healthy Bites", waitTimeMinutes: 2, isOpen: true, zoneId: "zone-west", coordinates: { x: 20, y: 120 } },
      { id: "stall-drink-1", type: "beverages", name: "Coca Cola Kiosk", waitTimeMinutes: 8, isOpen: true, zoneId: "zone-north", coordinates: { x: 150, y: 30 } },
      { id: "stall-drink-2", type: "beverages", name: "Beer Garden", waitTimeMinutes: 15, isOpen: true, zoneId: "zone-south", coordinates: { x: 80, y: 250 } },
      { id: "stall-toilet-1", type: "toilet", name: "North Restrooms", waitTimeMinutes: 0, isOpen: true, zoneId: "zone-north", coordinates: { x: 200, y: 30 } },
      { id: "stall-toilet-2", type: "toilet", name: "South Restrooms", waitTimeMinutes: 12, isOpen: true, zoneId: "zone-south", coordinates: { x: 200, y: 250 } },
      { id: "stall-toilet-3", type: "toilet", name: "VIP Restrooms", waitTimeMinutes: 0, isOpen: true, zoneId: "zone-vip", coordinates: { x: 180, y: 25 } },
      { id: "stall-merch-1", type: "merchandise", name: "Official Team Store", waitTimeMinutes: 30, isOpen: true, zoneId: "zone-east", coordinates: { x: 280, y: 180 } },
      { id: "stall-medical-1", type: "medical", name: "First Aid Center", waitTimeMinutes: 0, isOpen: true, zoneId: "zone-west", coordinates: { x: 20, y: 80 } },
      { id: "stall-info-1", type: "info", name: "Help Desk", waitTimeMinutes: 0, isOpen: true, zoneId: "zone-south", coordinates: { x: 150, y: 270 } },
    ];

    for (const s of stallsData) {
      await eventRef.collection("stalls").doc(s.id).set(s);
      // Init RTDB queues
      await adminRtdb.ref(`liveData/${eventId}/queues/${s.id}`).set({
        waitTime: s.waitTimeMinutes,
        isOpen: s.isOpen,
        lastUpdated: Date.now()
      });
    }

    // 5. Create Sample Gates
    const gatesData = [
      { id: "gate-a", name: "Gate A", isOpen: true, queueLength: 45, assignedSections: ["North Stand"], coordinates: { x: 150, y: 0 } },
      { id: "gate-b", name: "Gate B", isOpen: true, queueLength: 120, assignedSections: ["South Stand", "VIP Pavilion"], coordinates: { x: 150, y: 300 } },
      { id: "gate-c", name: "Gate C", isOpen: true, queueLength: 20, assignedSections: ["East Stand"], coordinates: { x: 310, y: 150 } },
      { id: "gate-d", name: "Gate D", isOpen: true, queueLength: 5, assignedSections: ["West Stand", "Media Box"], coordinates: { x: 0, y: 150 } },
    ];

    for (const g of gatesData) {
      await eventRef.collection("gates").doc(g.id).set(g);
    }

    return NextResponse.json({ success: true, message: "Seed data injected successfully!" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
