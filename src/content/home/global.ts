import type { Routes } from "@/lib/site";
import type { HomeContent } from "./types";
import * as s from "./shared";
import { workOrder } from "../projects";

export const globalHome = (r: Routes): HomeContent => ({
  meta: {
    title: "PSQUARE COMPANY | Software designed around how your business works",
    description:
      "PSQUARE COMPANY designs and builds ERP, field service, AI and custom software around how your business actually runs. Free first consultation.",
  },
  hero: {
    lines: ["Software, designed", "around how your business", "actually works."],
    lead: "We believe software is meant to make our lives simpler, not more complex.",
    primary: { label: "Start a project", href: r.contact },
    secondary: { label: "See our work", href: "#work" },
  },
  // The selection and order are set in the CMS (Work: order and selection).
  work: s.work(r, workOrder.globalHome),
  allWork: s.work(r, workOrder.globalAll).items,
  trusted: {
    ...s.trustedIntro,
    logos: [
      s.logos.liftline,
      { ...s.logos.eee, size: "clamp(36px,3.5vw,50px)" },
      s.logos.impact,
      s.logos.homeland,
      s.logos.sethiFerro,
      s.logos.ieeLifts,
      s.logos.starCement,
      s.logos.coastal,
      s.logos.comfort,
      s.logos.massaed,
      s.logos.duraplast,
      s.logos.suryacon,
    ],
  },
  faq: s.faq,
  nextStep: s.nextStep(r, "Start a project"),
});
