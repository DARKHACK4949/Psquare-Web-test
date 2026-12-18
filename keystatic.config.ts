import { createElement } from "react";
import { config, fields, singleton } from "@keystatic/core";
import { openRoles } from "./src/content/careers";
import { projects, workOrder } from "./src/content/cms/projects";

/**
 * The CMS (Keystatic, at /keystatic). It edits files in this repo: saving
 * commits them to GitHub and Vercel redeploys, as with any other change.
 *
 * Storage: "local" (files on disk) in `next dev`, GitHub everywhere else.
 * NEXT_PUBLIC_KEYSTATIC_STORAGE overrides it (e.g. "github" in dev, to run the
 * one-time GitHub App setup). The repo is NEXT_PUBLIC_KEYSTATIC_REPO, so moving
 * the site to another GitHub account is an env change, not a code change.
 * See docs/cms-handover.md.
 */
const kind =
  process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === "github" ||
  process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === "local"
    ? process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE
    : process.env.NODE_ENV === "development"
      ? "local"
      : "github";
const repo = (process.env.NEXT_PUBLIC_KEYSTATIC_REPO ||
  "DARKHACK4949/Psquare-Web-test") as `${string}/${string}`;

export default config({
  storage: kind === "github" ? { kind: "github", repo } : { kind: "local" },
  ui: {
    navigation: { Work: ["projects", "workOrder"], Careers: ["careers"] },
    brand: {
      name: "PSQUARE",
      // The site's own mark, white on the dark theme.
      mark: ({ colorScheme }) =>
        createElement("img", {
          src:
            colorScheme === "dark" ? "/images/psquare-mark-white.svg" : "/images/psquare-mark.svg",
          alt: "",
          height: 24,
        }),
    },
  },
  collections: { projects },
  singletons: {
    workOrder,
    careers: singleton({
      label: "Careers: open roles",
      // Writes src/content/careers-roles.json, which the Careers page reads.
      path: "src/content/careers-roles",
      format: { data: "json" },
      schema: {
        roles: fields.array(
          fields.object({
            // Lengths keep each role on one row of the list, as designed.
            t: fields.text({
              label: "Role title",
              description: "e.g. Flutter Developer. Up to 40 characters.",
              validation: { length: { min: 2, max: 40 } },
            }),
            team: fields.select({
              label: "Team",
              options: openRoles.teams.map((t) => ({ label: t, value: t })),
              defaultValue: openRoles.teams[0],
            }),
            type: fields.text({
              label: "Type and location",
              description: "e.g. Full-time · Mohali, on-site. Up to 40 characters.",
              validation: { length: { min: 2, max: 40 } },
            }),
            href: fields.url({
              label: "Apply link (optional)",
              description:
                "The job description page or Google Form. Leave empty to apply by email.",
            }),
            posted: fields.date({
              label: "Date posted",
              description: "When the role went live. Used by Google job listings.",
              defaultValue: { kind: "today" },
            }),
          }),
          {
            label: "Open roles",
            description: "No roles shows the “always glad to meet good people” section instead.",
            itemLabel: (p) => p.fields.t.value || "New role",
          },
        ),
      },
    }),
  },
});
