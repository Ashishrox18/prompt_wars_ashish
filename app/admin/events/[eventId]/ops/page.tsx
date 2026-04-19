'use client';

import { useEffect, useState } from 'react';
import { db, rtdb } from '@/lib/firebase';
import { collection, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { ref, update, onValue } from 'firebase/database';
import { Stall, Zone, Event } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, SlidersHorizontal, Activity } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function AdminOpsPage({ params }: { params: { eventId: string } }) {
  const { eventId } = params;
  const { user } = useAuthStore();
  
  const [event, setEvent] = useState<Event | null>(null);
  const [stalls, setStalls] = useState<(Stall & { liveWaitTime?: number; liveIsOpen?: boolean })[]>([]);
  const [activePhase, setActivePhase] = useState('pre');

  useEffect(() => {
    // Demo fallback logic
    if (eventId === 'seed-event-123' || !eventId) {
      setEvent({
        id: 'seed-event-123',
        name: "IPL 2025 (Showcase Mode)",
        sport: "cricket",
        venue: "Wankhede Venue",
        status: "live",
        totalCapacity: 33000,
        mapImageUrl: "/stadium_map.png",
        createdBy: "admin",
        phase: activePhase,
        date: Date.now()
      });
      
      const mockStalls: (Stall & { liveWaitTime?: number; liveIsOpen?: boolean })[] = [
        { id: "s1", name: "Premium Burgers", type: "food", waitTimeMinutes: 5, isOpen: true, zoneId: "zone-north", coordinates: { x: 80, y: 30 }, liveWaitTime: 5, liveIsOpen: true },
        { id: "s2", name: "Spicy Tacos", type: "food", waitTimeMinutes: 12, isOpen: true, zoneId: "zone-south", coordinates: { x: 120, y: 250 }, liveWaitTime: 12, liveIsOpen: true },
        { id: "s3", name: "Stadium Pizzas", type: "food", waitTimeMinutes: 18, isOpen: true, zoneId: "zone-east", coordinates: { x: 280, y: 100 }, liveWaitTime: 18, liveIsOpen: true },
        { id: "s4", name: "Veggie Wraps", type: "food", waitTimeMinutes: 2, isOpen: true, zoneId: "zone-west", coordinates: { x: 20, y: 120 }, liveWaitTime: 2, liveIsOpen: true },
        { id: "s5", name: "Chill Drinks", type: "beverages", waitTimeMinutes: 1, isOpen: true, zoneId: "zone-north", coordinates: { x: 150, y: 30 }, liveWaitTime: 1, liveIsOpen: true },
        { id: "s6", name: "Beer Wall", type: "beverages", waitTimeMinutes: 8, isOpen: true, zoneId: "zone-south", coordinates: { x: 80, y: 250 }, liveWaitTime: 8, liveIsOpen: true },
        { id: "s7", name: "Coffee House", type: "beverages", waitTimeMinutes: 3, isOpen: true, zoneId: "zone-east", coordinates: { x: 260, y: 80 }, liveWaitTime: 3, liveIsOpen: true },
        { id: "s8", name: "North Toilets", type: "toilet", waitTimeMinutes: 0, isOpen: true, zoneId: "zone-north", coordinates: { x: 200, y: 30 }, liveWaitTime: 0, liveIsOpen: true },
        { id: "s9", name: "South Toilets", type: "toilet", waitTimeMinutes: 14, isOpen: true, zoneId: "zone-south", coordinates: { x: 200, y: 250 }, liveWaitTime: 14, liveIsOpen: true },
      ];
      setStalls(mockStalls);
      return;
    }

    // 1. Fetch Event Document
    getDoc(doc(db, 'events', eventId)).then(d => {
      if (d.exists()) {
        setEvent({ id: d.id, ...d.data() } as Event);
        setActivePhase(d.data()?.phase || 'pre');
      }
    });

    // 2. Listen to Stalls Config
    const sUnsub = onSnapshot(collection(db, 'events', eventId, 'stalls'), (snap) => {
      const baseStalls = snap.docs.map(d => ({ id: d.id, ...d.data() } as Stall));
      setStalls(baseStalls);

      // Now set up RTDB listener for queues to merge them
      const qRef = ref(rtdb, `liveData/${eventId}/queues`);
      onValue(qRef, (qSnap) => {
         const queueData = qSnap.val() || {};
         setStalls(prev => prev.map(s => {
           const live = queueData[s.id];
           return { ...s, liveWaitTime: live?.waitTime, liveIsOpen: live?.isOpen };
         }));
      });
    });

    return () => sUnsub();
  }, [eventId]);

  const handleUpdateWaitTime = async (stallId: string, delta: number, currentWait: number) => {
    let newWait = currentWait + delta;
    if (newWait < 0) newWait = 0;
    
    await update(ref(rtdb, `liveData/${eventId}/queues/${stallId}`), {
      waitTime: newWait,
      lastUpdated: Date.now()
    });
  };

  const handleToggleStall = async (stallId: string, currentStatus: boolean) => {
    await update(ref(rtdb, `liveData/${eventId}/queues/${stallId}`), {
      isOpen: !currentStatus,
      lastUpdated: Date.now()
    });
  };

  const handlePhaseChange = async (phase: string) => {
    if (phase === activePhase) return;
    setActivePhase(phase);
    
    // Call the /api/phase endpoint
    await fetch('/api/phase', {
      method: 'POST',
      body: JSON.stringify({ eventId, phase, adminId: user?.uid })
    });
  };

  return (
    <div className="p-8 pb-12 mix-w-7xl mx-auto space-y-6">
      <div className="flex justify-between flex-wrap gap-4 items-center">
        <div>
          <h2 className="text-3xl font-black mb-1">Live Operations Hub</h2>
          <p className="text-admin-muted text-sm">{event?.name || 'Loading...'}</p>
        </div>

        {/* Phase Selector */}
        <div className="bg-admin-card border border-white/10 rounded-lg p-2 flex space-x-1">
          {['pre', 'kickoff', 'halftime', 'fulltime'].map((ph) => (
            <button
              key={ph}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors capitalize ${activePhase === ph ? 'bg-admin-accent text-white shadow-lg' : 'text-admin-muted hover:text-white hover:bg-white/5'}`}
              onClick={() => handlePhaseChange(ph)}
            >
              {ph}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Col: Heatmap / Camera mockup */}
        <div className="md:col-span-1 space-y-6">
          <Card className="h-64 border-white/10 overflow-hidden relative group">
            <div className="absolute inset-0 bg-blue-900/30 overflow-hidden">
               {/* Animated fake heatmap mesh */}
               <div className="absolute top-[20%] left-[30%] w-48 h-48 bg-red-500/60 blur-[60px] animate-pulse rounded-full" />
               <div className="absolute top-[60%] left-[60%] w-56 h-56 bg-yellow-400/60 blur-[60px] animate-pulse delay-700 rounded-full" />
               <div className="absolute top-[40%] left-[10%] w-32 h-32 bg-[#00e676]/40 blur-[50px] animate-pulse delay-1000 rounded-full" />
               
               {/* Mock Grid Overlay */}
               <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
            </div>
            <CardHeader className="relative z-10 bg-gradient-to-b from-black/80 to-transparent p-4 pb-8">
              <CardTitle className="text-sm font-black flex items-center uppercase tracking-tighter">
                 <div className="w-2 h-2 rounded-full bg-red-500 mr-2 animate-ping" />
                 Live Density Analysis
              </CardTitle>
            </CardHeader>
            <div className="absolute bottom-4 left-4 z-10 bg-black/80 border border-white/10 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center">
               <span className="text-yellow-400 mr-2">●</span> Moderate Flow — East Entrance
            </div>
          </Card>
        </div>

        {/* Right Col: Queue Management Table */}
        <div className="md:col-span-2">
          <Card className="h-full border-white/10">
             <CardHeader className="flex flex-row justify-between items-center bg-white/5 border-b border-white/5">
                <CardTitle className="text-lg">Stall Management</CardTitle>
                <Badge variant="outline"><SlidersHorizontal size={12} className="mr-1" /> Ops</Badge>
             </CardHeader>
             <CardContent className="p-0 overflow-x-auto">
               <table className="w-full text-sm text-left align-middle">
                 <thead className="bg-[#182133] text-admin-muted text-xs uppercase sticky top-0">
                   <tr>
                     <th className="px-6 py-3 font-semibold">Stall Name & Zone</th>
                     <th className="px-6 py-3 font-semibold">Status</th>
                     <th className="px-6 py-3 font-semibold text-center">Wait Time Control</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-white/5">
                   {stalls.sort((a,b) => a.type.localeCompare(b.type)).map(stall => {
                     const waitTime = stall.liveWaitTime ?? stall.waitTimeMinutes;
                     const isOpen = stall.liveIsOpen ?? stall.isOpen;
                     
                     return (
                       <tr key={stall.id} className="hover:bg-white/5 transition-colors group">
                         <td className="px-6 py-4">
                           <p className="font-bold text-white mb-0.5">{stall.name}</p>
                           <p className="text-xs text-admin-muted capitalize">{stall.type}</p>
                         </td>
                         <td className="px-6 py-4">
                            <button 
                              onClick={() => handleToggleStall(stall.id, isOpen)}
                              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors border ${isOpen ? 'bg-green-500/10 text-green-400 border-green-500/30 hover:bg-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/30 hover:bg-red-500/20'}`}
                            >
                              {isOpen ? 'OPEN' : 'CLOSED'}
                            </button>
                         </td>
                         <td className="px-6 py-4">
                            <div className="flex items-center justify-center space-x-3">
                              <button 
                                onClick={() => handleUpdateWaitTime(stall.id, -5, waitTime)}
                                className="w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold"
                              >-</button>
                              <div className="w-16 text-center font-mono font-bold text-lg bg-[#0f172a] rounded py-1 border border-white/5 shadow-inner">
                                {waitTime}
                              </div>
                              <button 
                                onClick={() => handleUpdateWaitTime(stall.id, +5, waitTime)}
                                className="w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold"
                              >+</button>
                            </div>
                         </td>
                       </tr>
                     );
                   })}
                 </tbody>
               </table>
             </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
