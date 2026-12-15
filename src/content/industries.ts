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
  /** The project built for this industry, credited under the problem. */
  project?: WorkItem;
  /** The place the work happens, shown beside the problem. */
  image: { src: string; alt: string };
};

const img = (name: string, alt: string) => ({ src: `/media/industries/scene-${name}.webp`, alt });

export const industriesMeta = {
  title: "Industries | PSQUARE COMPANY",
  description:
    "Software built around how each industry actually runs: elevator services, construction, architecture, interiors, automobile, housing, gyms and more.",
};

export function industriesContent(region: Region) {
  const r = routesFor(region);
  const p = (k: Parameters<typeof projectFor>[1]) => projectFor(r, k);

  const architecture: IndustryChapter = {
    id: "architecture",
    image: img(
      "architecture",
      "A white scale model of a building on printed floor plans, under a desk lamp",
    ),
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
  };

  const chapters: IndustryChapter[] =
    region === "ca"
      ? [
          {
            id: "field-service",
            image: img(
              "field-service",
              "A service van at night with its rear doors open on shelves of tools and parts",
            ),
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
          },
          architecture,
          {
            id: "real-estate",
            image: img("real-estate", "A modern family house at dusk, its windows lit"),
            name: "Realtors & real estate",
            line: "Leads, listings and deals in one view.",
            problem: ["Every lead, listing and deal.", "One shared view."],
            steps: [
              ["Capture", "Leads from every channel in one place"],
              ["Match", "Clients paired with the right properties"],
              ["Close", "Offers, documents and deadlines tracked"],
              ["Follow up", "Relationships that last past the sale"],
            ],
            project: p("homie"),
          },
          {
            id: "custom-software",
            image: img(
              "custom-software",
              "A whiteboard mapping a business workflow in boxes, arrows and sticky notes",
            ),
            name: "Custom software",
            line: "Built around how your business runs.",
            problem: ["No fit off the shelf?", "We build the one that is."],
            steps: [
              ["Map", "How your business actually runs"],
              ["Design", "Screens shaped around your workflow"],
              ["Build", "Shipped in focused releases"],
              ["Evolve", "Improved as you grow"],
            ],
            project: p("ceppl"),
          },
        ]
      : [
          {
            id: "elevator",
            image: img(
              "elevator",
              "Steel elevator doors half open in a dark lobby, light spilling from the car",
            ),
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
          },
          {
            id: "construction",
            image: img(
              "construction",
              "A concrete building under construction at dusk, a tower crane above it",
            ),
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
          },
          architecture,
          {
            id: "interior-design",
            image: img(
              "interior",
              "A designed living room in the evening, lit by a sculptural floor lamp",
            ),
            name: "Interior design",
            line: "Describe a room and see it designed.",
            problem: ["Describe a room.", "See it designed."],
            steps: [
              ["Describe", "The room in plain words"],
              ["Generate", "Three design takes"],
              ["Refine", "Adjust the one you like"],
            ],
            project: p("tathasthu"),
          },
          {
            id: "automobile",
            image: img(
              "automobile",
              "A car raised on a lift in a service bay under a single light",
            ),
            name: "Automobile",
            line: "From the assembly line to the service bay.",
            problem: ["Targets on the board.", "Shortages found too late."],
            steps: [
              ["Plan", "Daily targets for every assembly"],
              ["Track", "Planned against actual, as it happens"],
              ["Flag", "Part shortages before the line stops"],
              ["Review", "Every plant in one view"],
            ],
            project: p("ceppl"),
          },
          {
            id: "real-estate",
            image: img("real-estate", "A modern family house at dusk, its windows lit"),
            name: "Housing & real estate",
            line: "Residents, visitors and services in one app.",
            problem: ["Hundreds of homes.", "One gate, one notice board."],
            steps: [
              ["Approve", "Visitors cleared from the phone"],
              ["Notify", "Notices that reach every home"],
              ["Serve", "Repairs and services booked in the app"],
              ["Connect", "A marketplace of neighbours"],
            ],
            project: p("homie"),
          },
          {
            id: "gym",
            image: img(
              "gym",
              "An empty gym at night, a loaded barbell in a squat rack under one light",
            ),
            name: "Gym & lifestyle",
            line: "Members who join, and stay.",
            problem: ["Members join.", "Then they drift."],
            steps: [
              ["Join", "Sign-up and plans in minutes"],
              ["Book", "Classes and trainers in one schedule"],
              ["Track", "Progress members can see"],
              ["Renew", "Reminders before a plan lapses"],
            ],
            project: p("fitx"),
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

/**
 * The homepage's industry tabs (North America): each sector's problem and its
 * four steps, taken from the Industries page chapters, in the order the
 * edition leads with, under the shared industries title.
 */
export function homeIndustryTabs(region: Region) {
  const r = routesFor(region);
  const { chapters } = industriesContent(region);
  const order = ["field-service", "architecture", "real-estate", "custom-software"];
  const tabs = order
    .map((id) => chapters.find((c) => c.id === id))
    .filter((c): c is IndustryChapter => !!c)
    .map((c) => ({
      id: c.id,
      label: c.name,
      title: c.problem,
      steps: c.steps,
      href: `${r.industries}#${c.id}`,
    }));
  return {
    title: industriesIntro.title,
    footer: industriesIntro.footer,
    tabs,
    all: { label: "All industries", href: r.industries },
  };
}
