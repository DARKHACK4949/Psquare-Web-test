import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Preloader } from "@/components/providers/Preloader";
import { revealBootScript } from "@/lib/reveal";
import { Analytics } from "@/components/providers/Analytics";
import { DeployWatch } from "@/components/providers/DeployWatch";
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
  };
}

export const viewport: Viewport = {
  themeColor: "#fafaf8",
  width: "device-width",
  initialScale: 1,
};

export function RootDocument({ region, children }: { region: Region; children: ReactNode }) {
  return (
    <html lang={regions[region].lang} className={fontVars} suppressHydrationWarning>
      <body>
        {/* First in the body, before anything paints: a visitor who chose light never sees a dark flash. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        {/* Then the opening: the page is covered and held at its top until the preloader hands it over. */}
        <script dangerouslySetInnerHTML={{ __html: revealBootScript }} />
        <noscript>
          <style>{"[data-preloader]{display:none}"}</style>
        </noscript>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SmoothScroll>
          <Preloader />
          {children}
        </SmoothScroll>
        <Analytics region={region} />
        {/* A tab opened before a deploy loads its next page fresh instead of mixing two deploys. */}
        <DeployWatch />
      </body>
    </html>
  );
}
