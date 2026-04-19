'use client';

import { useState, useEffect } from 'react';
import { X, Bell, Info, AlertTriangle, Sparkles, Trash2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Alert } from '@/types';

export default function NotificationTray({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    // 1. Listen for active alerts
    const q = query(collection(db, 'alerts'), where('isActive', '==', true), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const alerts = snap.docs.map(d => ({ 
        id: d.id, 
        source: 'Admin', 
        type: d.data().type,
        message: d.data().message,
        time: d.data().createdAt,
        isAlert: true
      }));
      
      // 2. Add some hardcoded AI tips for the demo if empty
      const demoTips = [
        { id: 'tip-1', source: 'VenueIQ AI', type: 'info', message: 'Restrooms in North Stand are currently at 0 min wait.', time: Date.now() - 300000, isAlert: false },
        { id: 'tip-2', source: 'VenueIQ AI', type: 'info', message: 'Earn +10 points by using Gate 4 for your exit today.', time: Date.now() - 900000, isAlert: false },
      ];
      
      setNotifications([...alerts, ...demoTips].sort((a,b) => b.time - a.time));
      setLoading(false);
    });

    return () => unsub();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] transition-all duration-500">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in" onClick={onClose} />
      
      {/* Drawer */}
      <div className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm bg-fan-bg border-l border-white/10 shadow-2xl animate-in slide-in-from-right duration-300 flex flex-col">
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-fan-card/50">
           <div className="flex items-center space-x-2">
              <Bell size={18} className="text-fan-accent" />
              <h2 className="font-bold text-lg">Notifications</h2>
           </div>
           <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
              <X size={20} />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
           {loading ? (
             <div className="flex flex-col items-center justify-center h-full space-y-2 opacity-50">
                <div className="w-8 h-8 border-2 border-fan-accent border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-medium uppercase tracking-widest">Syncing Intelligence</p>
             </div>
           ) : notifications.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-full text-center space-y-4 px-8">
                <div className="bg-white/5 p-6 rounded-full text-fan-muted">
                   <Bell size={40} />
                </div>
                <p className="text-sm font-medium">All caught up!</p>
                <p className="text-xs text-fan-muted leading-relaxed">Admin updates and AI routing tips will appear here in real-time.</p>
             </div>
           ) : (
             notifications.map((notif) => (
               <div key={notif.id} className={`p-4 rounded-xl border transition-all ${notif.isAlert ? 'bg-emergency-bg/10 border-red-500/30' : 'bg-fan-card/50 border-white/5'}`}>
                  <div className="flex justify-between items-start mb-2">
                     <div className="flex items-center space-x-2">
                        {notif.isAlert ? <AlertTriangle size={14} className="text-red-500" /> : <Sparkles size={14} className="text-fan-accent" />}
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-60">{notif.source}</span>
                     </div>
                     <span className="text-[9px] text-fan-muted">{new Date(notif.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-sm font-medium leading-relaxed text-gray-200">
                    {notif.message}
                  </p>
                  {notif.isAlert && (
                    <Badge variant="outline" className="mt-3 text-[9px] border-red-500/40 text-red-400">Action Required</Badge>
                  )}
               </div>
             ))
           )}
        </div>

        {notifications.length > 0 && (
          <div className="p-4 bg-fan-card/30 border-t border-white/5">
            <Button variant="ghost" className="w-full text-xs text-fan-muted hover:text-white hover:bg-white/5">
                <Trash2 size={12} className="mr-2" /> Clear History
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
