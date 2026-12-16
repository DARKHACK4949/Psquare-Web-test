import { ContactPage, contactMetadata } from "@/components/pages/ContactPage";

export const metadata = contactMetadata("na");

export default function NorthAmericaStartAProject() {
  return <ContactPage region="na" />;
}
