/**
 * Extra copy for the Company page (/about).
 * Everything else on that page reads from `about.ts`, so the two pages never
 * drift apart.
 */


export const companyPreview = {
  numbersLead: "Every number started with one team and one simple idea.",
  mindsetHint: "Values at the centre. Mission and vision grow out of them.",
  founders: {
    play: "Watch the founders",
    close: "Close the film",
  },
  /**
   * Inside PSQUARE, fitted to one screen: three pieces of media per theme
   * (indices into that tab's `media` in about.ts): the large one, then the
   * two stacked beside it.
   */
  cultureFold: {
    people: [0, 3, 1],
    offsites: [1, 0, 3],
    rituals: [1, 0, 3],
    festivals: [2, 1, 0],
    wins: [0, 1, 2],
  } as Record<string, [number, number, number]>,
  leaders: {
    title: ["The people", "who lead the work."],
  },
};
