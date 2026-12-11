import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/server/supabase-admin";
import { createDeliveryToken, hashDeliveryToken } from "@/lib/server/delivery";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PRODUCT_PRICE_CENTS = 2990;

export async function POST(request: NextRequest) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) return NextResponse.json({ error: "Configure o Supabase no servidor antes de vender." }, { status: 503 });
  let orderId = "";
  try {
    const body = await request.json();
    const nome = String(body.nome ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const whatsapp = String(body.whatsapp ?? "").trim();
    const authClient = await createClient();
    const { data: { user } } = await authClient.auth.getUser();
    if (user && (!user.email || !user.email_confirmed_at || user.email.toLowerCase() !== email)) {
      return NextResponse.json({ error: "Para vincular sua compra à conta, use o mesmo e-mail verificado do seu Google." }, { status: 400 });
    }

    if (nome.length < 2 || nome.length > 100) return NextResponse.json({ error: "Informe um nome válido." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
    if (whatsapp.length > 30) return NextResponse.json({ error: "WhatsApp muito longo." }, { status: 400 });

    const apiKey = process.env.PURINCASH_API_KEY;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
    if (apiKey?.startsWith("ps_live_") && (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)) {
      return NextResponse.json({ error: "Antes de vender em produção, configure RESEND_API_KEY e EMAIL_FROM para a entrega automática por e-mail." }, { status: 503 });
    }
    if (!apiKey) return NextResponse.json({ error: "Checkout ainda não configurado: falta PURINCASH_API_KEY." }, { status: 503 });
    if (!siteUrl || !siteUrl.startsWith("https://")) return NextResponse.json({ error: "Configure NEXT_PUBLIC_SITE_URL com o endereço HTTPS público do site." }, { status: 503 });

    orderId = randomUUID();
    const token = createDeliveryToken(orderId);
    const tokenHash = hashDeliveryToken(token);
    const { error: insertError } = await supabaseAdmin.from("orders").insert({
      id: orderId, nome, email, whatsapp: whatsapp || null,
      amount_cents: PRODUCT_PRICE_CENTS, status: "pending", download_token_hash: tokenHash,
    });
    if (insertError) {
      console.error("Supabase order insert:", insertError.message);
      return NextResponse.json({ error: "Não foi possível iniciar o pedido. Tente novamente." }, { status: 500 });
    }

    const paymentResponse = await fetch("https://api.purin.cash/v1/charges", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        valueCents: PRODUCT_PRICE_CENTS,
        description: "Código da Lábia — pacote digital",
        callbackUrl: `${siteUrl}/api/webhooks/purincash`,
        customer: { name: nome, email },
        metadata: JSON.stringify({ orderId }),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    const responseText = await paymentResponse.text();
    const contentType = paymentResponse.headers.get("content-type") ?? "";
    let payment: Record<string, any>;
    try {
      payment = JSON.parse(responseText) as Record<string, any>;
    } catch {
      console.error("PurinCash non-JSON response:", {
        status: paymentResponse.status, contentType,
        bodyPreview: responseText.slice(0, 240).replace(/[\r\n\t]+/g, " "),
      });
      await supabaseAdmin.from("orders").update({ status: "failed" }).eq("id", orderId);
      return NextResponse.json({ error: "O serviço de pagamento está temporariamente indisponível. Nenhuma cobrança foi confirmada. Tente novamente em alguns minutos." }, { status: 502 });
    }

    if (!paymentResponse.ok || !payment.paymentId || !payment.pix?.brCode) {
      // PurinCash/edge gateways may return RFC 7807 or Cloudflare JSON on 5xx.
      // Log only provider diagnostics; never log credentials, customer data, or PIX payload.
      const safeText = (value: unknown, max = 500) =>
        typeof value === "string" ? value.slice(0, max) : undefined;
      const safeSummary = {
        status: paymentResponse.status,
        contentType,
        responseKeys: Object.keys(payment),
        error: safeText(payment.error),
        message: safeText(payment.message),
        code: safeText(payment.code, 100),
        title: safeText(payment.title, 200),
        detail: safeText(payment.detail),
        errorCode: safeText(payment.error_code, 120),
        errorName: safeText(payment.error_name, 160),
        errorCategory: safeText(payment.error_category, 160),
        cloudflareError: safeText(payment.cloudflare_error, 160),
        rayId: safeText(payment.ray_id, 100),
        zone: safeText(payment.zone, 120),
        retryable: typeof payment.retryable === "boolean" ? payment.retryable : undefined,
        retryAfter: typeof payment.retry_after === "number" || typeof payment.retry_after === "string" ? payment.retry_after : undefined,
        ownerActionRequired: typeof payment.owner_action_required === "boolean" ? payment.owner_action_required : undefined,
        whatYouShouldDo: safeText(payment.what_you_should_do),
        success: typeof payment.success === "boolean" ? payment.success : undefined,
        paymentIdPresent: Boolean(payment.paymentId),
        pixPresent: Boolean(payment.pix),
        nestedDataKeys: payment.data && typeof payment.data === "object" ? Object.keys(payment.data) : undefined,
      };
      console.error("PurinCash rejected checkout (safe diagnostic):", safeSummary);
      await supabaseAdmin.from("orders").update({ status: "failed" }).eq("id", orderId);
      return NextResponse.json({
        error: payment.error || payment.message || "A PurinCash recusou a criação do PIX. Verifique a chave e as permissões da API no painel ou tente novamente.",
      }, { status: 502 });
    }

    const { error: updateError } = await supabaseAdmin.from("orders")
      .update({ purincash_payment_id: payment.paymentId }).eq("id", orderId);
    if (updateError) {
      console.error("Could not save PurinCash payment id:", updateError.message);
      return NextResponse.json({ error: "Cobrança criada, mas não foi possível registrar o pedido. Entre em contato com o suporte." }, { status: 500 });
    }

    return NextResponse.json({
      ok: true, paymentId: payment.paymentId, status: payment.status,
      amountCents: payment.amountCents ?? PRODUCT_PRICE_CENTS,
      pix: { brCode: payment.pix.brCode, qrCodeImage: payment.pix.qrCodeImage ?? null },
      expiresAt: payment.expiresAt ?? null, downloadToken: token,
    }, { status: 201 });
  } catch (error) {
    if (orderId) await supabaseAdmin.from("orders").update({ status: "failed" }).eq("id", orderId);
    console.error("Checkout request failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({
      error: error instanceof Error && error.name === "TimeoutError"
        ? "O serviço de pagamento demorou para responder. Tente novamente."
        : "Não foi possível iniciar o pagamento agora. Tente novamente em alguns minutos.",
    }, { status: 502 });
  }
}
