'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { collection, onSnapshot, query, where, getDocs } from 'firebase/firestore';
import { ref, onValue } from 'firebase/database';
import { db, rtdb } from '@/lib/firebase';
import { Event } from '@/types';
import { Users, AlertCircle, Clock, Map, Sparkles, Brain, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DEMO_EVENT_ID, DEMO_ADMIN_UID } from '@/lib/constants';
import { cn } from '@/lib/utils';

// Dynamically import heavy UI elements
const KPICard = dynamic(() => import('@/components/admin/KPICard').then(mod => mod.KPICard), {
  loading: () => <div className="h-32 w-full bg-admin-card animate-pulse rounded-xl" />,
  ssr: false
});

const AttendanceChart = dynamic(() => import('@/components/admin/AttendanceChart').then(mod => mod.AttendanceChart), {
  loading: () => <div className="h-full w-full bg-admin-card animate-pulse rounded-xl" />,
  ssr: false
});

/**
 * AdminDashboard - Central Command Center
 * Optimized for performance via dynamic segmenting and strictly typed data handling.
 */
export default function AdminDashboard() {
  const [activeEvent, setActiveEvent] = useState<Event | null>(null);
  const [totalCrowd, setTotalCrowd] = useState(0);
  const [avgWait, setAvgWait] = useState(0);
  const [activeAlerts, setActiveAlerts] = useState(0);
  const [aiAdvice, setAiAdvice] = useState("AI Monitoring active...");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [logs, setLogs] = useState([
    {time: "2m ago", msg: "AI: Gate B routing balanced", type: "system"},
    {time: "8m ago", msg: "Manual Override: Zone North high density alert", type: "warn"},
    {time: "15m ago", msg: "Sync: All fans notified of kickoff", type: "system"}
  ]);

  useEffect(() => {
    // 1. Fetch live event
    const fetchEvent = async () => {
      try {
        const q = query(collection(db, 'events'), where('status', '==', 'live'));
        const snap = await getDocs(q);
        if (!snap.empty) {
          const docs = snap.docs.sort((a,b) => (b.data().date || 0) - (a.data().date || 0));
          const evt = { id: docs[0].id, ...docs[0].data() } as Event;
          setActiveEvent(evt);
          
          // Alerts listener
          const aq = query(collection(db, 'alerts'), where('isActive', '==', true), where('eventId', '==', evt.id));
          onSnapshot(aq, (asnap) => setActiveAlerts(asnap.size));

          // Real-time crowd stats from RTDB
          const crowdRef = ref(rtdb, `liveData/${evt.id}/crowd`);
          onValue(crowdRef, (snapshot) => {
            let total = 0;
            const data = snapshot.val();
            if (data) {
              Object.values(data).forEach((z: any) => total += z.count || 0);
            }
            setTotalCrowd(total);
          });
        } else {
          throw new Error("No live event");
        }
      } catch (e) {
        // Demo Fallback
        setActiveEvent({ 
          id: DEMO_EVENT_ID, 
          name: "IPL 2025: MI vs CSK (Demo Mode)", 
          venue: "Wankhede Stadium",
          totalCapacity: 33108,
          sport: 'cricket',
          status: 'live',
          date: Date.now(),
          mapImageUrl: ''
        });
        setTotalCrowd(12480);
        setAvgWait(12);
        setActiveAlerts(1);
      }
    };
    fetchEvent();
  }, []);

  const handleOptimization = () => {
    setIsOptimizing(true);
    setAiAdvice("Scanning for crowd bottlenecks...");
    
    setTimeout(() => {
      setAiAdvice("Optimization Applied: Rerouting North Stand fans to Gate D for 12% faster exit flow.");
      setLogs(prev => [{ time: "Just now", msg: "AI: Rerouting optimization deployed", type: "success" }, ...prev]);
      setIsOptimizing(false);
    }, 2500);
  };

  return (
    <div className="p-8 pb-12 w-full max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black mb-1 text-white tracking-tight">Overview</h2>
          <p className="text-admin-muted text-sm font-medium">{activeEvent?.name || 'Synchronizing venue data...'}</p>
        </div>
        <div className="bg-admin-card rounded-full px-4 py-1.5 border border-white/10 flex items-center shadow-lg">
           <span className="w-2 h-2 rounded-full bg-[#00e676] animate-pulse mr-2 shadow-[0_0_8px_#00e676]" />
           <span className="text-[10px] font-black uppercase tracking-[0.2em] text-admin-muted">Live Dashboard</span>
        </div>
      </div>

      {/* KPI Stats Row (Dynamic) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPICard title="Total Detected Crowd" value={totalCrowd.toLocaleString()} icon={Users} trend="+12% from last hour" color="text-blue-400" dataCy="kpi-crowd" />
        <KPICard title="Active Alerts" value={activeAlerts} icon={AlertCircle} trend={activeAlerts > 0 ? "Requires attention" : "No active threats"} color={activeAlerts > 0 ? "text-red-400" : "text-admin-muted"} dataCy="kpi-alerts" />
        <KPICard title="Avg. Overall Wait Time" value={`${avgWait} min`} icon={Clock} trend="-2 min via Smart Routing" color="text-[#00e676]" dataCy="kpi-wait" />
        <KPICard title="Open Gates" value="4 / 4" icon={Map} trend="All gates operating normally" color="text-admin-accent" dataCy="kpi-gates" />
      </div>

      {/* AI Ops Consultant */}
      <Card className="bg-gradient-to-r from-admin-card to-[#1a2b4c] border-[#00e676]/30 relative overflow-hidden group shadow-2xl">
         <div className="absolute top-[-20%] right-[-10%] opacity-5 group-hover:opacity-10 transition-opacity">
            <Brain size={200} />
         </div>
         <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
               <div className="bg-[#00e676]/10 p-3 rounded-full border border-[#00e676]/30 text-[#00e676] animate-pulse">
                  <Sparkles size={24} />
               </div>
               <div>
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-[#00e676] mb-1">AI Ops Consultant</h3>
                  <p className="text-lg font-bold text-white max-w-2xl leading-tight">
                     {aiAdvice}
                  </p>
               </div>
            </div>
            <Button 
               size="lg" 
               className={cn(
                 "bg-[#00e676] text-black hover:bg-[#00c853] font-black uppercase tracking-widest transition-all shadow-xl",
                 isOptimizing && "opacity-50 cursor-wait"
               )}
               onClick={handleOptimization}
               disabled={isOptimizing}
            >
               {isOptimizing ? "Optimizing..." : "Apply Optimization"}
            </Button>
         </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[400px]">
        {/* Attendance Timeline Chart (Dynamic) */}
        <AttendanceChart />

        {/* Action Feed / System Log */}
        <Card className="col-span-1 h-full flex flex-col overflow-hidden bg-admin-card border-white/5 shadow-lg">
          <CardHeader className="pb-2 border-b border-white/5">
            <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center text-admin-muted">
               <Activity size={14} className="mr-2 text-admin-accent" /> System Log
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto space-y-4 p-4 custom-scrollbar">
            {logs.map((log, i) => (
              <div key={i} className={cn(
                "flex flex-col text-xs border-l-2 pl-3 pb-1 transition-all animate-in slide-in-from-left-2",
                log.type === 'warn' ? 'border-red-500/50' : 'border-[#00e676]/30'
              )}>
                <span className="text-[9px] text-admin-muted font-mono mb-1">{log.time}</span>
                <span className={cn(
                  "font-medium leading-relaxed font-semibold",
                  log.type === 'warn' ? 'text-red-400' : 'text-gray-200'
                )}>
                  {log.msg}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
