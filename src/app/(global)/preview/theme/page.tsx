import type { Metadata } from "next";
import { LandingPreview } from "@/components/pages/LandingPreview";

// Temporary: a trial of a light theme for the night design. Not linked, not indexed.
export const metadata: Metadata = {
  title: "Theme preview | PSQUARE COMPANY",
  robots: { index: false, follow: false },
};

export default function ThemePreview() {
  return (
    <>
      <LandingPreview region="global" themeToggle sectionNav heroLook="interstella" />
    </>
  );
}
