import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Public routes
  if (pathname === '/login' || pathname.startsWith('/api/') || pathname.includes('.')) {
    return NextResponse.next();
  }

  // We rely on client-side routing protection for granular role checks 
  // since Firebase auth state is client-side in this setup (unless using session cookies).
  // But we can do basic redirects if we know we want to enforce structure.
  // Realistically, for pure client-side Firebase Auth, we use a Wrapper component.
  // We will let Next.js pass through and handle protection inside a high-level Client Component.
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
