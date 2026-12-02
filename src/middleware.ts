import { NextResponse, type NextRequest } from 'next/server'

/**
 * Fast gate for the admin panel: without a session cookie, go to the login page.
 * (The real check — is the session valid, which role — happens on the server in requireUser.)
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === '/admin/login') return NextResponse.next()

  if (!request.cookies.has('oortv_session')) {
    const url = request.nextUrl.clone()
    url.pathname = '/admin/login'
    url.search = ''
    return NextResponse.redirect(url)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}
