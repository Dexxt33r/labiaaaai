import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/server/supabase-admin";
import { hashDeliveryToken } from "@/lib/server/delivery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) return NextResponse.json({ error: "Supabase não configurado." }, { status: 503 });
  const token = request.nextUrl.searchParams.get("token") ?? "";
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return NextResponse.json({ error: "Token inválido." }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("orders")
    .select("status, nome, email, created_at")
    .eq("download_token_hash", hashDeliveryToken(token))
    .maybeSingle();

  if (error) {
    console.error("Order status error:", error.message);
    return NextResponse.json({ error: "Não foi possível consultar o pedido." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "Pedido não encontrado." }, { status: 404 });

  return NextResponse.json({
    status: data.status,
    paid: data.status === "paid",
    downloadUrl: data.status === "paid" ? `/api/download/${token}` : null,
  }, {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
