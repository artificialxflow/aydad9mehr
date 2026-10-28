import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_COOKIE = "aydad_token";

const PROTECTED_PREFIXES = [
  "/home",
  "/profile",
  "/safety",
  "/cases",
  "/services",
  "/lawyer",
  "/admin",
];

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!isProtected(pathname)) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE)?.value;
  if (token) {
    return NextResponse.next();
  }

  const login = new URL("/auth", request.url);
  login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    "/home",
    "/profile",
    "/safety",
    "/cases",
    "/services",
    "/lawyer/:path*",
    "/admin/:path*",
  ],
};
