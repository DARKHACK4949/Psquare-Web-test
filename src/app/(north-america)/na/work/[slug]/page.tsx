import { notFound } from "next/navigation";
import { CaseStudyPage, caseMetadata, caseSlugs } from "@/components/pages/CaseStudyPage";

/* A project outside this edition gets the North America 404, not the global one. */

export function generateStaticParams() {
  return caseSlugs("ca").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!caseSlugs("ca").includes(slug)) return {};
  return caseMetadata("ca", slug);
}

export default async function CanadaCaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!caseSlugs("ca").includes(slug)) notFound();
  return <CaseStudyPage region="ca" slug={slug} />;
}
