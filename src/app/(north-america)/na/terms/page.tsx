import { LegalPage, legalMetadata } from "@/components/pages/LegalPage";

export const metadata = legalMetadata("terms", "na");

export default function NorthAmericaTerms() {
  return <LegalPage kind="terms" region="na" />;
}
