import type { Metadata } from "next";
import { RootDocument, viewport } from "@/components/pages/RootDocument";
import { NotFoundPage } from "@/components/pages/NotFoundPage";

export const metadata: Metadata = {
  title: "Page not found | PSQUARE COMPANY",
  description: "The page you are looking for does not exist.",
};
export { viewport };

/** Unmatched URLs in the global edition (the site has two root layouts;
 * the North America edition catches its own in /na). */
export default function GlobalNotFound() {
  return (
    <RootDocument region="global">
      <NotFoundPage region="global" />
    </RootDocument>
  );
}
