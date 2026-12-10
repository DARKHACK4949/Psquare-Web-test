import { ArrowDown, ArrowRight, X } from "@phosphor-icons/react/dist/ssr";
import styles from "./Glyph.module.css";

const ICONS = { right: ArrowRight, down: ArrowDown, close: X };

/**
 * The small icon a link or button carries (an arrow, a close cross), drawn as
 * a vector at the size of the text around it, never a typed character.
 */
export function Glyph({
  name = "right",
  className,
}: {
  name?: keyof typeof ICONS;
  className?: string;
}) {
  const Icon = ICONS[name];
  return (
    <span aria-hidden="true" className={className ? `${styles.glyph} ${className}` : styles.glyph}>
      <Icon size="1.05em" />
    </span>
  );
}
