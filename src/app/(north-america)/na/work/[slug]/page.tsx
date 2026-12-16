import { notFound } from "next/navigation";
import { CaseStudyPage, caseMetadata, caseSlugs } from "@/components/pages/CaseStudyPage";

/* A project outside this edition gets the North America 404, not the global one. */

export function generateStaticParams() {
  return caseSlugs("na").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!caseSlugs("na").includes(slug)) return {};
  return caseMetadata("na", slug);
}

export default async function NorthAmericaCaseStudy({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!caseSlugs("na").includes(slug)) notFound();
  return <CaseStudyPage region="na" slug={slug} />;
}
