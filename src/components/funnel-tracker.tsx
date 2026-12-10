"use client";

import { useEffect } from "react";
import { trackFunnelEvent } from "@/lib/analytics";

export default function FunnelTracker() {
  useEffect(() => {
    trackFunnelEvent("page_view");
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest<HTMLElement>("[data-track]");
      if (!link) return;
      const name = link.dataset.track;
      if (name === "hero") trackFunnelEvent("hero_cta_clicked", { source: "hero" });
      if (name === "offer") trackFunnelEvent("offer_cta_clicked", { source: "offer" });
    };
    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
