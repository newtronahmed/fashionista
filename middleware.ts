import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "Sd-Session";
const ONBOARDING_COOKIE = "Sd-Onboarded";
const protectedPrefixes = [
  "/home",
  "/customers",
  "/orders",
  "/reports",
  "/measurements",
  "/feed",
  "/explore",
  "/activity",
  "/me",
  "/posts",
  "/u",
  "/settings",
];
const onboardingPaths = ["/role", "/onboarding"];

/** Applies coarse session redirects; route handlers enforce authoritative authorization. */
export function middleware(request: NextRequest) {
  const hasSession = request.cookies.has(SESSION_COOKIE);
  const onboardingComplete = request.cookies.get(ONBOARDING_COOKIE)?.value === "1";
  const isProtected = protectedPrefixes.some((path) =>
    request.nextUrl.pathname.startsWith(path),
  );
  if (isProtected && !hasSession) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  if (isProtected && !onboardingComplete) {
    return NextResponse.redirect(new URL("/role", request.url));
  }
  if (onboardingPaths.includes(request.nextUrl.pathname) && !hasSession) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }
  if (onboardingPaths.includes(request.nextUrl.pathname) && onboardingComplete) {
    return NextResponse.redirect(new URL("/feed", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/home/:path*",
    "/customers/:path*",
    "/orders/:path*",
    "/reports/:path*",
    "/measurements/:path*",
    "/feed/:path*",
    "/explore/:path*",
    "/activity/:path*",
    "/me/:path*",
    "/posts/:path*",
    "/u/:path*",
    "/settings/:path*",
    "/role",
    "/onboarding",
  ],
};
