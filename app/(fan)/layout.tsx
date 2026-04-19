'use client';

import { useState } from 'react';
import AuthGuard from '@/components/AuthGuard';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Map as MapIcon, Users, Clock, Award } from 'lucide-react';
import { cn } from '@/lib/utils';
import FanHeader from '@/components/FanHeader';
import NotificationTray from '@/components/NotificationTray';

/**
 * FanLayout - Optimized Mobile-First Fan Experience.
 * Enforces Accessibility through ARIA landmarks and aria-current states.
 */
export default function FanLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const navItems = [
    { label: 'Home', icon: Home, path: '/' },
    { label: 'Map', icon: MapIcon, path: '/map' },
    { label: 'Queues', icon: Clock, path: '/queues' },
    { label: 'Group', icon: Users, path: '/group' },
    { label: 'Rewards', icon: Award, path: '/rewards' },
  ];

  return (
    <AuthGuard requireRole="fan">
      <div className="flex flex-col h-screen max-w-md mx-auto bg-fan-bg text-fan-text relative overflow-hidden shadow-2xl border-x border-white/5">
        
        {/* Global Fan Header */}
        <FanHeader onOpenNotifications={() => setIsNotifOpen(true)} />
        
        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-24 scroll-smooth">
          {children}
        </div>

        {/* Intelligence Tray */}
        <NotificationTray isOpen={isNotifOpen} onClose={() => setIsNotifOpen(false)} />
        
        {/* Bottom Navigation Landmark */}
        <nav 
          aria-label="Fan Experience Navigation" 
          className="absolute bottom-0 left-0 w-full h-18 py-2 bg-fan-card/95 backdrop-blur-2xl border-t border-white/10 flex items-center justify-around z-50 px-2 pb-6"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;
            
            return (
              <button
                key={item.path}
                onClick={() => router.push(item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full space-y-1 transition-all duration-300",
                  isActive ? "text-fan-accent" : "text-fan-muted hover:text-white"
                )}
              >
                <div className={cn(
                  "p-2 rounded-xl transition-all",
                  isActive ? "bg-fan-accent/10 border border-fan-accent/20" : "bg-transparent"
                )}>
                  <Icon 
                    size={20} 
                    className={cn("transition-transform duration-500", isActive && "scale-110 rotate-[5deg]")} 
                    aria-hidden="true" 
                  />
                </div>
                <span className={cn(
                  "text-[9px] font-black uppercase tracking-tighter transition-all", 
                  isActive ? "opacity-100" : "opacity-60"
                )}>
                  {item.label}
                </span>
              </button>
            )
          })}
        </nav>
      </div>
    </AuthGuard>
  );
}
