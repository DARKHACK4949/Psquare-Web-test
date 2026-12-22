import { gsap } from "@/lib/motion";

/**
 * The line drawing for each capability, in thin strokes. Each one moves with
 * a meaning when its card arrives (transform only), driven by the card:
 * strategy, scattered squares turn into line; design, three circles meet;
 * engineering, layers settle into a stack; AI, rings move out from a centre;
 * brand, sharp bars grow step by step (square corners, like the other drawings).
 */
export function Glyph({ id }: { id: string }) {
  const common = {
    viewBox: "0 0 160 160",
    width: "100%",
    height: "100%",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.2,
    "aria-hidden": true,
  } as const;
  if (id === "strategy")
    return (
      <svg {...common}>
        {[64, 48, 32, 18].map((s, i) => (
          <rect
            key={s}
            data-g=""
            data-from={(i + 1) * 15}
            x={80 - s}
            y={80 - s}
            width={s * 2}
            height={s * 2}
            transform="rotate(45 80 80)"
            style={{ transformOrigin: "80px 80px", transformBox: "view-box" }}
          />
        ))}
      </svg>
    );
  if (id === "design")
    return (
      <svg {...common}>
        {[
          [80, 58, 0, -26],
          [61, 92, -24, 14],
          [99, 92, 24, 14],
        ].map(([cx, cy, dx, dy]) => (
          <circle key={`${cx}-${cy}`} data-g="" data-dx={dx} data-dy={dy} cx={cx} cy={cy} r={34} />
        ))}
      </svg>
    );
  if (id === "engineering")
    return (
      <svg {...common}>
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            data-g=""
            data-dy={-26 - i * 10}
            d={`M80 ${40 + i * 22} L128 ${62 + i * 22} L80 ${84 + i * 22} L32 ${62 + i * 22} Z`}
          />
        ))}
      </svg>
    );
  if (id === "ai")
    return (
      <svg {...common}>
        {[66, 50, 34, 18].map((r, i) => (
          <circle
            key={r}
            data-g=""
            data-scale={0.2 + i * 0.1}
            cx={80}
            cy={146 - r}
            r={r}
            style={{ transformOrigin: "80px 146px", transformBox: "view-box" }}
          />
        ))}
      </svg>
    );
  return (
    <svg {...common}>
      {[20, 34, 48, 62].map((h, i) => (
        <rect
          key={h}
          data-g=""
          data-grow=""
          x={28 + i * 28}
          y={128 - h * 1.3}
          width={20}
          height={h * 1.3}
          style={{ transformOrigin: `${38 + i * 28}px 128px`, transformBox: "view-box" }}
        />
      ))}
    </svg>
  );
}

type Timeline = ReturnType<typeof gsap.timeline>;

/**
 * Each drawing's movement, added to a timeline at `at`: the squares turn into
 * line, the circles meet, the layers settle, the rings move out, the bars grow.
 */
export function animateGlyph(tl: Timeline, id: string, shapes: SVGElement[], at: number) {
  if (id === "strategy")
    tl.fromTo(
      shapes,
      {
        rotation: (i, el) => Number((el as Element).getAttribute("data-from")),
        opacity: 0.3,
      },
      { rotation: 0, opacity: 1, duration: 1.4, stagger: 0.08 },
      at,
    );
  else if (id === "design")
    tl.fromTo(
      shapes,
      {
        x: (i, el) => Number((el as Element).getAttribute("data-dx")) * 1.6,
        y: (i, el) => Number((el as Element).getAttribute("data-dy")) * 1.6,
      },
      { x: 0, y: 0, duration: 1.4 },
      at,
    );
  else if (id === "engineering")
    tl.fromTo(
      shapes.slice().reverse(),
      { y: (i, el) => Number((el as Element).getAttribute("data-dy")), opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, stagger: 0.12 },
      at,
    );
  else if (id === "ai")
    tl.fromTo(
      shapes.slice().reverse(),
      { scale: 0.2, opacity: 0 },
      { scale: 1, opacity: 1, duration: 1.1, stagger: 0.12 },
      at,
    );
  else
    tl.fromTo(
      shapes,
      { scaleY: 0.1, opacity: 0.4 },
      { scaleY: 1, opacity: 1, duration: 1, stagger: 0.1 },
      at,
    );
}
