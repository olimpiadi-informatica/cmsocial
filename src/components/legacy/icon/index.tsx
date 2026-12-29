import clsx from "clsx";

import { type LegacyIconName, legacyIconGlyphs } from "./glyphs";
import styles from "./legacy-icon.module.css";

export * from "./glyphs";

export function LegacyIcon({ name, className }: { name: LegacyIconName; className?: string }) {
  const { width, path } = legacyIconGlyphs[name];

  return (
    <svg
      viewBox={`0 0 ${width} 1792`}
      width={`${width / 1792}em`}
      className={clsx(styles.icon, className)}
      aria-hidden="true">
      <path transform="matrix(1 0 0 -1 0 1536)" d={path} />
    </svg>
  );
}
