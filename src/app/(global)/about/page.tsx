import { CompanyPage } from "@/components/pages/CompanyPage";
import { aboutMetadata } from "@/components/pages/CompanyPage";

export const metadata = aboutMetadata("global");

export default function GlobalAbout() {
  return <CompanyPage region="global" />;
}
