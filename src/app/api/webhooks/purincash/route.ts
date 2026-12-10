import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/server/supabase-admin";
import { createDeliveryToken, hashDeliveryToken, sendDeliveryEmail } from "@/lib/server/delivery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function validSignature(rawBody: Buffer, signature: string, secret: string) {
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

async function readLimitedBody(request: NextRequest, maxBytes: number) {
  const reader = request.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks: Buffer[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("PAYLOAD_TOO_LARGE");
    }
    chunks.push(Buffer.from(value));
  }

  return Buffer.concat(chunks, total);
}

export async function POST(request: NextRequest) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  const secret = process.env.PURINCASH_WEBHOOK_SECRET;
  const signature = request.headers.get("X-Webhook-Signature") ?? "";
  const webhookId = request.headers.get("X-Webhook-Id") ?? "";

  if (!secret) {
    console.error("PURINCASH_WEBHOOK_SECRET is missing.");
    return NextResponse.json({ error: "Webhook not configured." }, { status: 503 });
  }

  let rawBody: Buffer;
  try {
    rawBody = await readLimitedBody(request, 65536);
  } catch (error) {
    if (error instanceof Error && error.message === "PAYLOAD_TOO_LARGE") {
      return NextResponse.json({ error: "Payload too large." }, { status: 413 });
    }
    return NextResponse.json({ error: "Could not read webhook body." }, { status: 400 });
  }

  if (!validSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let event: {
    event?: string;
    paymentId?: string;
    amountCents?: number;
    status?: string;
    metadata?: string;
  };
  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (event.event !== "charge.paid") {
    return NextResponse.json({ received: true, ignored: true });
  }
  if (!webhookId || !event.paymentId || event.status !== "paid") {
    return NextResponse.json({ error: "Evento incompleto." }, { status: 400 });
  }

  let metadata: { orderId?: string };
  try {
    metadata = JSON.parse(event.metadata ?? "{}");
  } catch {
    return NextResponse.json({ error: "Metadata invalid." }, { status: 400 });
  }
  const orderId = metadata.orderId;
  if (!orderId || !/^[0-9a-f-]{36}$/i.test(orderId)) {
    return NextResponse.json({ error: "Order not identified." }, { status: 400 });
  }

  const apiKey = process.env.PURINCASH_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "API key ausente." }, { status: 503 });

  // Confirme o estado diretamente na PurinCash antes de liberar qualquer arquivo.
  const confirmResponse = await fetch(
    `https://api.purin.cash/v1/charges/${encodeURIComponent(event.paymentId)}`,
    {
      headers: { Authorization: `Bearer ${apiKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(1800),
    }
  );
  if (!confirmResponse.ok) {
    return NextResponse.json({ error: "Could not confirm the charge with PurinCash." }, { status: 502 });
  }

  const confirmed = await confirmResponse.json();
  if (
    confirmed.status !== "paid" ||
    confirmed.paymentId !== event.paymentId ||
    Number(confirmed.amountCents) !== Number(event.amountCents)
  ) {
    return NextResponse.json({ error: "Payment does not match the order." }, { status: 409 });
  }

  const { data: order, error: orderError } = await supabaseAdmin
    .from("orders")
    .select("id, nome, email, amount_cents, status, purincash_payment_id, delivered_at, delivery_claimed_at")
    .eq("id", orderId)
    .maybeSingle();

  if (orderError) {
    console.error("Webhook order lookup:", orderError.message);
    return NextResponse.json({ error: "Erro ao localizar pedido." }, { status: 500 });
  }
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.purincash_payment_id !== event.paymentId || Number(order.amount_cents) !== Number(confirmed.amountCents)) {
    return NextResponse.json({ error: "Charge does not match the stored order." }, { status: 409 });
  }

  if (order.status !== "pending" && order.status !== "paid") {
    return NextResponse.json({ error: "Order state is invalid for delivery." }, { status: 409 });
  }

  if (order.status === "pending") {
    const { data: paidOrder, error: updateError } = await supabaseAdmin
      .from("orders")
      .update({
        status: "paid",
        webhook_id: webhookId,
        paid_at: new Date().toISOString(),
      })
      .eq("id", orderId)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (updateError) {
      console.error("Webhook order update:", updateError.message);
      return NextResponse.json({ error: "Could not update the order." }, { status: 500 });
    }

    // Outro webhook pode ter confirmado o mesmo pedido em paralelo.
    if (!paidOrder) {
      const { data: latestOrder, error: latestError } = await supabaseAdmin
        .from("orders")
        .select("status")
        .eq("id", orderId)
        .maybeSingle();
      if (latestError || latestOrder?.status !== "paid") {
        return NextResponse.json({ error: "Could not confirm final order state." }, { status: 409 });
      }
    }
  }

  // Atomic claim with lease; interrupted delivery can be retried after two minutes.
  if (!order.delivered_at) {
    const claimTime = new Date().toISOString();
    const claimExpiry = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    const { data: claim, error: claimError } = await supabaseAdmin
      .from("orders")
      .update({ delivery_claimed_at: claimTime })
      .eq("id", orderId)
      .is("delivered_at", null)
      .or(`delivery_claimed_at.is.null,delivery_claimed_at.lt.${claimExpiry}`)
      .select("id")
      .maybeSingle();
    if (claimError) {
      console.error("Delivery claim error:", claimError.message);
      return NextResponse.json({ error: "Could not reserve delivery." }, { status: 500 });
    }

    if (claim) {
      try {
        const token = createDeliveryToken(orderId);
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
        if (!siteUrl) throw new Error("NEXT_PUBLIC_SITE_URL ausente.");
        const sent = await sendDeliveryEmail({
          email: order.email,
          nome: order.nome,
          downloadUrl: `${siteUrl}/api/download/${token}`,
        });
        if (sent) {
          await supabaseAdmin.from("orders")
            .update({ delivered_at: new Date().toISOString(), delivery_claimed_at: null })
            .eq("id", orderId);
        } else {
          await supabaseAdmin.from("orders")
            .update({ delivery_claimed_at: null })
            .eq("id", orderId);
        }
      } catch (error) {
        await supabaseAdmin.from("orders")
          .update({ delivery_claimed_at: null })
          .eq("id", orderId);
        console.error("Delivery email error:", error);
        return NextResponse.json({ error: "Payment confirmed; email delivery will be retried." }, { status: 500 });
      }
    }
  }
  return NextResponse.json({ received: true, paid: true });
}

