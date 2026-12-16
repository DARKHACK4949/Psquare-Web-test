import { CapabilitiesPage, capabilitiesMetadata } from "@/components/pages/CapabilitiesPage";

export const metadata = capabilitiesMetadata("na");

export default function NorthAmericaCapabilities() {
  return <CapabilitiesPage region="na" />;
}
