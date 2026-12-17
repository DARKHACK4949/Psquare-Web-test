import { notFound } from "next/navigation";

/** A safety net: src/proxy.ts already sends a missing /na address to the
 * North America 404 (na/page-not-found). Should one get past it, it still
 * lands on that edition's 404 (na/not-found) rather than the global one. */
export default function Missing() {
  notFound();
}
