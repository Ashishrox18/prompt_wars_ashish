'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Navigation, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function RoutePage() {
  const search = useSearchParams();
  const destinationId = search.get('destination');
  const router = useRouter();
  const { user } = useAuthStore();

  const [loading, setLoading] = useState(true);
  const [routeData, setRouteData] = useState<any>(null);
  const [awarding, setAwarding] = useState(false);

  useEffect(() => {
    const getRoute = async () => {
      try {
        // Find destination stall type via API
        const stallsRes = await fetch(`/api/stalls?eventId=seed-event-123&type=all`);
        const stallsData = await stallsRes.json();
        const stall = stallsData.stalls?.find((s: any) => s.id === destinationId);
        
        if (stall) {
          // Call Gemini Route Prediction
          const res = await fetch('/api/route', {
            method: 'POST',
            body: JSON.stringify({
              userId: user?.uid,
              eventId: "seed-event-123",
              currentZone: user?.seatSection || "North Stand",
              destinationType: stall.type
            })
          });
          const data = await res.json();
          setRouteData(data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    if (destinationId) getRoute();
  }, [destinationId, user]);

  const handleFinish = async () => {
    setAwarding(true);
    try {
      await fetch('/api/points', {
        method: 'POST',
        body: JSON.stringify({ userId: user?.uid, action: 'followed_route_suggestion' })
      });
      // Update local state implicitly via onSnapshot in authStore
      setTimeout(() => router.push('/rewards'), 1000);
    } catch (e) {
      setAwarding(false);
    }
  };

  if (loading) return (
    <div className="p-6 pt-12 flex flex-col items-center justify-center h-[70vh] space-y-6">
      <Sparkles className="w-12 h-12 text-fan-accent animate-spin" />
      <p className="text-white text-lg font-medium animate-pulse">Calculating optimal path...</p>
      <p className="text-fan-muted text-sm text-center">Analyzing wait times, crowd density, and distance.</p>
    </div>
  );

  if (!routeData) return <div className="p-6 pt-12">Failed to load route.</div>;

  return (
    <div className="p-4 space-y-5 pt-8 animate-in slide-in-from-right-4">
      <h1 className="text-2xl font-bold flex items-center">
        <Navigation className="mr-2 text-fan-accent" /> Smart Route
      </h1>

      {/* Recommended Path Card */}
      <Card className="bg-gradient-to-br from-[#0c2a1a] to-fan-card border border-[#00e676]/30 shadow-[0_0_20px_rgba(0,230,118,0.15)] relative overflow-hidden">
        <div className="absolute -top-4 -right-4 w-16 h-16 bg-[#00e676] opacity-20 blur-2xl rounded-full" />
        <CardContent className="p-5">
          <div className="flex items-center text-xs font-bold text-[#00e676] uppercase tracking-wider mb-2">
            <Sparkles size={14} className="mr-1" /> AI Recommended
          </div>
          <h2 className="text-2xl font-black mb-1">{routeData.recommended?.stallId?.replace('stall-food-', 'Stall ')}</h2>
          <p className="text-sm text-white/80 mb-4">{routeData.recommended?.reason}</p>
          
          <div className="flex bg-black/40 rounded-lg p-3 justify-between items-center border border-white/5">
            <div className="text-center">
              <p className="text-xs text-fan-muted">Walk</p>
              <p className="font-mono font-bold text-lg">{routeData.recommended?.walkingTime}m</p>
            </div>
            <div className="h-8 w-px bg-white/20 mx-2" />
            <div className="text-center">
              <p className="text-xs text-fan-muted">Wait</p>
              <p className="font-mono font-bold text-lg text-yellow-400">{routeData.recommended?.estimatedWait}m</p>
            </div>
            <div className="h-8 w-px bg-white/20 mx-2" />
            <div className="text-center">
              <p className="text-xs text-fan-muted">Total</p>
              <p className="font-mono font-bold text-xl text-[#00e676]">{routeData.recommended?.walkingTime + routeData.recommended?.estimatedWait}m</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Context Tip */}
      <div className="bg-blue-600/10 border border-blue-500/20 p-4 rounded-xl text-sm text-blue-100 flex items-start">
        <div className="w-2 h-full bg-blue-500 rounded-full mr-3 shrink-0" />
        {routeData.tip}
      </div>

      <div className="pt-4">
        <Button 
          className="w-full h-14 bg-fan-accent text-black font-bold text-lg hover:bg-green-400"
          onClick={handleFinish}
          disabled={awarding}
        >
          {awarding ? (
            <span className="animate-spin mr-2">⟳</span>
          ) : (
             <CheckCircle2 className="mr-2" />
          )}
          I arrived here (+10 pts)
        </Button>
      </div>

    </div>
  );
}
