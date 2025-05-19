import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("access_token")?.value;
  const useCase = request.cookies.get("ongoingUseCase")?.value;

  // For all protected routes, redirect to landing if no token
  if (!token && request.nextUrl.pathname !== "/") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Has token but no use case - send to use-cases page
  if (token && !useCase && request.nextUrl.pathname !== "/use-cases") {
    return NextResponse.redirect(new URL("/use-cases", request.url));
  }

  // Has both token and use case - send to chat, unless the request is for /company-report
  if (
    token &&
    useCase &&
    request.nextUrl.pathname !== "/chat" &&
    request.nextUrl.pathname !== "/company-report"
  ) {
    return NextResponse.redirect(new URL("/chat", request.url));
  }

  // Restrict access to /company-report if no token or no use case
  if ((!token || !useCase) && request.nextUrl.pathname === "/company-report") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

// Configure which routes to run middleware on
export const config = {
  matcher: ["/", "/use-cases/:path*", "/chat/:path*", "/company-report"],
};
