"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Asks the feed once a minute whether the church is live. When that changes
// (a stream starts or ends) it refreshes the page's data, so someone waiting
// on the page sees the player appear on its own. Renders nothing.
export function LiveWatcher({ feed, liveId }: { feed: string; liveId: string | null }) {
  const router = useRouter();

  useEffect(() => {
    let stopped = false;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch(feed, { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { live?: { id?: string } | null };
        if (!stopped && (data.live?.id ?? null) !== liveId) router.refresh();
      } catch {
        // offline or blocked: try again next minute
      }
    };
    const timer = window.setInterval(check, 60_000);
    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [feed, liveId, router]);

  return null;
}
