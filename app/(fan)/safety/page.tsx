'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  ShieldAlert, 
  MapPin, 
  PhoneCall, 
  LogOut, 
  AlertTriangle, 
  History, 
  Navigation2,
  Stethoscope,
  ShieldCheck
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SafetyHubPage() {
  const { user } = useAuthStore();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Listen for all alerts (active and historical)
    const q = query(collection(db, 'alerts'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setAlerts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const activeAlerts = alerts.filter(a => a.isActive);
  const historicalAlerts = alerts.filter(a => !a.isActive);

  return (
    <div className="p-4 space-y-6 animate-in fade-in pb-10">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-2">
         <h1 className="text-xl font-black uppercase tracking-tight flex items-center">
           <ShieldAlert className="mr-2 text-red-500" /> Safety Hub
         </h1>
         <Badge className="bg-red-500/10 text-red-500 border-red-500/20 font-black uppercase text-[9px]">Protective Mode</Badge>
      </div>

      {/* AI Exit Advice (Always present but adapts to density) */}
      <div className="bg-gradient-to-br from-[#1a1c2e] to-fan-card border border-[#00e676]/30 p-5 rounded-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#00e676]/5 blur-3xl -mr-10 -mt-10" />
        <h3 className="text-[#00e676] font-black text-[10px] uppercase tracking-widest mb-2 flex items-center">
           <Navigation2 size={12} className="mr-1.5" /> AI Venue Orchestration
        </h3>
        <p className="text-white text-lg font-black leading-tight mb-4">
          Current optimal exit strategy: <span className="underline decoration-[#00e676] decoration-4 underline-offset-4">Gate 4</span>. 
        </p>
        <p className="text-xs text-fan-muted leading-relaxed mb-4">
           AI predicts high density at South Stand near full-time. We recommend moving toward Gate 4 now to avoid the 45-minute post-match queue.
        </p>
        <Button 
          onClick={() => router.push('/map')}
          className="w-full bg-[#00e676]/10 border border-[#00e676]/30 text-[#00e676] font-black uppercase tracking-widest hover:bg-[#00e676] hover:text-black transition-all"
        >
          View Live Exit Flow
        </Button>
      </div>

      {/* Active Broadcasts */}
      {activeAlerts.length > 0 && (
        <div>
          <h3 className="text-[10px] font-black uppercase text-fan-muted tracking-widest mb-3 italic">Live Broadcasts</h3>
          <div className="space-y-3">
             {activeAlerts.map(alert => (
               <div key={alert.id} className="bg-red-500/10 border border-red-500/30 p-4 rounded-2xl flex items-start animate-pulse-alert">
                  <AlertTriangle size={20} className="text-red-500 mr-3 shrink-0" />
                  <div>
                    <h4 className="text-sm font-black text-red-400 uppercase tracking-tight">{alert.type}</h4>
                    <p className="text-sm text-white font-medium mt-1 leading-snug">{alert.message}</p>
                    <span className="text-[9px] text-red-400/60 font-black mt-2 inline-block lowercase">Broadcasted {new Date(alert.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
               </div>
             ))}
          </div>
        </div>
      )}

      {/* Quick Assistance Grid */}
      <div className="grid grid-cols-2 gap-3">
         <div className="bg-fan-card/50 border border-white/5 p-4 rounded-2xl">
            <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center mb-3 border border-blue-500/20">
               <Stethoscope size={20} className="text-blue-400" />
            </div>
            <h4 className="font-black text-xs uppercase tracking-tight">Medical Help</h4>
            <p className="text-[9px] text-fan-muted mt-1">Request assist to seat</p>
            <Button size="sm" variant="ghost" className="w-full mt-3 h-8 text-[10px] font-black uppercase text-blue-400 p-0 hover:bg-transparent">Tap to call</Button>
         </div>
         <div className="bg-fan-card/50 border border-white/5 p-4 rounded-2xl">
            <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center mb-3 border border-orange-500/20">
               <ShieldCheck size={20} className="text-orange-400" />
            </div>
            <h4 className="font-black text-xs uppercase tracking-tight">Security</h4>
            <p className="text-[9px] text-fan-muted mt-1">Report an incident</p>
            <Button size="sm" variant="ghost" className="w-full mt-3 h-8 text-[10px] font-black uppercase text-orange-400 p-0 hover:bg-transparent">Request officer</Button>
         </div>
      </div>

      {/* History */}
      <div>
        <h3 className="text-[10px] font-black uppercase text-fan-muted tracking-widest mb-3 flex items-center">
           <History size={12} className="mr-1.5" /> Intelligence History
        </h3>
        <div className="bg-fan-card/30 rounded-2xl border border-white/5 overflow-hidden divide-y divide-white/5">
           {historicalAlerts.slice(0, 5).map(alert => (
             <div key={alert.id} className="p-4 flex items-center justify-between opacity-60">
                <div className="flex-1">
                   <p className="text-xs font-bold text-gray-200">{alert.message}</p>
                   <span className="text-[9px] uppercase font-black text-fan-muted mt-1 inline-block">{alert.type} • Deactivated</span>
                </div>
                <Badge variant="outline" className="ml-3 text-[9px] border-white/10 text-fan-muted">Archived</Badge>
             </div>
           ))}
           {historicalAlerts.length === 0 && (
             <div className="p-10 text-center opacity-30">
                <p className="text-[10px] font-black uppercase tracking-widest">No Historical Logs</p>
             </div>
           )}
        </div>
      </div>

      {/* Emergency Contact */}
      <Card className="bg-red-950/20 border border-red-500/10 p-4 rounded-2xl">
         <div className="flex items-center space-x-3">
            <div className="bg-red-500 p-3 rounded-full text-white shadow-lg animate-pulse">
               <PhoneCall size={20} />
            </div>
            <div>
               <h4 className="font-black text-sm uppercase tracking-tight text-red-500">Emergency Line</h4>
               <p className="text-[10px] text-red-400/60 font-bold">24/7 On-Site Response</p>
               <p className="text-lg font-black tracking-tighter text-white mt-1">+91 022 2281 1234</p>
            </div>
         </div>
      </Card>

    </div>
  );
}
