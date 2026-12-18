import { collection, fields, singleton } from "@keystatic/core";
import { palettes } from "./palettes";

/**
 * The CMS form for a project: its chapter on Work and the homepage, and its
 * case study page. One file per project, src/content/projects/<slug>.json;
 * its images go to public/images/work/<slug>/, its films to
 * public/media/projects/<slug>/. src/content/projects.ts turns a file into
 * what the pages read; image sizes are measured from the files at build.
 *
 * Length limits sit a little above the longest copy the design was set with,
 * so a line can't outgrow its place on the page.
 */

const text = (label: string, max: number, description?: string, multiline = false) =>
  fields.text({
    label,
    description: description
      ? `${description} Up to ${max} characters.`
      : `Up to ${max} characters.`,
    multiline,
    validation: { length: { min: 1, max } },
  });

/** Optional text: left empty, the page leaves it out. */
const maybe = (label: string, max: number, description?: string, multiline = false) =>
  fields.text({
    label,
    description: description
      ? `${description} Up to ${max} characters.`
      : `Up to ${max} characters.`,
    multiline,
    validation: { length: { max } },
  });

const image = (label: string, description?: string) =>
  fields.image({
    label,
    description,
    directory: "public/images/work",
    publicPath: "/images/work",
    validation: { isRequired: true },
  });

const shot = (label: string) =>
  fields.object(
    {
      src: image("Image", "WebP, up to about 2400 px wide."),
      alt: text("Describe the image", 200, "Read out to visitors who can't see it."),
      kind: fields.select({
        label: "Shown as",
        options: [
          { label: "Desktop or web screen", value: "screen" },
          { label: "Phone screenshot", value: "phone" },
          { label: "Photo of a device", value: "device" },
        ],
        defaultValue: "screen",
      }),
    },
    { label },
  );

const film = (label: string, description: string, required: boolean) =>
  fields.file({
    label,
    description,
    directory: "public/media/projects",
    publicPath: "/media/projects",
    validation: { isRequired: required },
  });

