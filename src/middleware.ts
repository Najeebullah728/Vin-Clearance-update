import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// This function can be marked `async` if using `await` inside
export function middleware(request: NextRequest) {
  // Get the pathname of the request
  const path = request.nextUrl.pathname;

  // Check if the path is for the admin area (pages)
  const isAdminPath = path.startsWith('/admin') && path !== '/admin/login';

  // Check if the path is for admin API routes (excluding auth endpoints)
  const isAdminAPIPath = path.startsWith('/api/admin') && path !== '/api/admin/auth';

  // Get the session token from cookies
  const session = request.cookies.get('admin-session')?.value;

  // Handle admin page access
  if (isAdminPath && !session) {
    const url = new URL('/admin/login', request.url);
    url.searchParams.set('redirect', path);
    return NextResponse.redirect(url);
  }

  // Handle admin API access (excluding auth endpoints)
  if (isAdminAPIPath && !session) {
    return NextResponse.json(
      {
        success: false,
        error: 'Authentication required',
        code: 'AUTH_REQUIRED'
      },
      { status: 401 }
    );
  }

  // If accessing login page with a valid session, redirect to admin dashboard
  if (path === '/admin/login' && session) {
    return NextResponse.redirect(new URL('/admin/dashboard', request.url));
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    '/admin/:path*',
    '/api/admin/:path*',
  ],
};
