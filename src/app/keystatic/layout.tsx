import type { Metadata } from "next";
import { keystaticReady } from "@/lib/keystatic";
import KeystaticApp from "./keystatic";

/** The CMS admin (its own root layout: none of the site's chrome). */
export const metadata: Metadata = {
  title: "PSQUARE CMS",
  robots: { index: false, follow: false },
};

export default function Layout() {
  return (
    <html lang="en">
      <body>
        {keystaticReady ? (
          <KeystaticApp />
        ) : (
          <main>
            <h1>The CMS isn’t set up on this deploy yet.</h1>
            <p>Follow docs/cms-handover.md in the repo to connect it to GitHub.</p>
          </main>
        )}
      </body>
    </html>
  );
}
