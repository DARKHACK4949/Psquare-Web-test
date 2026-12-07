import { CompanyPreview } from "@/components/pages/CompanyPreview";
import { aboutMetadata } from "@/components/pages/AboutPage";

export const metadata = aboutMetadata("ca");

export default function CanadaAbout() {
  return <CompanyPreview region="ca" />;
}
