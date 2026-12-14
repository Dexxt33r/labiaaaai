"use client";

import { FormEvent, useId, useState } from "react";
import { ArrowRight, CheckCircle2, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function EmailLoginForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const emailId = useId();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSent(false);

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: {
          shouldCreateUser: true,
          emailRedirectTo: `${window.location.origin}/auth/callback?next=%2Fconta`,
        },
      });
      if (authError) throw authError;
      setSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível enviar o link agora.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="checkout-form" onSubmit={submit}>
      <div className="field">
        <label htmlFor={emailId}>E-mail usado na compra</label>
        <input
          id={emailId}
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="voce@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={254}
          required
        />
      </div>
      <button className="btn btn-primary full" type="submit" disabled={loading}>
        {loading
          ? <><LoaderCircle className="spin" size={18} /> Enviando link...</>
          : <>Enviar link de acesso <ArrowRight size={17} /></>}
      </button>
      {sent ? (
        <p className="form-success-message" role="status">
          <CheckCircle2 size={17} /> Se este e-mail puder acessar a conta, enviaremos um link de entrada. Confira sua caixa de entrada e spam.
        </p>
      ) : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <p className="form-terms"><Mail size={14} /> O link é enviado para seu e-mail e expira conforme a configuração de autenticação.</p>
      <div className="account-security"><ShieldCheck size={17} /> Não é necessário criar senha nem usar Google.</div>
    </form>
  );
}
