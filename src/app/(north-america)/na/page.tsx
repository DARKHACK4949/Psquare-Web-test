import { HomePage } from "@/components/pages/HomePage";
import { homeMetadata } from "@/components/pages/HomePage";

export const metadata = homeMetadata("na");

export default function NorthAmericaHome() {
  return <HomePage region="na" />;
}
