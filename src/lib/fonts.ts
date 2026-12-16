import { Funnel_Display, Funnel_Sans } from "next/font/google";

/** The site's two faces, shared by the root layout and the last-resort error screen. */
const display = Funnel_Display({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-funnel-display",
  display: "swap",
});

const sans = Funnel_Sans({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-funnel-sans",
  display: "swap",
});

/** Class names that define the font variables the theme reads. */
export const fontVars = `${display.variable} ${sans.variable}`;
