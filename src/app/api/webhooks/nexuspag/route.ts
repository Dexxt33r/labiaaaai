import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/server/supabase-admin";
import { createDeliveryToken, sendDeliveryEmail } from "@/lib/server/delivery";
import { getNexusPagPix, NexusPagError } from "@/lib/server/nexuspag";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const MAX_BODY_BYTES = 65536;
const SIGNATURE_TOLERANCE_SECONDS = 300;

async function readLimitedBody(request: NextRequest) {
  const reader = request.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks: Buffer[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Error("PAYLOAD_TOO_LARGE");
    }
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks, total);
}

function verifySignature(rawBody: Buffer, header: string, secret: string) {
  const fields = Object.fromEntries(
    header.split(",").map((part) => {
      const separator = part.indexOf("=");
      return separator < 0
        ? [part.trim(), ""]
        : [part.slice(0, separator).trim(), part.slice(separator + 1).trim()];
    }),
  );

  const timestamp = fields.t;
  const signature = fields.v1;
  if (!timestamp || !/^\d{10}$/.test(timestamp) || !signature || !/^[a-f0-9]{64}$/i.test(signature)) {
    return false;
  }

  const timestampSeconds = Number(timestamp);
  if (!Number.isFinite(timestampSeconds) ||
      Math.abs(Date.now() / 1000 - timestampSeconds) > SIGNATURE_TOLERANCE_SECONDS) {
    return false;
  }

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody.toString("utf8")}`)
    .digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function POST(request: NextRequest) {
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });

  const secret = process.env.NEXUSPAG_WEBHOOK_SECRET;
  if (!secret) {
    console.error("NEXUSPAG_WEBHOOK_SECRET is missing.");
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  let rawBody: Buffer;
  try {
    rawBody = await readLimitedBody(request);
  } catch (error) {
    const tooLarge = error instanceof Error && error.message === "PAYLOAD_TOO_LARGE";
    return NextResponse.json(
      { error: tooLarge ? "Payload too large." : "Could not read webhook body." },
      { status: tooLarge ? 413 : 400 },
    );
  }

  const signature = request.headers.get("x-webhook-signature") ?? "";
  if (!verifySignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid or expired signature." }, { status: 401 });
  }

  let event: Record<string, unknown>;
  try {
    event = JSON.parse(rawBody.toString("utf8")) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const headerEvent = request.headers.get("x-webhook-event");
  if (!headerEvent || headerEvent !== event.event) {
    return NextResponse.json({ error: "Webhook event header does not match payload." }, { status: 400 });
  }
  if (headerEvent !== "payment.confirmed") {
    return NextResponse.json({ received: true, ignored: true });
  }

  const transactionId = typeof event.transaction_id === "string" ? event.transaction_id : "";
  const orderId = typeof event.external_id === "string" ? event.external_id : "";
  const eventAmount = Number(event.amount);

  if (event.status !== "paid" || !transactionId || !/^[0-9a-f-]{36}$/i.test(orderId) ||
      !Number.isFinite(eventAmount) || eventAmount <= 0) {
    return NextResponse.json({ error: "Incomplete payment event." }, { status: 400 });
  }

  let confirmed;
  try {
    confirmed = await getNexusPagPix(transactionId);
  } catch (error) {
    console.error("NexusPag confirmation lookup failed:", error instanceof NexusPagError
      ? { status: error.status, code: error.code }
      : "unknown error");
    return NextResponse.json({ error: "Could not confirm payment with NexusPag." }, { status: 502 });
  }

  if (
    confirmed.status !== "paid" ||
    confirmed.external_id !== orderId ||
    Math.round(Number(confirmed.amount) * 100) !== Math.round(eventAmount * 100) ||
    (confirmed.id && confirmed.id !== transactionId)
  ) {
    return NextResponse.json({ error: "Payment does not match the webhook." }, { status: 409 });
  }

  const { data: order, error: orderError } = await admin
    .from("orders")
    .select("id,nome,email,amount_cents,status,nexuspag_transaction_id,delivered_at,delivery_claimed_at")
    .eq("id", orderId)
    .maybeSingle();

  if (orderError) {
    console.error("NexusPag webhook order lookup:", orderError.message);
    return NextResponse.json({ error: "Could not locate order." }, { status: 500 });
  }
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  if (
    Math.round(eventAmount * 100) !== Number(order.amount_cents) ||
    (order.nexuspag_transaction_id && order.nexuspag_transaction_id !== transactionId)
  ) {
    return NextResponse.json({ error: "Charge does not match the stored order." }, { status: 409 });
  }

  if (order.status !== "pending" && order.status !== "paid") {
    return NextResponse.json({ error: "Order state is invalid for delivery." }, { status: 409 });
  }

  if (order.status === "pending") {
    const { data: paidOrder, error: updateError } = await admin
      .from("orders")
      .update({
        status: "paid",
        nexuspag_transaction_id: transactionId,
        nexuspag_txid: typeof event.txid === "string" ? event.txid : null,
        paid_at: typeof event.paid_at === "string" ? event.paid_at : new Date().toISOString(),
      })
      .eq("id", orderId)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (updateError) {
      console.error("NexusPag webhook order update:", updateError.message);
      return NextResponse.json({ error: "Could not update order." }, { status: 500 });
    }

    if (!paidOrder) {
      const { data: latestOrder, error: latestError } = await admin
        .from("orders")
        .select("status")
        .eq("id", orderId)
        .maybeSingle();
      if (latestError || latestOrder?.status !== "paid") {
        return NextResponse.json({ error: "Could not confirm final order state." }, { status: 409 });
      }
    }
  }

  if (!order.delivered_at) {
    const claimTime = new Date().toISOString();
    const claimExpiry = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    const { data: claim, error: claimError } = await admin
      .from("orders")
      .update({ delivery_claimed_at: claimTime })
      .eq("id", orderId)
      .is("delivered_at", null)
      .or(`delivery_claimed_at.is.null,delivery_claimed_at.lt.${claimExpiry}`)
      .select("id")
      .maybeSingle();

    if (claimError) {
      console.error("NexusPag delivery claim:", claimError.message);
      return NextResponse.json({ error: "Could not reserve delivery." }, { status: 500 });
    }

    if (claim) {
      try {
        const token = createDeliveryToken(orderId);
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
        if (!siteUrl) throw new Error("NEXT_PUBLIC_SITE_URL is missing.");

        const sent = await sendDeliveryEmail({
          email: order.email,
          nome: order.nome,
          downloadUrl: `${siteUrl}/api/download/${token}`,
        });

        if (sent) {
          await admin.from("orders")
            .update({ delivered_at: new Date().toISOString(), delivery_claimed_at: null })
            .eq("id", orderId);
        } else {
          await admin.from("orders").update({ delivery_claimed_at: null }).eq("id", orderId);
        }
      } catch (error) {
        await admin.from("orders").update({ delivery_claimed_at: null }).eq("id", orderId);
        console.error("NexusPag delivery email error:", error instanceof Error ? error.message : "unknown error");
        return NextResponse.json({ error: "Payment confirmed; delivery will be retried." }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true, paid: true });
}
