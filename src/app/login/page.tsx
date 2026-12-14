import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import EmailLoginForm from "@/components/email-login-form";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Acessar compra | Código da Lábia" };

export default async function LoginPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/conta");

  return (
    <main className="account-shell">
      <div className="account-card">
        <Link href="/" className="account-back"><ArrowLeft size={16}/> Voltar ao site</Link>
        <div className="account-brand">LABIA<span>.</span>IA</div>
        <p className="account-kicker">ÁREA DE QUEM JÁ COMPROU</p>
        <h1>Acesse seu produto.</h1>
        <p className="account-lead">Informe o mesmo e-mail usado no checkout. Vamos enviar um link seguro para entrar e consultar suas compras.</p>
        <EmailLoginForm />
        <p className="account-foot">Ainda não comprou? <Link href="/#oferta">Conheça o Código da Lábia</Link>.</p>
      </div>
    </main>
  );
}
