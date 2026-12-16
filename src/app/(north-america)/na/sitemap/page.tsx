import { SitemapPage, sitemapMetadata } from "@/components/pages/SitemapPage";

export const metadata = sitemapMetadata("na");

export default function NorthAmericaSitemap() {
  return <SitemapPage region="na" />;
}
