import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import { NightHero } from "@/components/sections/NightHero";
import { LegalDoc } from "@/components/sections/legal/LegalDoc";
import { legalMeta, privacy, terms } from "@/content/legal";
import type { Region } from "@/lib/region";
import { globalPageMetadata } from "@/lib/seo";
import { routesFor } from "@/lib/site";
import styles from "./LegalPage.module.css";

type Kind = keyof typeof legalMeta;
const DOCS = { privacy, terms };

export function legalMetadata(kind: Kind, region: Region) {
  const m = legalMeta[kind];
  return globalPageMetadata(region, m.path, m.title, m.description);
}

/** Privacy policy and Terms of service share one template. */
export function LegalPage({ kind, region }: { kind: Kind; region: Region }) {
  const doc = DOCS[kind];
  const routes = routesFor(region);
  return (
    <div id="psq-page" className="page" data-night-page="">
      <SiteNav region={region} current="none" startDark />
      <main id="main" tabIndex={-1} className={styles.night}>
        <NightHero title={doc.title} lead={doc.lead} label="01 Legal hero">
          <span className={styles.updated}>Last updated {doc.updated}</span>
        </NightHero>
        <LegalDoc doc={doc} routes={routes} />
      </main>
      <SiteFooter region={region} path={legalMeta[kind].path} tone="night" />
      <PageReveal />
    </div>
  );
}
