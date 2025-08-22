import { NextRequest, NextResponse } from 'next/server';
import { createHandle } from 'flags/next';
import * as flags from './src/lib/flags';

// Equivalent to SvelteKit's createHandle for Next.js middleware
const flagsMiddleware = createHandle({ 
  secret: process.env.FLAGS_SECRET || 'default-secret',
  flags 
});

export async function middleware(request: NextRequest) {
  // Apply flags middleware
  const response = await flagsMiddleware(request);
  
  // Add any additional middleware logic here
  
  return response || NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};