import type { Region } from "@/lib/region";
import { routesFor } from "@/lib/site";
import { projectFor, industriesIntro } from "@/content/home/shared";
import type { WorkItem } from "@/content/home/types";

/**
 * The Industries page (/industries). Every line here comes from the site's
 * existing industry copy: the homepage industry tabs (the problem and its
 * four steps), the landing's industry lines, and the projects' own films.
 */

export type IndustryChapter = {
  /** The anchor the nav's industry links point at. */
  id: string;
  name: string;
  line: string;
  problem: [string, string];
  steps: [string, string][];
  /** The project film that plays behind the chapter, when we have one. */
  project?: WorkItem;
  /** Background colour token, under the photograph. */
  plate: string;
  /** The chapter's photograph: someone at work in this industry, device in hand. */
  image: { src: string; small: string; alt: string };
};

const img = (name: string, alt: string) => ({
  src: `/media/industries/${name}.webp`,
  small: `/media/industries/${name}-sm.webp`,
  alt,
});

export const industriesMeta = {
  title: "Industries | PSQUARE COMPANY",
  description:
    "Software built around how each industry actually runs: elevator services, construction, architecture, interiors, automobile service, gyms and more.",
};

export function industriesContent(region: Region) {
  const r = routesFor(region);
  const p = (k: Parameters<typeof projectFor>[1]) => projectFor(r, k);

  const architecture: IndustryChapter = {
    id: "architecture",
    name: "Architecture",
    line: "Many drawings, one version of the truth.",
    problem: ["Many drawings.", "One version of the truth."],
    steps: [
      ["Brief", "Client requirements in one record"],
      ["Design", "Every revision tracked"],
      ["Coordinate", "Consultants and site in sync"],
      ["Hand over", "Drawings and approvals archived"],
    ],
    project: p("arcgrow"),
    plate: "var(--work-arcgrow)",
    image: img(
      "architecture-v3",
      "An architect adjusting a white building model in her studio at dusk, the ArcGrow portfolio open on her laptop",
    ),
  };

  const chapters: IndustryChapter[] =
    region === "ca"
      ? [
          {
            id: "field-service",
            name: "Field service management",
            line: "Service calls, technicians and history.",
            problem: ["The call comes in.", "Then the chasing starts."],
            steps: [
              ["Request", "Log the job once"],
              ["Dispatch", "Send the right technician, with context"],
              ["Resolve", "Record the work on site"],
              ["Review", "Keep a traceable service history"],
            ],
            project: p("slineServices"),
            plate: "var(--work-sline-services)",
            image: img(
              "field-service-v3",
              "A field technician repairing an air-conditioning unit beside his van, Sline Services navigation on his tablet",
            ),
          },
          architecture,
          {
            id: "real-estate",
            name: "Realtors & real estate",
            line: "Leads, listings and deals in one view.",
            problem: ["Every lead, listing and deal.", "One shared view."],
            steps: [
              ["Capture", "Leads from every channel in one place"],
              ["Match", "Clients paired with the right properties"],
              ["Close", "Offers, documents and deadlines tracked"],
              ["Follow up", "Relationships that last past the sale"],
            ],
            plate: "var(--work-sline)",
            image: img(
              "real-estate-v2",
              "An agent handing the keys to a young couple at the door of their new apartment, a sold card on the console",
            ),
          },
          {
            id: "custom-software",
            name: "Custom software",
            line: "Built around how your business runs.",
            problem: ["No fit off the shelf?", "We build the one that is."],
            steps: [
              ["Map", "How your business actually runs"],
              ["Design", "Screens shaped around your workflow"],
              ["Build", "Shipped in focused releases"],
              ["Evolve", "Improved as you grow"],
            ],
            plate: "var(--night-surface)",
            image: img(
              "custom-software-v2",
              "Two developers at a desk, code on one monitor and app screens on the other, user flows sketched on the glass behind",
            ),
          },
        ]
      : [
          {
            id: "elevator",
            name: "Elevator services",
            line: "From the breakdown call to the signed service report.",
            problem: ["The call comes in.", "Then the chasing starts."],
            steps: [
              ["Request", "Log the issue once"],
              ["Dispatch", "Send the nearest technician, with context"],
              ["Resolve", "Record the work on site"],
              ["Review", "Keep a traceable service history"],
            ],
            project: p("slineServices"),
            plate: "var(--work-sline-services)",
            image: img(
              "elevator-v2",
              "A service technician in a lift lobby at night, the Sline Services app open on his phone",
            ),
          },
          {
            id: "construction",
            name: "Construction",
            line: "Sites, stock and spend in one picture.",
            problem: ["Many sites.", "No single picture."],
            steps: [
              ["Plan", "Milestones agreed up front"],
              ["Assign", "Crews and materials per site"],
              ["Update", "Progress logged from the field"],
              ["Review", "Delays visible before they cost"],
            ],
            project: p("suryacon"),
            plate: "var(--work-suryacon)",
            image: img(
              "construction",
              "A site engineer on an unfinished floor at dusk, the Suryacon dashboard on his tablet",
            ),
          },
          architecture,
          {
            id: "interior-design",
            name: "Interior design",
            line: "Describe a room and see it designed.",
            problem: ["Describe a room.", "See it designed."],
            steps: [
              ["Describe", "The room in plain words"],
              ["Generate", "Three design takes"],
              ["Refine", "Adjust the one you like"],
            ],
            project: p("tathasthu"),
            plate: "var(--work-tathasthu)",
            image: img(
              "interior-v3",
              "An interior designer laying out fabric, marble and paint samples, Tathasthu design options on her tablet",
            ),
          },
          {
            id: "automobile",
            name: "Automobile service",
            line: "Car in the bay, status where everyone can see it.",
            problem: ["Car in the bay.", "Status in someone’s head."],
            steps: [
              ["Check in", "Vehicle and job card in seconds"],
              ["Diagnose", "Findings shared with the customer"],
              ["Repair", "Parts and technician time tracked"],
              ["Deliver", "Customer told the moment it’s ready"],
            ],
            plate: "var(--night-surface)",
            image: img(
              "automobile-v2",
              "A mechanic torquing a wheel hub on a car raised on the lift, a diagnostic tablet clipped to the post",
            ),
          },
          {
            id: "gym",
            name: "Gym & lifestyle",
            line: "Members who join, and stay.",
            problem: ["Members join.", "Then they drift."],
            steps: [
              ["Join", "Sign-up and plans in minutes"],
              ["Book", "Classes and trainers in one schedule"],
              ["Track", "Progress members can see"],
              ["Renew", "Reminders before a plan lapses"],
            ],
            plate: "var(--night-surface)",
            image: img("gym-v2", "A trainer checking a client's squat at the rack, tablet in hand, dumbbells racked behind"),
          },
        ];

  return {
    hero: {
      title: [industriesIntro.title],
      lead: "We sit with your team and map how work actually moves today, before anything is built.",
      cta: { label: "Start a project", href: r.contact },
    },
    chapters,
    projectLink: "See the project",
    projectLabel: "Built for this industry",
    close: {
      title: ["Working in", "another sector?"],
      lead: "We start by mapping how it runs. Tell us what your team does every day, and we’ll show you how we would approach it.",
      cta: "Start a project",
      href: r.contact,
    },
  };
}

/**
 * For each project, the industry it was built for, as a link to that
 * industry's chapter: the chapter that shows the project, or else the one
 * the project's sector names (Sline Sales sells into elevator services).
 */
export function projectIndustries(region: Region, items: { key: string; sector: string }[]) {
  const r = routesFor(region);
  const { chapters } = industriesContent(region);
  const out: Record<string, { label: string; href: string }> = {};
  for (const it of items) {
    const ch =
      chapters.find((c) => c.project?.key === it.key) ??
      chapters.find((c) => it.sector.toLowerCase().startsWith(c.name.split(" ")[0].toLowerCase()));
    if (ch) out[it.key] = { label: ch.name, href: `${r.industries}#${ch.id}` };
  }
  return out;
}
