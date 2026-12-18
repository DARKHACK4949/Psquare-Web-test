import { makeRouteHandler } from "@keystatic/next/route-handler";
import { keystaticReady } from "@/lib/keystatic";
import config from "../../../../../keystatic.config";

const handler = keystaticReady ? makeRouteHandler({ config }) : null;
const notSetUp = () =>
  new Response("The CMS isn't set up on this deploy yet. See docs/cms-handover.md.", {
    status: 503,
  });

export const GET = handler?.GET ?? notSetUp;
export const POST = handler?.POST ?? notSetUp;
