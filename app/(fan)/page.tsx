'use client';

import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, AlertTriangle, Search, Activity, DoorOpen, Sparkles, ShieldAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Event, Alert } from '@/types';
import { useRouter } from 'next/navigation';
import { getFanSuggestion } from '@/lib/ai-engine';
import { cn } from '@/lib/utils';
import { rtdb } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import { GeminiAssistant } from '@/components/fan/GeminiAssistant';

export default function FanHome() {
  const { user } = useAuthStore();
  const [activeEvent, setActiveEvent] = useState<Event | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [aiTip, setAiTip] = useState("AI Analyzing current venue flow...");
  const router = useRouter();

  // Simulated live match time/score
  const score = "MI 142/4 (15.2)";

  useEffect(() => {
    // Demo fallback
    if (user?.uid.startsWith('demo-')) {
      setActiveEvent({
        id: 'seed-event-123',
        name: "IPL 2025 — MI vs CSK",
        sport: "cricket",
        venue: "Wankhede Venue, Mumbai",
        date: Date.now(),
        status: "live",
        totalCapacity: 33000,
        mapImageUrl: "/stadium_map.png",
        createdBy: "admin",
        phase: "kickoff"
      });
      return;
    }

    // Fetch live event
    const q = query(collection(db, 'events'), where('status', '==', 'live'));
    const unsub = onSnapshot(q, (snap) => {
      if (!snap.empty) {
        setActiveEvent({ id: snap.docs[0].id, ...snap.docs[0].data() } as Event);
      }
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!activeEvent) return;
    // Skip Firebase fetch in demo mode
    if (user?.uid.startsWith('demo-')) return;
    const aq = query(collection(db, 'alerts'), where('isActive', '==', true), where('eventId', '==', activeEvent.id));
    const aunsub = onSnapshot(aq, (snap) => {
      const activeAlerts = snap.docs.map(d => ({ id: d.id, ...d.data() } as Alert));
      setAlerts(activeAlerts);
    });
    return () => aunsub();
  }, [activeEvent, user]);

  useEffect(() => {
    if (!activeEvent) return;
    // Demo mode — serve a static AI tip, skip RTDB
    if (user?.uid.startsWith('demo-')) {
      setAiTip("🟢 North entrance has 40% less congestion. Head to Stall 4 now — only 3 min wait.");
      return;
    }
    const stateRef = ref(rtdb, `liveData/${activeEvent.id}`);
    const unsub = onValue(stateRef, (snap) => {
      const data = snap.val();
      if (data) {
        const systemState = {
          zones: Object.keys(data.crowd || {}).map(id => ({ id, name: id.replace('zone-', ''), ...data.crowd[id] })),
          stalls: Object.keys(data.queues || {}).map(id => ({ id, name: id, waitTime: data.queues[id].waitTime, isOpen: data.queues[id].isOpen })),
          phase: activeEvent.phase
        };
        setAiTip(getFanSuggestion(systemState as any, user?.seatSection));
      }
    });
    return () => unsub();
  }, [activeEvent, user]);

  return (
    <div className="p-4 space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {alerts.length > 0 && (
        <div className="bg-emergency-bg text-white p-4 rounded-2xl border border-red-500 flex items-start shadow-[0_0_20px_rgba(220,38,38,0.3)] animate-pulse-alert cursor-pointer" onClick={() => router.push('/safety')}>
          <AlertTriangle className="mr-3 shrink-0 text-red-400" />
          <div className="flex-1">
            <h3 className="font-black text-[10px] uppercase tracking-widest mb-1 text-red-400">High Alert Response</h3>
            <p className="text-sm leading-snug font-medium">{alerts[0].message}</p>
            <p className="text-[10px] mt-2 opacity-60 font-bold uppercase">Tap for AI Exit Strategy →</p>
          </div>
        </div>
      )}

      {/* Live Match Card */}
      <Card className="bg-gradient-to-br from-blue-900/40 to-fan-card border border-white/5 overflow-hidden relative">
        <div className="absolute -right-8 -top-8 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full" />
        <CardContent className="p-5">
          <div className="flex justify-between items-start mb-4">
             <Badge className="bg-fan-accent/20 text-fan-accent border border-fan-accent/30 hover:bg-fan-accent/30 lowercase font-black px-2 py-0">
               {activeEvent?.phase === 'halftime' ? 'Half Time' : (activeEvent?.phase || 'Live')}
             </Badge>
             <span className="text-[10px] font-black uppercase text-fan-muted tracking-widest animate-pulse">Live Feed</span>
          </div>
          <h2 className="text-xl font-black mb-1">{activeEvent?.name || 'Loading Match...'}</h2>
          <p className="text-sm text-fan-muted flex items-center">
            <MapPin size={12} className="mr-1 inline text-fan-accent" /> {activeEvent?.venue || 'Venue Detection...'}
          </p>
          <div className="mt-6 flex items-center justify-between">
             <p className="text-3xl font-black tracking-tighter text-fan-accent drop-shadow-md">{score}</p>
             <div className="flex -space-x-2">
                {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full border-2 border-fan-card bg-gray-800" />)}
             </div>
          </div>
        </CardContent>
      </Card>

      {/* Intelligence Card */}
      <div className="bg-fan-card/40 backdrop-blur-xl rounded-2xl p-5 border border-fan-accent/20 relative group hover:border-fan-accent/40 transition-all cursor-pointer overflow-hidden">
        <div className="absolute top-0 left-0 w-1 bg-fan-accent h-full group-hover:w-full group-hover:opacity-5 transition-all" />
        <div className="flex items-center justify-between mb-3">
           <div className="flex items-center text-fan-accent">
             <Activity size={16} className="mr-2" />
             <span className="text-[10px] font-black tracking-widest uppercase">Intel Strategy</span>
           </div>
           <button onClick={(e) => { e.stopPropagation(); setAiTip("Recalculating venue patterns..."); setTimeout(() => setAiTip("Traffic patterns stabilized. North Stand exit recommended via Gate 4."), 1500); }} className="p-1.5 hover:bg-white/5 rounded-lg text-fan-muted hover:text-fan-accent transition-colors">
              <Sparkles size={14} />
           </button>
        </div>
        <p className="text-sm text-gray-200 font-medium leading-relaxed">
          {aiTip}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <QuickAction icon={Search} label="Find Food" desc="Live wait times" onClick={() => router.push('/queues')} />
        <QuickAction icon={ShieldAlert} label="Safety Hub" desc="Emergency Guidance" highlight onClick={() => router.push('/safety')} />
      </div>

      <GeminiAssistant />
    </div>
  );
}

function QuickAction({ icon: Icon, label, desc, onClick, highlight }: { icon: any, label: string, desc: string, onClick: () => void, highlight?: boolean }) {
  return (
    <button onClick={onClick} className={cn(
      "flex flex-col items-start justify-center p-4 rounded-2xl border transition-all active:scale-95 group relative overflow-hidden h-28",
      highlight ? "bg-red-500/10 border-red-500/30" : "bg-fan-card/50 border-white/5 hover:border-fan-accent/30"
    )}>
      <div className={cn(
        "p-2 rounded-lg mb-2",
        highlight ? "bg-red-500/20 text-red-400" : "bg-white/5 text-fan-muted group-hover:text-fan-accent"
      )}>
        <Icon size={20} />
      </div>
      <span className="text-xs font-black uppercase tracking-tight text-white">{label}</span>
      <span className="text-[9px] font-medium text-fan-muted tracking-tight">{desc}</span>
    </button>
  );
}
