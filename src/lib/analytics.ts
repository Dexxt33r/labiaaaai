"use client";

export type FunnelEventName =
  | "page_view"
  | "quiz_started"
  | "quiz_answered"
  | "quiz_completed"
  | "quiz_dismissed"
  | "hero_cta_clicked"
  | "offer_cta_clicked"
  | "checkout_started"
  | "checkout_created"
  | "checkout_error"
  | "paid";

type EventData = {
  step?: number;
  answer?: "yes" | "no";
  yes_count?: number;
  source?: string;
  item_count?: number;
};

function stableId(storage: Storage, key: string) {
  try {
    let value = storage.getItem(key);
    if (!value) {
      value = typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
            const r = Math.random() * 16 | 0;
            return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16);
          });
      storage.setItem(key, value);
    }
    return value;
  } catch {
    return "00000000-0000-4000-8000-000000000000";
  }
}

export function trackFunnelEvent(name: FunnelEventName, data: EventData = {}) {
  if (typeof window === "undefined") return;
  const payload = {
    event_name: name,
    visitor_id: stableId(window.localStorage, "labia_visitor_v1"),
    session_id: stableId(window.sessionStorage, "labia_session_v1"),
    page_path: window.location.pathname,
    referrer_host: (() => {
      try { return document.referrer ? new URL(document.referrer).hostname : null; }
      catch { return null; }
    })(),
    event_data: data,
  };

  void fetch("/api/analytics", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => undefined);
}
