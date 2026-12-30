import { type NextRequest, NextResponse } from "next/server";
export function proxy(req: NextRequest) {
  if (!req.cookies.has("mr") && !req.cookies.has("renew")) {
    const login = new URL("/login", req.url);
    login.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/patient/:path*", "/driver/:path*", "/admin/:path*"] };
