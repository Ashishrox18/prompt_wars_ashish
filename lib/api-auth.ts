import { auth } from '@/lib/firebase-admin';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

/**
 * Verifies Firebase ID token from Authorization header.
 * @param request - Incoming Next.js request
 * @returns Decoded token with uid and custom claims
 * @throws Error if token is missing or invalid
 */
export async function verifyToken(request: NextRequest): Promise<DecodedIdToken> {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    throw new Error('Missing or invalid authorization header');
  }
  const token = authHeader.split('Bearer ')[1];
  if (!auth) throw new Error('Firebase Auth not initialized');
  return auth.verifyIdToken(token);
}

/**
 * Returns a typed 401 Unauthorized response.
 */
export function unauthorized(message = 'Unauthorized'): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 });
}

/**
 * Returns a typed 400 Bad Request response.
 */
export function badRequest(message = 'Bad request'): NextResponse {
  return NextResponse.json({ error: message }, { status: 400 });
}

/**
 * Returns a typed 403 Forbidden response.
 */
export function forbidden(message = 'Forbidden'): NextResponse {
  return NextResponse.json({ error: message }, { status: 403 });
}

/**
 * Returns a typed 500 Internal Server Error — never leaks stack traces.
 */
export function serverError(message = 'Internal server error'): NextResponse {
  return NextResponse.json({ error: message }, { status: 500 });
}
