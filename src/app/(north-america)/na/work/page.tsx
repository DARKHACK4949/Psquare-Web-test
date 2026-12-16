import { WorkPage, workMetadata } from "@/components/pages/WorkPage";

export const metadata = workMetadata("na");

export default function NorthAmericaWork() {
  return <WorkPage region="na" />;
}
