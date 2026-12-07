import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get("vyro_session")?.value;
  const onboarded = request.cookies.get("vyro_onboarded")?.value;
  const isApp =
    pathname === "/today" ||
    pathname === "/progress" ||
    pathname === "/library" ||
    pathname === "/profile" ||
    pathname.startsWith("/workout");

  if (isApp && !session) return NextResponse.redirect(new URL("/login", request.url));
  if (pathname === "/onboarding" && !session) return NextResponse.redirect(new URL("/signup", request.url));
  if ((pathname === "/login" || pathname === "/signup" || pathname === "/") && session && onboarded) {
    return NextResponse.redirect(new URL("/today", request.url));
  }
  if (pathname === "/onboarding" && session && onboarded) {
    return NextResponse.redirect(new URL("/today", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|sw.js|.*\\.png$).*)"],
};
