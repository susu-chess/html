import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken, extractToken } from '@/lib/auth'

// Routes that don't require authentication
const publicPaths = [
  '/',
  '/products',
  '/downloads',
  '/news',
  '/about',
  '/contact',
  '/search',
  '/api/auth/login',
  '/api/public',
]

// Admin API routes that require authentication
const adminApiPrefix = '/api/admin'

// Admin pages that require authentication
const adminPagePrefix = '/admin'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Skip static files and public assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/uploads') ||
    pathname.startsWith('/favicon') ||
    pathname.match(/\.(svg|png|jpg|jpeg|gif|webp|ico|css|js)$/)
  ) {
    return NextResponse.next()
  }

  // Check if it's an admin API route (skip auth endpoints)
  if (
    pathname.startsWith(adminApiPrefix) &&
    !pathname.startsWith('/api/admin/auth')
  ) {
    const token = extractToken(request.headers.get('authorization'))
    if (!token) {
      return NextResponse.json(
        { success: false, message: '未登录，请先登录' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { success: false, message: '登录已过期，请重新登录' },
        { status: 401 }
      )
    }

    // Add user info to headers for downstream use
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', payload.id)
    requestHeaders.set('x-user-role', payload.role)
    requestHeaders.set('x-user-permissions', JSON.stringify(payload.permissions))

    return NextResponse.next({
      request: { headers: requestHeaders },
    })
  }

  // Check if it's an admin page
  if (pathname.startsWith(adminPagePrefix) && pathname !== '/admin/login') {
    const token = request.cookies.get('admin_token')?.value
    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    const payload = verifyToken(token)
    if (!payload) {
      const response = NextResponse.redirect(new URL('/admin/login', request.url))
      response.cookies.delete('admin_token')
      return response
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
