import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE_NAME } from "@/lib/auth/constants";

// Next.js 16 renamed Middleware to "Proxy". This is only an OPTIMISTIC
// gate: if someone hits an /admin page with no session cookie at all,
// bounce them to the login screen before rendering. The authoritative
// check (valid session, active account, role permission) runs in
// requireAdmin()/assertAdmin() inside every admin page, Server Action and
// Route Handler.

const PUBLIC_ADMIN_PATHS = ["/admin/login"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!pathname.startsWith("/admin")) return NextResponse.next();
  if (PUBLIC_ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  const hasCookie = Boolean(request.cookies.get(ADMIN_COOKIE_NAME)?.value);
  if (hasCookie) return NextResponse.next();

  const loginUrl = new URL("/admin/login", request.url);
  const target = `${pathname}${search}`;
  if (target && target !== "/admin") loginUrl.searchParams.set("next", target);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*"],
};
