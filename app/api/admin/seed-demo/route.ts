import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

export async function GET() {
  try {
    const demoId = "demo-fan-id"; // Match store/authStore.ts
    const userRef = adminDb.collection("users").doc(demoId);
    
    await userRef.set({
      uid: demoId,
      displayName: "Demo Fan",
      email: "fan@demo.com",
      role: "fan",
      points: 450, // Starting points for demo
      seatSection: "North Stand",
      createdAt: Date.now()
    }, { merge: true });

    return NextResponse.json({ success: true, message: "Demo user seeded with 450 points" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
