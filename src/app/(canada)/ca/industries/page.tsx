import { IndustriesPage, industriesMetadata } from "@/components/pages/IndustriesPage";

export const metadata = industriesMetadata("ca");

export default function CanadaIndustries() {
  return <IndustriesPage region="ca" />;
}
