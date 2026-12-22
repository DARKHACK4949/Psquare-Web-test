import type { Icon, IconWeight } from "@phosphor-icons/react";
import { Equals, Minus, Plus, X } from "@phosphor-icons/react/dist/ssr";
import styles from "./PlusToggle.module.css";

/**
 * Two icons from the icon set in one place: the first while closed, the
 * second while open, turning between them. Size and colour come from the
 * parent (1em, currentColor).
 */
export function IconToggle({
  from: From,
  to: To,
  open,
  className,
  weight,
}: {
  from: Icon;
  to: Icon;
  open?: boolean;
  className?: string;
  /** Heavier at small sizes, where the regular line falls under a pixel. */
  weight?: IconWeight;
}) {
  return (
    <span
      aria-hidden="true"
      data-open={open ? "" : undefined}
      className={className ? `${styles.toggle} ${className}` : styles.toggle}
    >
      <From size="1em" weight={weight} className={styles.plus} />
      <To size="1em" weight={weight} className={styles.minus} />
    </span>
  );
}

/** The open/close mark of menus and questions: plus, then minus when open. */
export function PlusToggle(props: { open?: boolean; className?: string; weight?: IconWeight }) {
  return <IconToggle from={Plus} to={Minus} {...props} />;
}

/** The phone menu button: two lines, then a cross when open. */
export function MenuToggle(props: { open?: boolean; className?: string }) {
  return <IconToggle from={Equals} to={X} {...props} />;
}
