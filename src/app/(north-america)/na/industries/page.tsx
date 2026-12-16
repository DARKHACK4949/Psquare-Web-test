import { IndustriesPage, industriesMetadata } from "@/components/pages/IndustriesPage";

export const metadata = industriesMetadata("na");

export default function NorthAmericaIndustries() {
  return <IndustriesPage region="na" />;
}
