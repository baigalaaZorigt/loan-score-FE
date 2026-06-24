import { NextRequest, NextResponse } from 'next/server'

const BACKEND = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5001'

async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname
  const search = req.nextUrl.search
  const url = `${BACKEND}${path}${search}`

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  const auth = req.headers.get('Authorization')
  if (auth) headers['Authorization'] = auth

  const init: RequestInit = {
    method: req.method,
    headers,
    redirect: 'follow',
  }

  if (!['GET', 'HEAD'].includes(req.method)) {
    const body = await req.text()
    if (body) init.body = body
  }

  const res = await fetch(url, init)
  const data = await res.text()

  return new NextResponse(data, {
    status: res.status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export const GET = proxy
export const POST = proxy
export const PUT = proxy
export const DELETE = proxy
export const PATCH = proxy
