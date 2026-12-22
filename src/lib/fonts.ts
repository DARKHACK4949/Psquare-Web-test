import { Host_Grotesk } from "next/font/google";

/**
 * The site's one family, Host Grotesk (variable, 300 to 800), shared by the
 * root layout and the last-resort error screen. Headings take their weight
 * from --fw-display in theme.css.
 */
const sans = Host_Grotesk({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-host",
  display: "swap",
});

/** Class names that define the font variables the theme reads. */
export const fontVars = sans.variable;
