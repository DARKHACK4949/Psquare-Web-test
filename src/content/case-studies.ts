/**
 * Case studies: one page per project, all built from the same template.
 * Images are real product screens. Strings starting "Placeholder:" and the
 * quote, objectives and results are held places: replace them with the
 * project's real story, client quote and measured results before launch.
 */
export type CaseImage = {
  src: string;
  w: number;
  h: number;
  alt: string;
  /** device: the screen already sits in a real phone, so it gets no plate. */
  kind: "screen" | "phone" | "device";
};

export type CaseStudy = {
  platforms: string;
  services: string;
  statement: string;
  overview: { heading: string; body: string[] };
  wide: CaseImage;
  pair: [CaseImage, CaseImage];
  /**
   * Notes pin the parts of the screen a feature is about: x and y are where on
   * the image (0 to 1 across and down), text is what that part does.
   */
  features: {
    title: string;
    body: string;
    img: CaseImage;
    notes?: { x: number; y: number; text: string }[];
  }[];
  objectives: string[];
  quote: { text: string; name: string; role: string };
  results: { value: string; label: string; body: string }[];
  /** The story in three parts: who the client is, what was hard, what we built. */
  story?: { client: string; challenge: string; built: string };
  /** What made the work hard, as three short statements. */
  hardParts?: [string, string, string];
  /**
   * The product where it is used: photographs of the places it works, each
   * with the real screen on its device, held full screen in turn.
   */
  scenes?: { src: string; alt: string; place: string; line: string }[];
  /**
   * The product's films, one for each app, played only when the visitor asks:
   * until then the page shows a frame of each and loads none of them. A film
   * lives on YouTube (youtube: its id) or in /media (src: the file).
   */
  films?: { label: string; youtube?: string; src?: string; poster: string }[];
  /** The line over the films. */
  filmHeading?: string;
};

