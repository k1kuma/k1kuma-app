import createMiddleware from 'next-intl/middleware'
import { NextRequest, NextResponse } from 'next/server'
import { routing } from './i18n/routing'
import { normalizeBrowserLanguages } from './i18n/locales'

const handleLocale = createMiddleware(routing)

export default function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  if (pathname === '/about' || pathname === '/portfolio') {
    return NextResponse.redirect(new URL(`/en${pathname}${request.nextUrl.search}`, request.url), 308)
  }
  const headers = new Headers(request.headers)
  const languages = headers.get('accept-language')
  if (languages) headers.set('accept-language', normalizeBrowserLanguages(languages))
  return handleLocale(new NextRequest(request, { headers }))
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
