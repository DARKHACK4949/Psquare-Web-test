import { LandingPreview } from "@/components/pages/LandingPreview";
import { homeMetadata } from "@/components/pages/HomePage";

export const metadata = homeMetadata("ca");

export default function CanadaHome() {
  return <LandingPreview region="ca" />;
}
