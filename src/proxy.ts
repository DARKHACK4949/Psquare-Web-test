import { NextResponse, type NextRequest } from "next/server";
import { NA_NOT_FOUND, naPathExists } from "@/lib/na-routes";

/**
 * A /na address with no page gets the North America 404, fully drawn on the
 * server, with a 404 status. Without this, Next renders that 404 only in the
 * browser (see na/page-not-found), so it flashes blank on a slow phone.
 */
export function proxy(request: NextRequest) {
  if (naPathExists(request.nextUrl.pathname)) return NextResponse.next();
  return NextResponse.rewrite(new URL(NA_NOT_FOUND, request.url), { status: 404 });
}

export const config = { matcher: "/na/:path*" };
