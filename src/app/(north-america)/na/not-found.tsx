import type { Metadata } from "next";
import { NotFoundPage } from "@/components/pages/NotFoundPage";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist.",
};

/** A missing page in the North America edition keeps its own menu and footer. */
export default function NorthAmericaNotFound() {
  return <NotFoundPage region="ca" />;
}
