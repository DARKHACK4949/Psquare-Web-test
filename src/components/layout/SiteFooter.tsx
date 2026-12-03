import Image from "next/image";
import { AppLink as Link } from "@/components/ui/AppLink";
import {
  FacebookLogo,
  GlobeSimple,
  InstagramLogo,
  LinkedinLogo,
  YoutubeLogo,
} from "@phosphor-icons/react/dist/ssr";
import { CONTACT_EMAIL, isBuilt, routesFor, social } from "@/lib/site";
import { REGIONS, regionPath, regions, type Region } from "@/lib/region";
import { ButtonLink } from "@/components/ui/Button";
import { homeContent } from "@/content/home";
import { LoopVideo } from "@/components/sections/about/LoopVideo";
import { FooterReveal } from "./FooterReveal";
import styles from "./SiteFooter.module.css";

/** The glass film: the PSQUARE mark assembling in light, behind the invitation. */
const glass = {
  webm: "/media/home/close-film-2.webm",
  mp4: "/media/home/close-film-2.mp4",
  poster: "/media/home/close-film-2-poster.jpg",
  // Phones and portrait tablets: the 9:16 cut of the same film.
  phone: {
    webm: "/media/home/close-film-2-m.webm",
    mp4: "/media/home/close-film-2-m.mp4",
  },
};

const SOCIAL_ICONS = {
  linkedin: LinkedinLogo,
  instagram: InstagramLogo,
  youtube: YoutubeLogo,
  facebook: FacebookLogo,
} as const;

function footerLinks(region: Region) {
  const routes = routesFor(region);
  const explore = [
    { label: "Work", href: routes.work },
    { label: "Solutions", href: routes.solutions },
    { label: "Industries", href: routes.industries },
    { label: "Capabilities", href: routes.capabilities },
  ].filter((l) => isBuilt(l.href)); // a page that hasn't shipped isn't linked yet

  const company = [
    { label: "About", href: routes.about },
    { label: "Careers", href: routes.careers },
    { label: "Start a project", href: routes.contact },
  ];
  return { routes, explore, company };
}

/** `path` is the region-neutral path of this page, so the switcher lands on its twin. */
/**
 * `tone="night"`: the footer continues the homepage's dark closing section:
 * no white card, light ink, the white mark.
 * `closing`: the homepage's ending, the invitation to start a project with the
 * glass film behind it. Other pages go straight from their content to the links.
 */
export function SiteFooter({
  region,
  path = "/",
  tone = "light",
  closing = false,
}: {
  region: Region;
  path?: string;
  tone?: "light" | "night";
  closing?: boolean;
}) {
  const { routes, explore, company } = footerLinks(region);
  const invite = homeContent(region).nextStep;
  return (
    <footer
      data-nav-dark={tone === "night" ? (closing ? "always" : "") : undefined}
      data-keep-night={closing ? "" : undefined}
      className={tone === "night" ? `${styles.footer} ${styles.night}` : styles.footer}
    >
      <div aria-hidden="true" data-f="shade" className={styles.shade} />
      <FooterReveal className={styles.card}>
        {/* The homepage ends on the invitation, the glass film behind it. */}
        {closing && (
          <div className={`${styles.invite} ${styles.withFilm}`}>
            {tone === "night" && (
              <div aria-hidden="true" className={styles.film}>
                <LoopVideo
                  src={glass}
                  phoneQuery="(max-width: 899px) and (orientation: portrait)"
                  className={styles.video}
                />
              </div>
            )}
            <h2 className={styles.inviteTitle} aria-label={invite.title.join(" ")}>
              <span>{invite.title[0]}</span>{" "}
              <span className={styles.inviteQuiet}>{invite.title[1]}</span>
            </h2>
            <div className={styles.inviteSide}>
              <p className={styles.inviteLead}>{invite.lead}</p>
              <div>
                <ButtonLink
                  href={invite.cta.href}
                  tone="light"
                  arrow
                  data-track="cta_book_demo_click"
                >
                  {invite.cta.label}
                </ButtonLink>
              </div>
            </div>
          </div>
        )}
        <div className={styles.top}>
          <div className={styles.brandCol}>
            <Link href={routes.home} aria-label="PSQUARE COMPANY home" className={styles.brand}>
              <Image
                src={
                  tone === "night" ? "/images/psquare-mark-white.svg" : "/images/psquare-mark.svg"
                }
                alt=""
                width={34}
                height={34}
              />
              PSQUARE COMPANY
            </Link>
            <p className={styles.tag}>
              Software, designed around how your business actually works.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className={styles.email}>
              {CONTACT_EMAIL}
            </a>
          </div>
          <nav aria-label="Footer" className={styles.nav}>
            <Column title="Explore" links={explore} />
            <Column title="Company" links={company} />
            <div className={`${styles.col} ${styles.follow}`}>
              <span className={styles.colTitle}>Follow</span>
              <div className={styles.socials}>
                {social.map((s) => {
                  const Icon = SOCIAL_ICONS[s.icon];
                  return (
                    <a
                      key={s.href}
                      href={s.href}
                      aria-label={s.label}
                      className={styles.social}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <Icon aria-hidden="true" size={20} className={styles.socialIcon} />
                      <span className={styles.socialLabel}>{s.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          </nav>
        </div>
        <div className={styles.bottom}>
          <span>© 2026 PSQUARE COMPANY. All rights reserved.</span>
          <nav aria-label="Region" className={styles.regions}>
            <GlobeSimple aria-hidden="true" size={16} />
            {REGIONS.map((r) =>
              r === region ? (
                <span key={r} aria-current="true" className={styles.regionOn}>
                  {regions[r].name}
                </span>
              ) : (
                <a
                  key={r}
                  href={regionPath(r, path)}
                  hrefLang={regions[r].lang}
                  lang={regions[r].lang}
                >
                  {regions[r].name}
                </a>
              ),
            )}
          </nav>
          <div className={styles.legal}>
            <Link href={routes.privacy}>Privacy policy</Link>
            <Link href={routes.terms}>Terms of service</Link>
            <Link href={routes.sitemap}>Sitemap</Link>
          </div>
        </div>
      </FooterReveal>
    </footer>
  );
}

function Column({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div className={styles.col}>
      <span className={styles.colTitle}>{title}</span>
      {links.map((l) => (
        <Link key={l.href} href={l.href} className={styles.link}>
          {l.label}
        </Link>
      ))}
    </div>
  );
}
