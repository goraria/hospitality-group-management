import { oauthCookiePrefix } from "@/utils/environment"
import { NextResponse, type NextRequest } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

const protectedPrefixes = ["/admin", "/user", "/vice", "/dashboard", "/settings"]

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const navigation =
    request.headers.get("sec-fetch-mode") === "navigate" ||
    request.headers.get("accept")?.includes("text/html") ||
    request.headers.has("rsc")
  if (!navigation) return NextResponse.next()
  const protectedRoute = protectedPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(prefix + "/")
    )
  if (
    protectedRoute &&
    !getSessionCookie(request, { cookiePrefix: oauthCookiePrefix })
  )
    return NextResponse.redirect(new URL("/auth/sign-in", request.url))
  // Optimistic cookie gate only; native sessions + local policy authorize APIs.
  return NextResponse.next()
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|assets/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
