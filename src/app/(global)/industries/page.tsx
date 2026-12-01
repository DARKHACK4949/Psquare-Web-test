import { IndustriesPage, industriesMetadata } from "@/components/pages/IndustriesPage";

export const metadata = industriesMetadata("global");

export default function GlobalIndustries() {
  return <IndustriesPage region="global" />;
}
