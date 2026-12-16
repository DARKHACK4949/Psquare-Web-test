import { CareersPage, careersMetadata } from "@/components/pages/CareersPage";

export const metadata = careersMetadata("na");

export default function NorthAmericaCareers() {
  return <CareersPage region="na" />;
}
