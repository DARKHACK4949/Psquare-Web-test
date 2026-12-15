import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Analytics } from "@/components/providers/Analytics";
import { regions, type Region } from "@/lib/region";
import { themeBootScript } from "@/lib/theme";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { fontVars } from "@/lib/fonts";
import "@/app/globals.css";

/** Shared <html> shell for each regional edition's root layout. */
export function rootMetadata(region: Region): Metadata {
  const { titleSuffix, ogLocale } = regions[region];
  const name = `${SITE_NAME}${titleSuffix}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: name, template: `%s | ${name}` },
    applicationName: SITE_NAME,
    openGraph: { type: "website", locale: ogLocale, siteName: name },
    twitter: { card: "summary_large_image" },
    icons: { icon: "/images/psquare-mark.svg" },
  };
}

export const viewport: Viewport = {
  themeColor: "#fafaf8",
  width: "device-width",
  initialScale: 1,
};

export function RootDocument({ region, children }: { region: Region; children: ReactNode }) {
  return (
    <html
      lang={regions[region].lang}
      className={fontVars}
      suppressHydrationWarning
    >
      <body>
        {/* First in the body, before anything paints: a visitor who chose light never sees a dark flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll>{children}</SmoothScroll>
        <Analytics region={region} />
      </body>
    </html>
  );
}
