import Image from "next/image";
import type { CaseImage } from "@/content/case-studies";
import styles from "./CaseStudy.module.css";

/** A real product screen: desktop views as a rounded plate, phone views as a slim phone-shaped plate,
 * and a screen already set in a real device with no plate at all. */
export function CaseShot({ img, sizes }: { img: CaseImage; sizes: string }) {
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
        className={styles.img}
      />
    </div>
  );
}
