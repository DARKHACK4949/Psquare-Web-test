import type { Metadata } from "next";
import { NotFoundPage } from "@/components/pages/NotFoundPage";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist.",
  robots: { index: false, follow: true },
};

/**
 * The North America 404, built at deploy time. src/proxy.ts sends every /na
 * address with no page here, with a 404 status. (notFound() can't draw on the
 * server on a site with two root layouts: Next sends an empty page and builds
 * it in the browser, which flashes blank.)
 */
export default function NorthAmericaPageNotFound() {
  return <NotFoundPage region="na" />;
}
