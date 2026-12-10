import { LandingPreview } from "@/components/pages/LandingPreview";
import { homeMetadata } from "@/components/pages/LandingPreview";

export const metadata = homeMetadata("ca");

export default function CanadaHome() {
  return <LandingPreview region="ca" />;
}