export const caseStudies: Record<string, CaseStudy> = {
  tathasthu: {
    platforms: "Web",
    statement:
      "We designed and built Tathasthu, an AI tool that turns a sentence about a room into finished interior designs.",
    overview: {
      heading: "From a sentence to a designed room",
      body: [
        "Describe a room in plain words. Get three design takes, then refine the one you like.",
        "Placeholder: the story of the project. Who the client is, what they had before, and why they came to us.",
      ],
    },
    wide: {
      src: "/images/work/tathasthu/wide.webp",
      w: 1512,
      h: 982,
      alt: "The Tathasthu home screen, where a room is described in plain words",
      kind: "screen",
    },
    pair: [
      {
        src: "/images/work/tathasthu/take.webp",
        w: 443,
        h: 330,
        alt: "One of the generated bedroom designs",
        kind: "screen",
      },
      {
        src: "/images/work/tathasthu/rooms.webp",
        w: 1800,
        h: 1012,
        alt: "Three design takes generated from one prompt",
        kind: "screen",
      },
    ],
    features: [
      {
        title: "Describe the room",
        body: "Type or say what you want, in your own words. No design vocabulary needed.",
        img: {
          src: "/images/work/tathasthu/f-describe.webp",
          w: 3024,
          h: 1964,
          alt: "The Tathasthu home screen with the box for describing a room",
          kind: "screen",
        },
        notes: [
          { x: 0.33, y: 0.592, text: "Plain words: the room as you would describe it." },
          { x: 0.73, y: 0.6, text: "Or say it out loud." },
          { x: 0.762, y: 0.6, text: "Send, and three takes start." },
        ],
      },
      {
        title: "Three takes, side by side",
        body: "Every prompt returns three directions, so choosing is quicker than describing again.",
        img: {
          src: "/images/work/tathasthu/f-takes.webp",
          w: 3024,
          h: 1964,
          alt: "Three bedroom designs returned side by side in the Tathasthu chat",
          kind: "screen",
        },
        notes: [
          { x: 0.886, y: 0.293, text: "The room and mood, as you chose them." },
          { x: 0.432, y: 0.51, text: "Three directions from one brief." },
          { x: 0.145, y: 0.713, text: "Pick one by its version." },
        ],
      },
      {
        title: "Refine the one you like",
        body: "Pick a take and keep adjusting it until the room feels right.",
        img: {
          src: "/images/work/tathasthu/f-refine.webp",
          w: 3024,
          h: 1964,
          alt: "A finished living room design open full screen in Tathasthu, with edit tools",
          kind: "screen",
        },
        notes: [
          { x: 0.714, y: 0.107, text: "Edit the design you picked." },
          { x: 0.881, y: 0.417, text: "Step through the takes." },
          { x: 0.502, y: 0.871, text: "Or generate more like it." },
        ],
      },
    ],
    services: "Strategy, design and engineering",
    story: {
      client:
        "Tathasthu is an interior design tool for people who want to see a room before they build it, and for the designers who help them.",
      challenge:
        "Most people cannot describe a room in a designer's words, and one idea at a time makes choosing slow. A first look at a room used to mean a brief, a designer and days of drafts.",
      built:
        "A conversation that asks which room and what mood, then returns three designs side by side. Pick one and keep refining it in plain words, or start from a trending design.",
    },
    hardParts: [
      "People describe rooms in feelings, not design terms, and the tool has to understand both.",
      "Three takes have to differ enough to be a real choice.",
      "Designs take time to generate, so the wait has to read as progress, not a stall.",
    ],
    scenes: [
      {
        src: "/images/work/tathasthu/scene-home.webp",
        alt: "A laptop showing the Tathasthu home screen on a coffee table in a living room halfway through a renovation",
        place: "At home",
        line: "A room described in plain words, before the first wall is painted.",
      },
      {
        src: "/images/work/tathasthu/scene-studio.webp",
        alt: "A wide monitor in an interior design studio showing three Tathasthu bedroom designs, beside fabric and wood samples",
        place: "In the studio",
        line: "Three takes side by side, chosen with the samples on the table.",
      },
      {
        src: "/images/work/tathasthu/scene-room.webp",
        alt: "Hands holding a tablet showing a finished Tathasthu living room design, inside an empty room being redone",
        place: "In the room",
        line: "The chosen design, seen where it will be built.",
      },
    ],
    objectives: [
      "Turn a plain sentence into a designed room.",
      "Show three directions at once, so choosing is quick.",
      "Let a design be refined until the room feels right.",
    ],
    quote: {
      text: "Placeholder: a short quote from the client about working with us.",
      name: "Client name",
      role: "Role, Company",
    },
    results: [
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
    ],
  },
  sline: {
    platforms: "Web, iOS and Android",
    statement:
      "We designed and built Sline Sales, a sales desk that follows every elevator deal from the first call to the site.",
    overview: {
      heading: "Every lead, every deal, straight to site",
      body: [
        "A sales desk for elevator companies, from first lead to signed order to installation.",
        "Placeholder: the story of the project. How the sales team worked before, and what they needed.",
      ],
    },
    wide: {
      src: "/images/work/sline/dashboard.webp",
      w: 2400,
      h: 1500,
      alt: "The Sline Sales dashboard",
      kind: "screen",
    },
    pair: [
      {
        src: "/images/work/sline/home.webp",
        w: 900,
        h: 1951,
        alt: "The Sline Sales mobile home screen",
        kind: "phone",
      },
      {
        src: "/images/work/sline/models.webp",
        w: 2400,
        h: 1500,
        alt: "The elevator catalogue used in sales conversations",
        kind: "screen",
      },
    ],
    features: [
      {
        title: "One pipeline for the team",
        body: "Leads, quotes and orders in one place, with the stage of every deal visible at a glance.",
        img: {
          src: "/images/work/sline/pipeline.webp",
          w: 2400,
          h: 1500,
          alt: "The leads pipeline board, from new lead to job won",
          kind: "screen",
        },
        notes: [
          { x: 0.085, y: 0.148, text: "Every lead starts here." },
          { x: 0.15, y: 0.255, text: "The value of each deal, on its card." },
          { x: 0.9, y: 0.148, text: "And ends here, as a job won." },
        ],
      },
      {
        title: "The catalogue in the conversation",
        body: "Elevator models, options and pricing ready to show the client during the meeting.",
        img: {
          src: "/images/work/sline/models.webp",
          w: 2400,
          h: 1500,
          alt: "The elevator catalogue",
          kind: "screen",
        },
        notes: [
          {
            x: 0.145,
            y: 0.284,
            text: "Models by maker: KONE, Mitsubishi Electric, Otis, Schindler.",
          },
          { x: 0.354, y: 0.497, text: "Capacity, speed, stops and travel for each." },
          { x: 0.424, y: 0.422, text: "The price, ready to quote." },
        ],
      },
      {
        title: "Team performance in the field",
        body: "Each salesperson sees their day, their targets and their next visit on the phone.",
        img: {
          src: "/images/work/sline/team-iphone.webp",
          w: 1077,
          h: 2210,
          alt: "The team view on an iPhone",
          kind: "device",
        },
        notes: [
          { x: 0.354, y: 0.229, text: "Who is in, on leave or on site today." },
          { x: 0.37, y: 0.414, text: "Filter the team by role." },
          { x: 0.763, y: 0.524, text: "Each person's check-in and check-out." },
        ],
      },
    ],
    services: "Strategy, design and engineering",
    story: {
      client:
        "Sline Elevator sells and installs passenger, freight and home elevators from several makers, including KONE, Mitsubishi Electric, Otis and Schindler.",
      challenge:
        "An elevator deal runs for months: from the first meeting, through shipping the lift from the maker, to installation and payments made in stages. Each step sat with a different person, so no one saw a deal whole.",
      built:
        "One sales desk on web and phone: a catalogue of models to show in the meeting, every deal followed through shipment and installation, payment milestones for each project, and each salesperson's day on their phone.",
    },
    hardParts: [
      "Models, capacities and prices differ by maker, and have to be right in front of the client.",
      "Lifts ship from abroad, so a deal can wait at port without anyone on the sales side knowing.",
      "Payments come in stages tied to installation, and each one has to be followed up.",
    ],
    scenes: [
      {
        src: "/images/work/sline/scene-phone.webp",
        alt: "A salesperson holding a phone showing the Sline Sales home screen in a building lobby beside a row of elevators",
        place: "At the building",
        line: "The week's sales, passenger and freight, in the pocket.",
      },
      {
        src: "/images/work/sline/scene-models.webp",
        alt: "A laptop showing the Sline elevator catalogue on a meeting table between a salesperson and a client",
        place: "In the meeting",
        line: "Every model, its capacity and its price, in front of the client.",
      },
      {
        src: "/images/work/sline/scene-dashboard.webp",
        alt: "A monitor in the sales office showing the Sline Sales dashboard with revenue, shipments, project health and payments",
        place: "At the sales desk",
        line: "Revenue, shipments, installations and payments, on one screen.",
      },
    ],
    filmHeading: "Sline Sales at the desk and on the phone, from the first lead to the handover.",
    films: [
      {
        label: "Dashboard",
        src: "/media/film-sline-sales-web.mp4",
        poster: "/images/work/sline/film-web.webp",
      },
      {
        label: "Phone app",
        src: "/media/film-sline-sales-mobile.mp4",
        poster: "/images/work/sline/film-mobile.webp",
      },
    ],
    objectives: [
      "Show the right model and price in the meeting.",
      "Follow every deal from order to installed lift.",
      "Put each salesperson's day and targets on their phone.",
    ],
    quote: {
      text: "Placeholder: a short quote from the client about working with us.",
      name: "Client name",
      role: "Role, Company",
    },
    results: [
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
    ],
  },
  arcgrow: {
    platforms: "Web, iOS and Android",
    statement:
      "We designed and built ArcGrow, the project management studio architects use to run every project and deadline.",
    overview: {
      heading: "Every project, every deadline, one studio",
      body: [
        "Project management for design studios: every project, team and deadline in one place.",
        "Placeholder: the story of the project. How the studio worked before, and what slowed them down.",
      ],
    },
    wide: {
      src: "/images/work/arcgrow/wide.webp",
      w: 2000,
      h: 1250,
      alt: "The ArcGrow project portfolio",
      kind: "screen",
    },
    pair: [
      {
        src: "/images/work/arcgrow/board.webp",
        w: 900,
        h: 1951,
        alt: "The ArcGrow task board on mobile",
        kind: "phone",
      },
      {
        src: "/images/work/arcgrow/chats.webp",
        w: 1800,
        h: 1125,
        alt: "Project conversations in ArcGrow",
        kind: "screen",
      },
    ],
    features: [
      {
        title: "A board for every project",
        body: "Tasks move from to-do to done, with owners and dates the whole studio can see.",
        img: {
          src: "/images/work/arcgrow/board-iphone.webp",
          w: 1077,
          h: 2210,
          alt: "The task board on an iPhone",
          kind: "device",
        },
        notes: [
          { x: 0.215, y: 0.168, text: "The next site visit, on top." },
          { x: 0.31, y: 0.385, text: "From to do to done, as tabs." },
          { x: 0.52, y: 0.613, text: "Each task with its type and dates." },
        ],
      },
      {
        title: "Site visits on the calendar",
        body: "Visits, reviews and deadlines in one schedule, on the desk and on the phone.",
        img: {
          src: "/images/work/arcgrow/calendar-iphone.webp",
          w: 1077,
          h: 2210,
          alt: "The project calendar on an iPhone",
          kind: "device",
        },
        notes: [
          { x: 0.42, y: 0.16, text: "One calendar per project." },
          { x: 0.555, y: 0.225, text: "Pick the day." },
          { x: 0.36, y: 0.585, text: "Now, on the day's timeline." },
        ],
      },
      {
        title: "Conversations beside the work",
        body: "Discussions sit next to the drawings and images they are about.",
        img: {
          src: "/images/work/arcgrow/chats.webp",
          w: 1800,
          h: 1125,
          alt: "Project chats with shared images",
          kind: "screen",
        },
        notes: [
          { x: 0.28, y: 0.344, text: "Who is speaking: client, PM or architect." },
          { x: 0.455, y: 0.6, text: "Revised drawings, shared in the thread." },
          { x: 0.9, y: 0.212, text: "Channels for the client, the team and the PMC." },
        ],
      },
    ],
    services: "Strategy, design and engineering",
    story: {
      client:
        "ArcGrow is for architecture and interior design studios that run many projects at once, each with its own client, team and site.",
      challenge:
        "A studio's work lives in drawings, site visits, client calls and messages. Tasks, dates and decisions end up scattered across chat threads, so a deadline slips before anyone sees it.",
      built:
        "One studio on web and phone: every project and its gallery, a task board from to do to done, one calendar for site visits and reviews, and conversations kept beside the drawings they are about.",
    },
    hardParts: [
      "Every project has its own client, team and consultants, and each needs a different view.",
      "The work happens on site as much as at the desk, so the phone has to do real work.",
      "Decisions are made in conversation and have to stay findable next to the drawings.",
    ],
    scenes: [
      {
        src: "/images/work/arcgrow/scene-site.webp",
        alt: "An architect holding a phone showing the ArcGrow task board on a concrete floor of a house under construction at dusk",
        place: "On site",
        line: "The next visit and the day's tasks, in the architect's hand.",
      },
      {
        src: "/images/work/arcgrow/scene-studio.webp",
        alt: "A monitor in an architecture studio showing an ArcGrow project gallery, beside a white scale model of a house",
        place: "In the studio",
        line: "Every project and its gallery, on one screen.",
      },
      {
        src: "/images/work/arcgrow/scene-review.webp",
        alt: "A laptop showing an ArcGrow project conversation on a table covered in printed floor plans during a client review",
        place: "In the review",
        line: "The client's comments and the revised drawings, in one thread.",
      },
    ],
    filmHeading: "ArcGrow on the desk and on site, from the first project to the whole firm.",
    films: [
      { label: "Web app", youtube: "WcfrJyFXPUc", poster: "/images/work/arcgrow/film-web.webp" },
      {
        label: "Phone app",
        youtube: "ogslzZL6yF8",
        poster: "/images/work/arcgrow/film-mobile.webp",
      },
    ],
    objectives: [
      "Keep every project, task and deadline in one place.",
      "Put site visits and reviews on one calendar, on the desk and on the phone.",
      "Keep each decision next to the drawing it is about.",
    ],
    quote: {
      text: "Placeholder: a short quote from the client about working with us.",
      name: "Client name",
      role: "Role, Company",
    },
    results: [
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
    ],
  },
  suryacon: {
    platforms: "Web",
    statement:
      "We designed and built Suryacon, one system for a construction company's sites, stock and spend.",
    overview: {
      heading: "Sites, stock and spend in one system",
      body: [
        "Tasks tracked on site, requests approved at head office, stock and spend in one view.",
        "Placeholder: the story of the project. How sites and head office worked together before.",
      ],
    },
    wide: {
      src: "/images/work/suryacon/wide.webp",
      w: 2000,
      h: 1125,
      alt: "The Suryacon dashboard",
      kind: "screen",
    },
    pair: [
      {
        src: "/images/work/suryacon/inventory.webp",
        w: 498,
        h: 456,
        alt: "Low inventory across sites",
        kind: "screen",
      },
      {
        src: "/images/work/suryacon/map.webp",
        w: 685,
        h: 409,
        alt: "Sites on the map",
        kind: "screen",
      },
    ],
    features: [
      {
        title: "Stock across every site",
        body: "Low inventory shows up per site before it stops the work.",
        img: {
          src: "/images/work/suryacon/f-inventory.webp",
          w: 1290,
          h: 1074,
          alt: "Low inventory sites",
          kind: "screen",
        },
        notes: [
          { x: 0.48, y: 0.21, text: "Five sites running low." },
          { x: 0.47, y: 0.33, text: "Each site by name and code." },
          { x: 0.65, y: 0.355, text: "How many items are low there." },
        ],
      },
      {
        title: "Approvals without the chasing",
        body: "Purchase requests reach head office with sites, vendors and amounts attached.",
        img: {
          src: "/images/work/suryacon/f-approvals.webp",
          w: 1650,
          h: 1500,
          alt: "Pending approvals",
          kind: "screen",
        },
        notes: [
          { x: 0.395, y: 0.226, text: "The vendor and its purchase order." },
          { x: 0.585, y: 0.36, text: "The amount, against the site it is for." },
          { x: 0.8, y: 0.47, text: "Approved, declined or still pending." },
        ],
      },
      {
        title: "Orders and quality in view",
        body: "Orders, deliveries and quality issues tracked against each site.",
        img: {
          src: "/images/work/suryacon/f-orders.webp",
          w: 1650,
          h: 1500,
          alt: "The order list",
          kind: "screen",
        },
        notes: [
          { x: 0.18, y: 0.345, text: "Each order against its site." },
          { x: 0.785, y: 0.345, text: "What was ordered, and how much." },
          { x: 0.79, y: 0.47, text: "Delivery: on time, days late or upcoming." },
        ],
      },
    ],
    services: "Strategy, design and engineering",
    story: {
      client:
        "Suryacon is a construction company running several projects at once, each site with its own crew, stock and suppliers.",
      challenge:
        "With many sites running together, stock, purchase requests and orders end up tracked site by site. Head office sees the whole picture only once someone pulls it together.",
      built:
        "One system for the whole company: every site on a map, stock per site, purchase approvals with vendors and amounts attached, and orders, deliveries and quality issues tracked against each site.",
    },
    hardParts: [
      "Stock runs low on one site while another has spare.",
      "Purchase requests wait on calls and messages before anyone signs off.",
      "Late deliveries and quality issues surface only when work stops.",
    ],
    scenes: [
      {
        src: "/images/work/suryacon/scene-orders.webp",
        alt: "A site engineer holding a tablet showing a Suryacon order and every item in it, on a construction site at dusk",
        place: "On site",
        line: "Every order and what is in it, checked where the work happens.",
      },
      {
        src: "/images/work/suryacon/scene-vendors.webp",
        alt: "A laptop showing a Suryacon vendor record and its order history on a site office desk beside a hard hat",
        place: "In the site office",
        line: "Every vendor, its details and its orders, on the books.",
      },
      {
        src: "/images/work/suryacon/scene-dashboard.webp",
        alt: "A monitor at head office showing the Suryacon dashboard with inventory, budget, approvals, orders and quality issues",
        place: "At head office",
        line: "Every site, its stock, approvals and orders, on one screen.",
      },
    ],
    filmHeading:
      "Suryacon in the project manager's hand, from the daily report to the check-in on site.",
    films: [
      { label: "Phone app", youtube: "dzBxpnBSC1c", poster: "/images/work/suryacon/film.webp" },
    ],
    objectives: [
      "See every site's stock in one place, before it runs out.",
      "Get purchase requests approved without the chasing.",
      "Track orders, deliveries and quality against each site.",
    ],
    quote: {
      text: "Placeholder: a short quote from the client about working with us.",
      name: "Client name",
      role: "Role, Company",
    },
    results: [
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
    ],
  },
  "sline-services": {
    platforms: "Web, iOS and Android",
    statement:
      "We designed and built Sline Services, the field service system that gets help to a stopped lift.",
    overview: {
      heading: "A lift stops. Help is on the way.",
      body: [
        "Breakdowns reported from a phone, the right technician dispatched, every visit on record.",
        "Placeholder: the story of the project. How breakdowns were handled before, and what it cost.",
      ],
    },
    wide: {
      src: "/images/work/sline-services/wide.webp",
      w: 2000,
      h: 1250,
      alt: "The live service map",
      kind: "screen",
    },
    pair: [
      {
        src: "/images/work/sline-services/sos.webp",
        w: 900,
        h: 1951,
        alt: "The SOS screen in the client app",
        kind: "phone",
      },
      {
        src: "/images/work/sline-services/client.webp",
        w: 900,
        h: 1951,
        alt: "The client home with a live service",
        kind: "phone",
      },
    ],
    features: [
      {
        title: "SOS from the phone",
        body: "A client presses and holds, and the breakdown is logged, with the building and lift attached.",
        img: {
          src: "/images/work/sline-services/sos-iphone.webp",
          w: 1077,
          h: 2210,
          alt: "The SOS button on an iPhone",
          kind: "device",
        },
        notes: [
          { x: 0.74, y: 0.167, text: "Says plainly what the button does." },
          { x: 0.75, y: 0.47, text: "Press and hold to call for help." },
          { x: 0.5, y: 0.57, text: "One large target, easy to find in a hurry." },
        ],
      },
      {
        title: "The nearest technician, routed",
        body: "The right technician gets the job and the way there, turn by turn.",
        img: {
          src: "/images/work/sline-services/navigation-iphone.webp",
          w: 1077,
          h: 2210,
          alt: "Technician navigation on an iPhone",
          kind: "device",
        },
        notes: [
          { x: 0.53, y: 0.115, text: "The next turn, in metres." },
          { x: 0.33, y: 0.835, text: "Time and distance to the lift." },
          { x: 0.62, y: 0.918, text: "The building and lift, from the SOS." },
        ],
      },
      {
        title: "Every service, live",
        body: "Operations sees every open job on the map and every visit on record.",
        img: {
          src: "/images/work/sline-services/wide.webp",
          w: 2000,
          h: 1250,
          alt: "The live service map",
          kind: "screen",
        },
        notes: [
          { x: 0.425, y: 0.585, text: "A new SOS, live on the map." },
          { x: 0.46, y: 0.707, text: "The technician on the way, with distance and time." },
          { x: 0.81, y: 0.345, text: "SOS calls and callbacks, each with its building." },
        ],
      },
    ],
    services: "Strategy, design and engineering",
    story: {
      client:
        "Sline Elevator services the lifts it installs, in residential and commercial buildings across the city.",
      challenge:
        "When a lift stops, people call whoever they can reach. The call has to find the right technician, the technician has to find the building and the lift, and operations has to know it is being handled.",
      built:
        "Three apps that work as one: an SOS button for residents and building managers, turn-by-turn routing for technicians to the right lift, and a live map for operations with every call and visit on record.",
    },
    hardParts: [
      "A stopped lift is urgent, so calling for help has to be one action, not a form.",
      "The technician has to reach the right building and the right lift, not just the address.",
      "Operations needs every open call live, and every visit on record afterwards.",
    ],
    scenes: [
      {
        src: "/images/work/sline-services/scene-lobby.webp",
        alt: "A resident holding a phone showing the Sline SOS screen in front of closed elevator doors in a building lobby at night",
        place: "In the lobby",
        line: "A stopped lift, and help called with a press and hold.",
      },
      {
        src: "/images/work/sline-services/scene-van.webp",
        alt: "A phone in a dashboard mount in a service van at night showing Sline turn-by-turn directions to a lift",
        place: "On the way",
        line: "The technician, routed turn by turn to the right lift.",
      },
      {
        src: "/images/work/sline-services/scene-ops.webp",
        alt: "A monitor in an operations room at night showing the Sline live map of open service calls and technicians",
        place: "In operations",
        line: "Every open call and every technician, live on the map.",
      },
    ],
    filmHeading: "Sline Services from every side: the office, the client and the technician.",
    films: [
      {
        label: "Dashboard",
        youtube: "DWbp2JnNgIA",
        poster: "/images/work/sline-services/film-dashboard.webp",
      },
      {
        label: "Client app",
        youtube: "wq6gBZm1K78",
        poster: "/images/work/sline-services/film-client.webp",
      },
      {
        label: "Technician app",
        youtube: "IJNe9qjinG8",
        poster: "/images/work/sline-services/film-technician.webp",
      },
    ],
    objectives: [
      "Let anyone report a stopped lift in one action.",
      "Send the right technician, with the way to the right lift.",
      "See every call live and keep every visit on record.",
    ],
    quote: {
      text: "Placeholder: a short quote from the client about working with us.",
      name: "Client name",
      role: "Role, Company",
    },
    results: [
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
      {
        value: "00",
        label: "Placeholder result",
        body: "Placeholder: what this number measures and where it comes from.",
      },
    ],
  },
};

/** The labels every case study shares, so each section says where you are. */
export const caseLabels = {
  overview: "Overview",
  client: "The client",
  challenge: "The challenge",
  built: "What we built",
  hard: "What made it hard",
  hardHeading: "The work before the work",
  objectives: "Objectives",
  objectivesHeading: "What it had to do",
  product: "The product",
  quote: "In their words",
  film: "The film",
  films: "The films",
  play: "Play the film",
  results: "Results",
  more: "More work",
  moreHeading: "Other products we designed and built",
  morePrev: "Previous projects",
  moreNext: "Next projects",
};
