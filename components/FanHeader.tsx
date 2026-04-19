'use client';

import { useAuthStore } from '@/store/authStore';
import { Bell, Award } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function FanHeader({ onOpenNotifications }: { onOpenNotifications: () => void }) {
  const { user } = useAuthStore();
  const firstName = user?.displayName?.split(' ')[0] || 'Fan';

  const router = useRouter();

  return (
    <div className="sticky top-0 left-0 w-full z-40 bg-fan-bg/80 backdrop-blur-xl border-b border-white/5 px-4 py-3 flex items-center justify-between shadow-lg">
      <div className="flex flex-col">
         <h1 className="text-lg font-bold tracking-tight">Hi, {firstName} 👋</h1>
         <div className="flex items-center space-x-2">
            <span className="text-[10px] uppercase font-black tracking-widest text-fan-muted">VenueIQ Companion</span>
            <div className="w-1 h-1 rounded-full bg-fan-accent animate-pulse" />
         </div>
      </div>

      <div className="flex items-center space-x-3">
         {/* Points Badge - Clickable */}
         <button 
           onClick={() => router.push('/rewards')}
           className="bg-fan-accent/10 border border-fan-accent/30 rounded-full px-3 py-1.5 flex items-center space-x-2 hover:bg-fan-accent/20 transition-all active:scale-95 cursor-pointer group"
         >
            <Award size={14} className="text-fan-accent group-hover:scale-110 transition-transform" />
            <span className="text-xs font-black text-fan-accent">{user?.points || 0}</span>
         </button>

         {/* Notification Bell */}
         <button 
           onClick={onOpenNotifications}
           className="relative p-2 bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-all active:scale-90"
         >
            <Bell size={18} className="text-gray-300" />
            <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-fan-bg shadow-[0_0_5px_rgba(239,68,68,0.5)]" />
         </button>
      </div>
    </div>
  );
}
