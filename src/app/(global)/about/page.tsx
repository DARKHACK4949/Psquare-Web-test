import { CompanyPreview } from "@/components/pages/CompanyPreview";
import { aboutMetadata } from "@/components/pages/CompanyPreview";

export const metadata = aboutMetadata("global");

export default function GlobalAbout() {
  return <CompanyPreview region="global" />;
}
