import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import GoogleSignInButton from "@/components/google-sign-in-button";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Entrar | Código da Lábia" };

export default async function LoginPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/conta");

  return (
    <main className="account-shell">
      <div className="account-card">
        <Link href="/" className="account-back"><ArrowLeft size={16}/> Voltar ao site</Link>
        <div className="account-brand">LABIA<span>.</span>IA</div>
        <p className="account-kicker">SUA ÁREA EXCLUSIVA</p>
        <h1>Entre para continuar.</h1>
        <p className="account-lead">Acesse sua conta ou crie uma automaticamente com seu Google. Se você já comprou, use o mesmo e-mail da compra para localizar seu acesso.</p>
        <Suspense fallback={<div className="google-auth-button">Carregando...</div>}>
          <GoogleSignInButton next="/conta"/>
        </Suspense>
        <div className="account-security"><ShieldCheck size={17}/> Login seguro pelo Google. Não armazenamos sua senha.</div>
        <p className="account-foot">Ainda não comprou? <Link href="/#oferta">Conheça o Código da Lábia</Link>.</p>
      </div>
    </main>
  );
}
