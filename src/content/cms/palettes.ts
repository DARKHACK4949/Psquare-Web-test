/**
 * The colour each project's chapter takes on Work and the homepage. Each is a
 * theme token pair (light and dark, --work-<id> in theme.css) plus the card
 * colour behind the project's film in "More work". A new project picks one.
 */
export const palettes = {
  tathasthu: { label: "Sand", bg: "oklch(0.95 0.018 75)" },
  sline: { label: "Blue", bg: "oklch(0.93 0.02 255)" },
  arcgrow: { label: "Grey", bg: "oklch(0.935 0.006 285)" },
  suryacon: { label: "Teal", bg: "oklch(0.935 0.022 195)" },
  "sline-services": { label: "Violet", bg: "oklch(0.935 0.02 280)" },
  fitx: { label: "Lime", bg: "oklch(0.95 0.03 125)" },
  homie: { label: "Gold", bg: "oklch(0.95 0.025 85)" },
  ceppl: { label: "Orange", bg: "oklch(0.95 0.025 50)" },
} as const;

export type PaletteId = keyof typeof palettes;
