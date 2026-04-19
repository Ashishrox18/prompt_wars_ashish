'use client';

import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { Bell, Info, AlertTriangle, Zap } from 'lucide-react';

export default function LiveNotification() {
  const [notification, setNotification] = useState<{ type: string; message: string } | null>(null);

  useEffect(() => {
    // 1. Listen for new alerts
    const q = query(collection(db, 'alerts'), where('isActive', '==', true));
    const unsub = onSnapshot(q, (snap) => {
      // Find the most recent alert
      const recent = snap.docs.sort((a,b) => (b.data().createdAt || 0) - (a.data().createdAt || 0))[0];
      if (recent) {
        const data = recent.data();
        if (Date.now() - (data.createdAt || 0) < 10000) { // Only show if created in last 10s
           setNotification({ type: data.type, message: data.message });
           setTimeout(() => setNotification(null), 8000);
        }
      }
    });

    // 2. Listen for event phase changes
    const eq = query(collection(db, 'events'), where('status', '==', 'live'));
    const unsubEvent = onSnapshot(eq, (snap) => {
       const recent = snap.docs.sort((a,b) => (b.data().date || 0) - (a.data().date || 0))[0];
       if (recent) {
          const data = recent.data();
          // This is a bit tricky to detect *change* without state, 
          // but for demo we can just check if phase just updated.
       }
    });

    return () => { unsub(); unsubEvent(); };
  }, []);

  if (!notification) return null;

  const colors: any = {
    info: 'bg-blue-600 border-blue-400',
    warning: 'bg-orange-600 border-orange-400',
    emergency: 'bg-red-600 border-red-400 animate-bounce',
    evacuation: 'bg-red-800 border-red-500 animate-pulse',
  };

  const Icon: any = notification.type === 'info' ? Info : notification.type === 'warning' ? Zap : AlertTriangle;

  return (
    <div className="fixed top-4 left-4 right-4 z-[100] animate-in slide-in-from-top-10 duration-500">
      <div className={`p-4 rounded-2xl border-2 shadow-2xl flex items-center space-x-4 ${colors[notification.type] || colors.info}`}>
        <div className="bg-white/20 p-2 rounded-full">
           <Icon size={24} className="text-white" />
        </div>
        <div className="flex-1">
           <p className="text-[10px] uppercase font-black tracking-widest text-white/70">VenueIQ Live Alert</p>
           <p className="text-sm font-bold text-white leading-tight">{notification.message}</p>
        </div>
        <button onClick={() => setNotification(null)} className="text-white/50 hover:text-white">
           <Bell size={18} />
        </button>
      </div>
    </div>
  );
}
