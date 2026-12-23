export const contactHero = {
  eyebrow: "Get in touch",
  title: ["Let’s talk about", "what’s next."],
  lead: "Share your project details. We’ll get back with a clear plan, timeline and next steps.",
};

export const enquiryTypes = [
  {
    k: "bespoke",
    name: "Bespoke development",
    short: "Bespoke",
    hint: "Custom software built around how your business runs.",
    msg: "What do you need built?",
    ph: "We track site requests in spreadsheets and approvals take days.",
    next: "to set up a first consultation.",
    sub: "Send enquiry",
    req: true,
    file: true,
  },
  {
    k: "products",
    name: "Our products",
    short: "Products",
    hint: "See one of our platforms running on a workflow like yours.",
    msg: "Anything we should know before the demo?",
    ph: "We dispatch technicians by phone and track visits on paper.",
    next: "to schedule your demo.",
    sub: "Book a demo",
    req: false,
    file: false,
  },
  {
    k: "consulting",
    name: "Software consultancy",
    short: "Consultancy",
    hint: "Independent advice on systems, architecture and what to build next.",
    msg: "What should we help you think through?",
    ph: "We are deciding between extending our ERP and building a field app.",
    next: "to arrange a consultation.",
    sub: "Request a consultation",
    req: true,
    file: true,
  },
] as const;

export const products = [
  { k: "sline-sales", name: "Sline Sales", tag: "Elevator sales" },
  { k: "sline-services", name: "Sline Services", tag: "Elevator service" },
  { k: "arcgrow", name: "ArcGrow", tag: "Architecture" },
  { k: "tathasthu", name: "Tathasthu", tag: "Interior design" },
  { k: "suryacon", name: "Suryacon", tag: "Construction" },
  { k: "ceppl", name: "CEPPL", tag: "Automotive" },
  { k: "fitx", name: "FitX", tag: "Gym and fitness" },
  { k: "homie", name: "Homie", tag: "Housing societies" },
] as const;

export const teamSizes = ["1-10", "11-50", "51-200", "200+"] as const;
/** The industry chips on the form, per edition (the same sectors as the Industries page). */
export const regionIndustries = {
  global: [
    "Elevator services",
    "Construction",
    "Architecture",
    "Interior design",
    "Automobile",
    "Housing & real estate",
    "Gym & lifestyle",
    "Something else",
  ],
  na: ["Elevator services", "Architecture", "Custom software", "Something else"],
} as const;
/** Every industry either edition offers (what the form accepts). */
export const contactIndustries = [
  ...new Set([...regionIndustries.global, ...regionIndustries.na]),
] as [string, ...string[]];
export const MESSAGE_MAX = 500;
export const FILE_MAX_BYTES = 10 * 1024 * 1024;
export const FILE_ACCEPT = ".pdf,.doc,.docx,.ppt,.pptx,.key,.png,.jpg,.jpeg";
