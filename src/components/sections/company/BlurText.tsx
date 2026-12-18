import type { gsap as GSAP } from "gsap";
import { BlurLetters, focusIn, focusOut, type Sweep } from "@/components/ui/BlurLetters";

/**
 * Text that resolves from a blur letter by letter (see BlurLetters). The
 * parent carries the readable text (aria-label); these spans are decorative.
 */
export function BlurWords({ text }: { text: string }) {
  return <BlurLetters text={text} />;
}

type Timeline = ReturnType<typeof GSAP.timeline>;

/** How many words sit under `scope`: the old word stagger sets the sweep's length. */
function wordCount(scope: Element) {
  return new Set(Array.from(scope.querySelectorAll("[data-c]"), (c) => c.parentElement)).size;
}

/**
 * Letters come into focus starting at `at`: the sweep lasts as long as the old
 * word stagger (`step` per word) and each letter takes a little longer than a
 * word used to (`len`). Lines go one after the next unless `sweep` is
 * "together", which heroes use.
 */
export function resolveWords(
  tl: Timeline,
  scope: Element,
  at = 0,
  step = 0.08,
  len = 0.22,
  sweep: Sweep = "inOrder",
) {
  return focusIn(tl, scope, at, Math.max(1, wordCount(scope) - 1) * step, len * 1.5, sweep);
}

/** The reverse: sharp letters melt back into a blur and fade, in reading order. */
export function dissolveWords(tl: Timeline, scope: Element, at = 0, step = 0.08, len = 0.22) {
  return focusOut(tl, scope, at, Math.max(1, wordCount(scope) - 1) * step, len * 1.4);
}
