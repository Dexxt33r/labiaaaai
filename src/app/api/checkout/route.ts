import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/server/supabase-admin";
import { createDeliveryToken, hashDeliveryToken } from "@/lib/server/delivery";
import { createNexusPagPix, NexusPagError } from "@/lib/server/nexuspag";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const PRODUCT_PRICE_CENTS = 2990;

export async function POST(request: NextRequest) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) {
    return NextResponse.json({ error: "Configure o Supabase no servidor antes de vender." }, { status: 503 });
  }

  let orderId = "";
  try {
    let body: Record<string, unknown>;
    try {
      body = await request.json() as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Dados do checkout inválidos." }, { status: 400 });
    }

    const nome = String(body.nome ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const whatsapp = String(body.whatsapp ?? "").trim();

    if (nome.length < 2 || nome.length > 100) {
      return NextResponse.json({ error: "Informe um nome válido." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
    }
    if (whatsapp.length > 30) {
      return NextResponse.json({ error: "WhatsApp muito longo." }, { status: 400 });
    }

    const apiKey = process.env.NEXUSPAG_API_KEY;
    const webhookSecret = process.env.NEXUSPAG_WEBHOOK_SECRET;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

    if (!apiKey) {
      return NextResponse.json({ error: "Checkout ainda não configurado: falta NEXUSPAG_API_KEY." }, { status: 503 });
    }
    if (!webhookSecret) {
      return NextResponse.json({ error: "Configure NEXUSPAG_WEBHOOK_SECRET para validar os pagamentos com segurança." }, { status: 503 });
    }
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
      return NextResponse.json({ error: "Configure a entrega automática por e-mail antes de vender." }, { status: 503 });
    }
    if (!siteUrl || !siteUrl.startsWith("https://")) {
      return NextResponse.json({ error: "Configure NEXT_PUBLIC_SITE_URL com o endereço HTTPS público do site." }, { status: 503 });
    }

    orderId = randomUUID();
    const token = createDeliveryToken(orderId);
    const tokenHash = hashDeliveryToken(token);

    const { error: insertError } = await supabaseAdmin.from("orders").insert({
      id: orderId,
      nome,
      email,
      whatsapp: whatsapp || null,
      amount_cents: PRODUCT_PRICE_CENTS,
      status: "pending",
      download_token_hash: tokenHash,
    });

    if (insertError) {
      console.error("Supabase order insert:", insertError.message);
      return NextResponse.json({ error: "Não foi possível iniciar o pedido. Tente novamente." }, { status: 500 });
    }

    let transaction;
    try {
      transaction = await createNexusPagPix({
        orderId,
        amountCents: PRODUCT_PRICE_CENTS,
        siteUrl,
      });
    } catch (error) {
      if (error instanceof NexusPagError) {
        console.error("NexusPag checkout error:", { status: error.status, code: error.code });
        // Network/provider failures can be ambiguous: keep the order pending so a late webhook can still reconcile it.
        if ([400, 401, 409, 429].includes(error.status ?? 0)) {
          await supabaseAdmin.from("orders").update({ status: "failed" }).eq("id", orderId);
        }

        const status = error.status === 400 ? 400
          : error.status === 401 ? 503
            : error.status === 409 ? 409
              : error.status === 429 ? 429
                : 502;
        const message = error.status === 400
          ? "A NexusPag recusou os dados da cobrança. Verifique a configuração do produto."
          : error.status === 401
            ? "A chave da NexusPag é inválida ou não tem permissão para criar cobranças."
            : error.status === 409
              ? "Houve um conflito ao identificar este pedido. Gere uma nova tentativa."
              : error.status === 429
                ? "Muitas tentativas de pagamento. Aguarde alguns segundos e tente novamente."
                : "A NexusPag está temporariamente indisponível. Tente novamente em instantes.";
        return NextResponse.json({ error: message }, { status });
      }
      throw error;
    }

    const { error: updateError } = await supabaseAdmin.from("orders")
      .update({
        nexuspag_transaction_id: transaction.id,
        nexuspag_txid: transaction.txid ?? null,
      })
      .eq("id", orderId);

    if (updateError) {
      // The webhook can still reconcile the order using external_id (order UUID).
      console.error("Could not save NexusPag transaction reference:", updateError.message);
    }

    return NextResponse.json({
      ok: true,
      paymentId: transaction.id,
      status: transaction.status,
      amountCents: PRODUCT_PRICE_CENTS,
      pix: {
        brCode: transaction.pix_copia_cola,
        qrCodeImage: transaction.qr_code_base64 ?? null,
      },
      expiresAt: transaction.expires_at ?? null,
      downloadToken: token,
    }, { status: 201 });
  } catch (error) {
    if (orderId) {
      await supabaseAdmin.from("orders").update({ status: "failed" }).eq("id", orderId);
    }
    console.error("Checkout request failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({
      error: error instanceof Error && error.message.includes("NEXUSPAG_API_KEY")
        ? "Configure a chave da NexusPag no servidor."
        : "Não foi possível iniciar o pagamento agora. Tente novamente em alguns minutos.",
    }, { status: 502 });
  }
}
