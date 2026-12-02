"use client";

import { useEffect, useState } from "react";

/** The time where the studio is, kept current to the minute. */
export function LocalTime({ zone, place, className }: { zone: string; place: string; className?: string }) {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: zone });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const t = window.setInterval(tick, 15000);
    return () => window.clearInterval(t);
  }, [zone]);

  return (
    <span className={className}>
      <span>{place}</span>
      {/* Rendered after load, so the server's clock never shows. */}
      <time suppressHydrationWarning>{now ?? ""}</time>
    </span>
  );
}