export const projects = collection({
  label: "Work: projects",
  slugField: "name",
  path: "src/content/projects/*",
  format: { data: "json" },
  columns: ["sector"],
  schema: {
    name: fields.slug({
      name: {
        label: "Project name",
        description: "e.g. Sline Sales. Up to 24 characters.",
        validation: { length: { min: 1, max: 24 } },
      },
      slug: {
        label: "Page address",
        description:
          "The end of the project's link, e.g. sline-sales for /work/sline-sales. Don't change it once the project is live: old links would break.",
      },
    }),
    sector: text("Sector", 32, "e.g. Elevator sales, construction."),
    title: fields.array(text("Line", 22), {
      label: "Headline, in three lines",
      description: "Shown over the film on Work and the homepage. Exactly three short lines.",
      itemLabel: (p) => p.value || "Line",
      validation: { length: { min: 3, max: 3 } },
    }),
    copy: text("One-line summary", 110, "Under the headline.", true),
    palette: fields.select({
      label: "Colour",
      description: "The colour of the project's chapter on Work and the homepage.",
      options: Object.entries(palettes).map(([value, p]) => ({ label: p.label, value })),
      defaultValue: "sline",
    }),
    ratio: fields.select({
      label: "Film shape",
      options: [
        { label: "16:9", value: "16/9" },
        { label: "16:10", value: "16/10" },
      ],
      defaultValue: "16/9",
    }),
    film: fields.object(
      {
        webm: film("Film (WebM)", "The 1080p film, compressed for the web.", true),
        mp4: film("Film (MP4)", "The same film as MP4, for Safari.", true),
        poster: fields.image({
          label: "Poster",
          description: "A still of the film's first frame (JPG), shown while it loads.",
          directory: "public/media/projects",
          publicPath: "/media/projects",
          validation: { isRequired: true },
        }),
        phoneWebm: film(
          "Phone film (WebM, optional)",
          "An upright 720×1080 cut, so phones don't load the full film.",
          false,
        ),
        phoneMp4: film("Phone film (MP4, optional)", "The upright cut as MP4.", false),
      },
      {
        label: "Product film",
        description:
          "Compress films before uploading (a few MB each): large files make the site slow.",
      },
    ),

    statement: text("Statement", 140, "What we did, in one sentence. Opens the case study.", true),
    platforms: text("Platforms", 32, "e.g. Web, iOS and Android."),
    services: text("Services", 48, "e.g. Strategy, design and engineering."),
    overview: fields.object(
      {
        heading: text("Heading", 56),
        body: fields.array(text("Paragraph", 140, undefined, true), {
          label: "Paragraphs",
          itemLabel: (p) => p.value.slice(0, 60) || "Paragraph",
          validation: { length: { min: 1, max: 3 } },
        }),
      },
      { label: "Overview" },
    ),
    story: fields.object(
      {
        client: maybe("The client", 260, "Who they are.", true),
        challenge: maybe("The challenge", 260, "What was hard.", true),
        built: maybe("What we built", 260, undefined, true),
      },
      { label: "The story (optional)", description: "Left empty, the section is left out." },
    ),
    hardParts: fields.array(text("Statement", 110, undefined, true), {
      label: "What made it hard (optional)",
      description: "Three short statements, or none.",
      itemLabel: (p) => p.value.slice(0, 60) || "Statement",
      validation: { length: { max: 3 } },
    }),
    wide: shot("The product, wide"),
    pair: fields.array(shot("View"), {
      label: "Two views, side by side",
      itemLabel: (p) => p.fields.alt.value.slice(0, 60) || "View",
      validation: { length: { min: 2, max: 2 } },
    }),
    objectives: fields.array(text("Objective", 90, undefined, true), {
      label: "Objectives",
      itemLabel: (p) => p.value.slice(0, 60) || "Objective",
      validation: { length: { min: 1, max: 3 } },
    }),
    features: fields.array(
      fields.object({
        title: text("Title", 44),
        body: text("Text", 120, undefined, true),
        img: shot("Screen"),
        notes: fields.array(
          fields.object({
            text: text("Note", 72),
            x: fields.number({
              label: "Across (0 to 1)",
              description: "Where on the screen: 0 is the left edge, 1 the right.",
              step: 0.001,
              validation: { isRequired: true, min: 0, max: 1 },
            }),
            y: fields.number({
              label: "Down (0 to 1)",
              description: "0 is the top edge, 1 the bottom.",
              step: 0.001,
              validation: { isRequired: true, min: 0, max: 1 },
            }),
          }),
          {
            label: "Notes on the screen (optional)",
            description: "Short labels pinned to parts of the screen.",
            itemLabel: (p) => p.fields.text.value || "Note",
            validation: { length: { max: 3 } },
          },
        ),
      }),
      {
        label: "Features",
        itemLabel: (p) => p.fields.title.value || "Feature",
        validation: { length: { min: 1, max: 3 } },
      },
    ),
    scenes: fields.array(
      fields.object({
        src: image("Photo", "The product in use, with the real screen on its device. WebP."),
        alt: text("Describe the photo", 200),
        place: text("Where", 32, "e.g. At the building."),
        line: text("Line", 80, undefined, true),
        focusFrom: fields.number({
          label: "Device from (0 to 1, optional)",
          description: "Where the device starts across the photo. Phones pan across this span.",
          step: 0.01,
          validation: { min: 0, max: 1 },
        }),
        focusTo: fields.number({
          label: "Device to (0 to 1, optional)",
          step: 0.01,
          validation: { min: 0, max: 1 },
        }),
      }),
      {
        label: "Where it's used (optional)",
        description: "Up to three photos, each held full screen in turn.",
        itemLabel: (p) => p.fields.place.value || "Photo",
        validation: { length: { max: 3 } },
      },
    ),
    filmHeading: maybe("Line over the films (optional)", 110, undefined, true),
    films: fields.array(
      fields.object({
        label: text("Label", 20, "e.g. Phone app."),
        youtube: maybe(
          "YouTube video ID",
          20,
          "The part after v= in the YouTube link. Or upload a file below.",
        ),
        file: film("Or a video file (MP4)", "Used when there's no YouTube ID.", false),
        poster: image("Poster", "A frame of the film, shown until it plays. WebP."),
      }),
      {
        label: "Films (optional)",
        description: "Played only when the visitor asks.",
        itemLabel: (p) => p.fields.label.value || "Film",
        validation: { length: { max: 3 } },
      },
    ),
    quote: fields.object(
      {
        text: maybe("Quote", 140, "Kept out of the page while it starts with “Placeholder”.", true),
        name: maybe("Name", 40),
        role: maybe("Role, company", 48),
      },
      { label: "In their words" },
    ),
    results: fields.array(
      fields.object({
        value: text("Number", 8, "e.g. 40%."),
        label: text("Label", 24),
        body: text("What it measures", 90, undefined, true),
      }),
      {
        label: "Results",
        description: "Kept out of the page while their text starts with “Placeholder”.",
        itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}`.trim() || "Result",
        validation: { length: { max: 3 } },
      },
    ),
  },
});

/** Which projects each edition shows, and in what order. */
export const workOrder = singleton({
  label: "Work: order and selection",
  path: "src/content/work-order",
  format: { data: "json" },
  schema: {
    globalHome: fields.multiRelationship({
      label: "Global homepage: selected work",
      collection: "projects",
      description: "Shown on the homepage, in this order.",
    }),
    globalAll: fields.multiRelationship({
      label: "Global: all work",
      collection: "projects",
      description:
        "The Work page, in this order. A new project you have not placed here yet shows at the end.",
    }),
    naHome: fields.multiRelationship({
      label: "North America homepage: selected work",
      collection: "projects",
    }),
    naAll: fields.multiRelationship({
      label: "North America: all work",
      collection: "projects",
      description: "The North America Work page. Only the projects listed here show there.",
    }),
  },
});
