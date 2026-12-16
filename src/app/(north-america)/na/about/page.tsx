import { CompanyPage } from "@/components/pages/CompanyPage";
import { aboutMetadata } from "@/components/pages/CompanyPage";

export const metadata = aboutMetadata("na");

export default function NorthAmericaAbout() {
  return <CompanyPage region="na" />;
}
