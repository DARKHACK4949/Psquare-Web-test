import { LegalPage, legalMetadata } from "@/components/pages/LegalPage";

export const metadata = legalMetadata("privacy", "na");

export default function NorthAmericaPrivacy() {
  return <LegalPage kind="privacy" region="na" />;
}
