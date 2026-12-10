import { AppLink as Link } from "@/components/ui/AppLink";
import type { ComponentProps, ReactNode } from "react";
import styles from "./Button.module.css";
import { Glyph } from "@/components/ui/Glyph";

type Size = "lg" | "nav";
type Tone = "plum" | "light";

type Common = {
  children: ReactNode;
  size?: Size;
  tone?: Tone;
  arrow?: boolean;
  className?: string;
};

function cx(...c: (string | false | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

function Inner({ children, arrow = true }: { children: ReactNode; arrow?: boolean }) {
  return (
    <>
      {children}
      {arrow && (
        <Glyph className={styles.arrow} />
      )}
    </>
  );
}

/** Primary button: plum pill, 52px (40px in the nav), label only. Arrows belong to text links. */
export function ButtonLink({
  children,
  size = "lg",
  tone = "plum",
  arrow = false,
  className,
  ...rest
}: Common & Omit<ComponentProps<typeof Link>, "children">) {
  return (
    <Link {...rest} className={cx(styles.btn, styles[size], styles[tone], className)}>
      <Inner arrow={arrow}>{children}</Inner>
    </Link>
  );
}

/** Text link: underline grows on hover, arrow moves right. */
export function TextLink({
  children,
  className,
  arrow = true,
  ...rest
}: { children: ReactNode; className?: string; arrow?: boolean } & Omit<
  ComponentProps<typeof Link>,
  "children"
>) {
  return (
    <Link {...rest} className={cx(styles.text, className)}>
      <Inner arrow={arrow}>{children}</Inner>
    </Link>
  );
}
