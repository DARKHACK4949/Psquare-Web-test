import { Minus, Plus } from "@phosphor-icons/react/dist/ssr";
import styles from "./PlusToggle.module.css";

/**
 * The open/close mark of menus and questions: the icon set's plus, which
 * turns and gives way to its minus when open. Size and colour come from the
 * parent (1em, currentColor); `open` is the parent's open state.
 */
export function PlusToggle({ open, className }: { open?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-open={open ? "" : undefined}
      className={className ? `${styles.toggle} ${className}` : styles.toggle}
    >
      <Plus size="1em" className={styles.plus} />
      <Minus size="1em" className={styles.minus} />
    </span>
  );
}
