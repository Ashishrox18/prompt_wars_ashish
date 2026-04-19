'use client';

import AuthGuard from '@/components/AuthGuard';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Calendar, Activity, AlertTriangle, FileBarChart2, LogOut, Hexagon } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/components/ui/button';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { clearAuth, user } = useAuthStore();

  const eventId = "seed-event-123"; // Simplification for demo: assuming active event

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    { label: 'Events', icon: Calendar, path: '/admin/events' },
    { label: 'Live Ops', icon: Activity, path: `/admin/events/${eventId}/ops` },
    { label: 'Emergency', icon: AlertTriangle, path: `/admin/events/${eventId}/emergency`, isEmergency: true },
    { label: 'Analytics', icon: FileBarChart2, path: `/admin/events/${eventId}/analytics` },
  ];

  return (
    <AuthGuard requireRole="admin">
      <div className="flex h-screen w-full bg-admin-bg text-admin-text overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-admin-card border-r border-white/5 flex flex-col pt-6 z-20">
          <div className="px-6 flex items-center mb-10">
            <Hexagon className="text-admin-accent mr-3" fill="currentColor" />
            <div>
              <h1 className="text-xl font-bold tracking-tight">VenueIQ</h1>
              <span className="text-[10px] uppercase tracking-widest text-admin-muted font-bold block mt-[-2px]">Ops Center</span>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              // Check if selected
              const isActive = pathname === item.path || (pathname.startsWith(item.path) && item.path !== '/admin');
              
              if (item.isEmergency) {
                return (
                  <button
                    key={item.path}
                    onClick={() => router.push(item.path)}
                    className={cn(
                      "w-full flex items-center px-4 py-3 text-sm font-semibold rounded-lg mt-8 transition-colors group",
                      isActive ? "bg-emergency-bg text-white" : "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                    )}
                  >
                    <Icon size={18} className="mr-3 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                )
              }

              return (
                <button
                  key={item.path}
                  onClick={() => router.push(item.path)}
                  className={cn(
                    "w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors group",
                    isActive 
                      ? "bg-admin-accent/10 text-admin-accent border border-admin-accent/20" 
                      : "text-admin-muted hover:bg-white/5 hover:text-white border border-transparent"
                  )}
                >
                  <Icon size={18} className={cn("mr-3 shrink-0 transition-transform", isActive ? "text-admin-accent" : "text-admin-muted group-hover:text-white")} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/5">
            <div className="flex items-center mb-4 px-2">
              <div className="w-8 h-8 rounded bg-admin-accent flex items-center justify-center font-bold text-white mr-3">
                {user?.displayName?.charAt(0) || 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.displayName}</p>
                <p className="text-xs text-admin-muted truncate">{user?.email}</p>
              </div>
            </div>
            <button 
              onClick={async () => {
                await clearAuth();
                router.push('/login');
              }}
              className="flex items-center w-full px-4 py-2 text-sm text-admin-muted hover:text-white hover:bg-white/5 rounded-lg transition-colors"
            >
              <LogOut size={16} className="mr-3" /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col relative bg-admin-bg overflow-y-auto">
          {children}
        </main>
      </div>
    </AuthGuard>
  );
}
