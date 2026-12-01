import { LandingPreview } from "@/components/pages/LandingPreview";
import { homeMetadata } from "@/components/pages/HomePage";

export const metadata = homeMetadata("global");

export default function GlobalHome() {
  return <LandingPreview region="global" />;
}
