import type { Routes } from "@/lib/site";
import type { HomeContent } from "./types";
import * as s from "./shared";

export const caHome = (r: Routes): HomeContent => ({
  meta: {
    title: "PSQUARE COMPANY North America | Software built around the way your business works",
    description:
      "Focused platforms and custom systems for field service, architecture and real estate teams in North America. Book a demo with PSQUARE COMPANY.",
  },
  hero: {
    lines: ["Software built around", "the way your business", "works."],
    lead: "Focused platforms and custom systems that simplify field service, architecture, and real estate operations.",
    primary: { label: "Book a demo", href: r.contact },
    secondary: { label: "See our work", href: "#work" },
    reel: s.reel,
  },
  work: s.work(r, ["sline", "arcgrow", "slineServices"]),
  allWork: s.work(r, ["sline", "arcgrow", "slineServices", "fitx", "homie", "ceppl"]).items,
  trusted: {
    ...s.trustedIntro,
    link: { label: "About PSQUARE COMPANY", href: r.about },
    logos: [
      s.logos.impact,
      s.logos.homeland,
      s.logos.coastal,
      s.logos.comfort,
      s.logos.liftlineMark,
      s.logos.eee,
      s.logos.massaed,
      s.logos.suryacon,
      s.logos.newClient,
    ],
  },
  faq: s.faq,
  nextStep: s.nextStep(r, "Book a demo"),
});
