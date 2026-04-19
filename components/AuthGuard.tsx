'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function AuthGuard({ children, requireRole }: { children: React.ReactNode, requireRole?: 'admin' | 'fan' }) {
  const { user, loading } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      if (pathname !== '/login') {
        router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
      }
      return;
    }

    if (requireRole && user.role !== requireRole) {
      // Trying to access admin stuff as fan or vice versa
      if (user.role === 'admin') {
        router.replace('/admin');
      } else {
        router.replace('/');
      }
      return;
    }

    // Role is fan, make sure onboarding is done
    if (user.role === 'fan' && requireRole === 'fan' && !user.ticketId && pathname !== '/onboarding') {
      router.replace('/onboarding');
    }

  }, [user, loading, router, pathname, requireRole]);

  if (loading) {
    return <div className="h-screen w-screen flex items-center justify-center bg-admin-bg text-white">Loading...</div>;
  }

  if (!user && pathname !== '/login') return null;
  if (requireRole && user?.role !== requireRole) return null;

  return <>{children}</>;
}
