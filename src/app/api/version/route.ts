import { NextResponse } from "next/server";

/**
 * Which deploy is live right now, for DeployWatch: a tab opened before a
 * deploy compares it with its own and, if they differ, takes its next click
 * as a plain page load of the new deploy. Never cached anywhere.
 */
export function GET() {
  return NextResponse.json(
    { id: process.env.NEXT_PUBLIC_DEPLOYMENT_ID || process.env.VERCEL_DEPLOYMENT_ID || null },
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
