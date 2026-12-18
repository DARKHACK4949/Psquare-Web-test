import config from "../../keystatic.config";

/**
 * Whether the CMS can run. Local storage always can; GitHub storage needs the
 * keys from the one-time GitHub App setup (docs/cms-handover.md). Until they
 * are set, /keystatic shows a notice and its API answers 503, so a deploy
 * without them still builds.
 */
export const keystaticReady =
  config.storage.kind === "local" ||
  Boolean(
    process.env.KEYSTATIC_GITHUB_CLIENT_ID &&
    process.env.KEYSTATIC_GITHUB_CLIENT_SECRET &&
    process.env.KEYSTATIC_SECRET,
  );
