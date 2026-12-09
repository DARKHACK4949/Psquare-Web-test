import Image from "next/image";
import type { CaseImage } from "@/content/case-studies";
import styles from "./CaseStudy.module.css";

/** A real product screen: desktop views as a rounded plate, phone views as a slim phone-shaped plate,
 * and a screen already set in a real device with no plate at all. */
/** eager: fetch now, not when it nears the screen. Feature shots sit in a pinned, zooming
 * frame the browser cannot see coming, so lazy loading leaves them blank on arrival. */
export function CaseShot({ img, sizes, eager }: { img: CaseImage; sizes: string; eager?: boolean }) {
  return (
    <div
      className={styles[img.kind]}
      style={{ "--ar": img.w / img.h } as React.CSSProperties}
    >
      <Image
        src={img.src}
        alt={img.alt}
        width={img.w}
        height={img.h}
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        className={styles.img}
      />
    </div>
  );
}
