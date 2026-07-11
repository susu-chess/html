import { NextResponse } from 'next/server'
import { type ApiResponse } from '@/types'

/**
 * Send a success response
 */
export function success<T>(data: T, message = 'success', status = 200) {
  const body: ApiResponse<T> = { success: true, data, message }
  return NextResponse.json(body, { status })
}

/**
 * Send an error response
 */
export function error(message: string, status = 400) {
  const body: ApiResponse = { success: false, message, error: message }
  return NextResponse.json(body, { status })
}

/**
 * Parse request body safely
 */
export async function parseBody<T>(req: Request): Promise<T | null> {
  try {
    return await req.json()
  } catch {
    return null
  }
}

/**
 * Get pagination params from request URL
 */
export function getPaginationFromRequest(req: Request) {
  const { searchParams } = new URL(req.url)
  return {
    page: Math.max(1, parseInt(searchParams.get('page') || '1')),
    pageSize: Math.min(100, Math.max(1, parseInt(searchParams.get('pageSize') || '20'))),
    search: searchParams.get('search') || '',
    sortBy: searchParams.get('sortBy') || 'createdAt',
    sortOrder: (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc',
  }
}
