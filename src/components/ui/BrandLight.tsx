import styles from "./BrandLight.module.css";

/**
 * The brand light, as the Company page opens with it: two pre-blurred streams
 * of the brand gradient (violet from the top right, magenta from the bottom
 * left) drifting slowly apart and back, under a fine grain. The background
 * every night chapter on Careers is set in.
 *
 * `only` keeps one stream, for a quieter ground behind panes; `still` holds
 * them where they are.
 */
export function BrandLight({
  only,
  still = false,
  className,
  ...rest
}: {
  only?: "top" | "bottom";
  still?: boolean;
  className?: string;
} & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div aria-hidden="true" className={className ? `${styles.root} ${className}` : styles.root}>
      <div className={styles.light} data-still={still ? "" : undefined} {...rest}>
        {only !== "bottom" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/media/company/hero-light-top.webp"
            alt=""
            fetchPriority="high"
            className={`${styles.stream} ${styles.top}`}
          />
        )}
        {only !== "top" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/media/company/hero-light-bottom.webp"
            alt=""
            className={`${styles.stream} ${styles.bottom}`}
          />
        )}
      </div>
      <div className={styles.grain} />
    </div>
  );
}
