import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/server/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedEvents = new Set([
  "page_view", "quiz_started", "quiz_answered", "quiz_completed", "quiz_dismissed",
  "hero_cta_clicked", "offer_cta_clicked", "checkout_started", "checkout_created",
  "checkout_error", "paid",
]);

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host) {
    try {
      if (new URL(origin).host !== host) return new NextResponse(null, { status: 403 });
    } catch {
      return new NextResponse(null, { status: 403 });
    }
  }

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 4096) return new NextResponse(null, { status: 413 });

  try {
    const body = await request.json();
    if (
      !allowedEvents.has(body.event_name) ||
      !uuidPattern.test(String(body.visitor_id ?? "")) ||
      !uuidPattern.test(String(body.session_id ?? "")) ||
      typeof body.page_path !== "string" ||
      !body.page_path.startsWith("/") ||
      body.page_path.startsWith("//")
    ) return new NextResponse(null, { status: 400 });

    const eventData = body.event_data && typeof body.event_data === "object" && !Array.isArray(body.event_data)
      ? body.event_data
      : {};
    const safeData: Record<string, string | number> = {};
    if (Number.isInteger(eventData.step) && eventData.step >= 1 && eventData.step <= 10) safeData.step = eventData.step;
    if (eventData.answer === "yes" || eventData.answer === "no") safeData.answer = eventData.answer;
    if (Number.isInteger(eventData.yes_count) && eventData.yes_count >= 0 && eventData.yes_count <= 10) safeData.yes_count = eventData.yes_count;
    if (typeof eventData.source === "string") safeData.source = eventData.source.slice(0, 40);
    if (Number.isInteger(eventData.item_count) && eventData.item_count >= 0 && eventData.item_count <= 20) safeData.item_count = eventData.item_count;

    const supabase = getSupabaseAdmin();
    if (!supabase) return new NextResponse(null, { status: 204 });

    const { error } = await supabase.from("page_events").insert({
      event_name: body.event_name,
      visitor_id: body.visitor_id,
      session_id: body.session_id,
      page_path: body.page_path.slice(0, 180),
      referrer_host: typeof body.referrer_host === "string" ? body.referrer_host.slice(0, 255) : null,
      event_data: safeData,
    });

    if (error) {
      console.error("Funnel analytics insert failed:", error.message);
      return new NextResponse(null, { status: 204 });
    }
    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 400 });
  }
}
