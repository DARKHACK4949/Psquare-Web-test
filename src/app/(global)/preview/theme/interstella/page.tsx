import type { Metadata } from "next";
import { LandingPreview } from "@/components/pages/LandingPreview";

// Temporary: the theme preview with the Interstella hero background. Not linked, not indexed.
export const metadata: Metadata = {
  title: "Theme preview, Interstella | PSQUARE COMPANY",
  robots: { index: false, follow: false },
};

export default function InterstellaPreview() {
  return (
    <>
      <LandingPreview region="global" themeToggle sectionNav heroLook="interstella" />
    </>
  );
}
