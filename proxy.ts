import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Let public routes, api webhooks, and static files pass through
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/webhooks") ||
    pathname === "/login" ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  // Check auth session
  // Since we have a mock mode alongside Supabase Auth,
  // we check cookies for a crm_session
  const sessionCookie = request.cookies.get("crm_session")?.value;

  if (pathname.startsWith("/dashboard") || pathname === "/") {
    if (!sessionCookie) {
      const loginUrl = new URL("/login", request.url);
      return NextResponse.redirect(loginUrl);
    }
    
    // Redirect / to /dashboard
    if (pathname === "/") {
      const dashboardUrl = new URL("/dashboard", request.url);
      return NextResponse.redirect(dashboardUrl);
    }
  }

  return NextResponse.next();
}

// Config matching the proxy boundary paths
export const config = {
  matcher: ["/((?!api/webhooks/whatsapp|_next/static|_next/image|favicon.ico).*)"],
};
