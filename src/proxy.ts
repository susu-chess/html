import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { verifyToken } from '@/lib/auth'
import { routing } from '@/i18n/routing'

const intlMiddleware = createMiddleware(routing)

// Helper: check if pathname is a static asset
function isStaticAsset(pathname: string): boolean {
  return (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/uploads') ||
    pathname.startsWith('/favicon') ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    /\.(svg|png|jpg|jpeg|gif|webp|ico|css|js)$/.test(pathname)
  )
}

// Helper: extract Bearer token from Authorization header
function extractToken(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null
  return authHeader.substring(7)
}

// Admin auth guard — returns a Response if auth fails, null if OK
function adminGuard(request: NextRequest): NextResponse | null {
  const { pathname } = request.nextUrl

  // Admin API auth (JWT Bearer token) — skip auth endpoints themselves
  if (
    pathname.startsWith('/api/admin') &&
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
    // Forward user info to downstream handlers
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', payload.id)
    requestHeaders.set('x-user-role', payload.role)
    requestHeaders.set('x-user-permissions', JSON.stringify(payload.permissions))
    return NextResponse.next({ request: { headers: requestHeaders } })
  }

  // Admin page auth (cookie-based)
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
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
    return NextResponse.next()
  }

  return null // No admin path, pass through
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1. Skip static assets
  if (isStaticAsset(pathname)) {
    return NextResponse.next()
  }

  // 2. Admin paths — handle auth directly, no locale prefix
  const adminResponse = adminGuard(request)
  if (adminResponse) return adminResponse

  // If it's an admin path that we already passed auth for, just continue
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    return NextResponse.next()
  }

  // 3. Everything else (frontend) — delegate to next-intl locale routing
  return intlMiddleware(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
