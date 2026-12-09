import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getSupabaseAdmin } from "@/lib/server/supabase-admin";
import { hashDeliveryToken } from "@/lib/server/delivery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) return NextResponse.json({ error: "Supabase não configurado." }, { status: 503 });
  const { token } = await context.params;
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return NextResponse.json({ error: "Link inválido." }, { status: 400 });
  }

  const { data: order, error } = await supabaseAdmin
    .from("orders")
    .select("status")
    .eq("download_token_hash", hashDeliveryToken(token))
    .maybeSingle();

  if (error) {
    console.error("Download lookup:", error.message);
    return NextResponse.json({ error: "Não foi possível validar o acesso." }, { status: 500 });
  }
  if (!order || order.status !== "paid") {
    return NextResponse.json({ error: "O download será liberado após a confirmação do pagamento." }, { status: 403 });
  }

  try {
    const filePath = join(process.cwd(), "private-products", "Codigo-da-Labia-Pacote-Cliente.zip");
    const file = await readFile(filePath);
    return new NextResponse(new Uint8Array(file), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="Codigo-da-Labia-Pacote-Cliente.zip"',
        "Content-Length": String(file.byteLength),
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (downloadError) {
    console.error("Product package missing:", downloadError);
    return NextResponse.json({ error: "Pacote de entrega temporariamente indisponível." }, { status: 500 });
  }
}
