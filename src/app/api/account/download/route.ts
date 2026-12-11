import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/server/supabase-admin";
import { createDeliveryToken, hashDeliveryToken } from "@/lib/server/delivery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", request.url));

  const orderId = request.nextUrl.searchParams.get("orderId") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(orderId)) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: "Serviço indisponível." }, { status: 503 });
  const { data: order, error } = await admin.from("orders").select("id,status,user_id").eq("id", orderId).eq("user_id", user.id).maybeSingle();
  if (error || !order) return NextResponse.json({ error: "Compra não encontrada nesta conta." }, { status: 404 });
  if (order.status !== "paid") return NextResponse.json({ error: "O download será liberado após a confirmação do pagamento." }, { status: 403 });

  const token = createDeliveryToken(order.id);
  const { error: updateError } = await admin.from("orders").update({ download_token_hash: hashDeliveryToken(token) }).eq("id", order.id).eq("user_id", user.id).eq("status", "paid");
  if (updateError) {
    console.error("Account download token refresh:", updateError.message);
    return NextResponse.json({ error: "Não foi possível preparar seu download." }, { status: 500 });
  }
  return NextResponse.redirect(new URL(`/api/download/${token}`, request.url));
}
