import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Clock3, Download, LockKeyhole, ShoppingBag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/server/supabase-admin";
import SignOutButton from "@/components/sign-out-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Minha conta | Código da Lábia" };

export default async function AccountPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/conta");

  const admin = getSupabaseAdmin();
  if (!admin) throw new Error("Área de conta temporariamente indisponível.");

  // Reivindica pedidos de visitante apenas quando o e-mail do Google foi verificado.
  if (user.email && user.email_confirmed_at) {
    const { error: linkError } = await admin.from("orders")
      .update({ user_id: user.id })
      .is("user_id", null)
      .eq("email", user.email.toLowerCase());
    if (linkError) console.error("Could not link verified-email purchases:", linkError.message);
  }

  const [{ data: profile }, { data: orders, error }] = await Promise.all([
    admin.from("profiles").select("full_name,email,avatar_url").eq("id", user.id).maybeSingle(),
    admin.from("orders").select("id,nome,email,amount_cents,status,created_at,paid_at").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);
  if (error) throw new Error("Não foi possível carregar seus pedidos.");

  const paid = (orders ?? []).filter((order) => order.status === "paid");
  const pending = (orders ?? []).filter((order) => order.status === "pending");
  const displayName = profile?.full_name || user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "Cliente";

  return (
    <main className="account-shell account-dashboard">
      <div className="account-dashboard-top">
        <Link href="/" className="account-brand">LABIA<span>.</span>IA</Link>
        <SignOutButton/>
      </div>
      <section className="account-welcome">
        <div className="account-avatar">{(displayName[0] || "C").toUpperCase()}</div>
        <div><p className="account-kicker">ÁREA DO CLIENTE</p><h1>Olá, {displayName}.</h1><p>{profile?.email || user.email}</p></div>
      </section>
      <section className="account-stats">
        <article><span>COMPRAS CONFIRMADAS</span><strong>{paid.length}</strong></article>
        <article><span>AGUARDANDO PIX</span><strong>{pending.length}</strong></article>
      </section>
      <section className="account-orders">
        <div className="account-section-heading"><div><p className="account-kicker">SEU HISTÓRICO</p><h2>Minhas compras</h2></div><ShoppingBag size={22}/></div>
        {!orders?.length ? (
          <div className="account-empty"><LockKeyhole size={25}/><h3>Nenhuma compra vinculada ainda</h3><p>Se você já comprou, confira se entrou com o mesmo Google/e-mail informado no checkout. Compras confirmadas são vinculadas automaticamente.</p><Link className="account-buy-link" href="/#oferta">Conhecer o pacote · R$ 29,90</Link></div>
        ) : (
          <div className="account-order-list">
            {orders.map((order) => <article className="account-order" key={order.id}>
              <div className="account-order-icon">{order.status === "paid" ? <CheckCircle2/> : <Clock3/>}</div>
              <div className="account-order-info"><strong>Código da Lábia · Pacote completo</strong><span>{new Date(order.created_at).toLocaleDateString("pt-BR")} · R$ {(order.amount_cents / 100).toFixed(2).replace(".", ",")}</span><small>{order.status === "paid" ? "Pagamento confirmado" : order.status === "pending" ? "Aguardando pagamento" : "Pedido não concluído"}</small></div>
              {order.status === "paid" ? <a className="account-download" href={`/api/account/download?orderId=${order.id}`}><Download size={16}/> Baixar</a> : null}
            </article>)}
          </div>
        )}
      </section>
      <p className="account-foot account-foot-dashboard">Precisa de ajuda? Use o assistente no site para falar com a equipe.</p>
    </main>
  );
}
