import type { Metadata } from "next";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CapabilityIndex } from "@/components/sections/home/CapabilityIndex";
import { CapabilityBento } from "@/components/sections/home/what-we-do/CapabilityBento";
import { whatWeDo } from "@/content/home/preview";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "What we do: options",
  robots: { index: false, follow: false },
};

/** Side by side for review: the two directions for What we do. Not linked anywhere. */
export default function WhatWeDoOptions() {
  return (
    <div id="psq-page" className="page" data-night-page="">
      <SiteNav region="global" current="home" startDark />
      <main id="main" tabIndex={-1}>
        <div data-nav-dark="" className={styles.label}>
          <h1>Option A: stacked cards</h1>
        </div>
        <CapabilityIndex what={whatWeDo} />
        <div data-nav-dark="" className={styles.label}>
          <h2>Option B: three-panel cards</h2>
        </div>
        <CapabilityBento what={whatWeDo} />
      </main>
      <SiteFooter region="global" path="/" tone="night" />
    </div>
  );
}
