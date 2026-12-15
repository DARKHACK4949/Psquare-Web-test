import { notFound } from "next/navigation";

/** Any /na address with no page: the North America 404 (na/not-found). */
export default function Missing() {
  notFound();
}
