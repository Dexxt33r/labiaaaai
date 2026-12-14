"use client";

import Link from "next/link";
import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { trackFunnelEvent } from "@/lib/analytics";
import { ArrowUpRight, CheckCircle2, Copy, Download, LoaderCircle, ShieldCheck } from "lucide-react";

type Checkout = {
  paymentId: string;
  status: string;
  amountCents: number;
  pix: { brCode: string; qrCodeImage: string | null };
  expiresAt: string | null;
  downloadToken: string;
};
type FormState = "idle" | "loading" | "awaiting" | "paid";

export default function LeadForm() {
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [copied, setCopied] = useState(false);
  const paidTracked = useRef(false);
  const nameId = useId();
  const emailId = useId();
  const whatsappId = useId();
  const errorId = useId();

  useEffect(() => {
    if (state !== "awaiting" || !checkout?.downloadToken) return;
    let active = true;
    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/order-status?token=${encodeURIComponent(checkout.downloadToken)}`, { cache: "no-store" });
        const result = await response.json();
        if (active && response.ok && result.paid) {
          setState("paid");
          if (!paidTracked.current) {
            paidTracked.current = true;
            trackFunnelEvent("paid", { source: "pix_confirmation" });
          }
        }
      } catch {
        // A próxima verificação tenta novamente.
      }
    };
    void checkStatus();
    const interval = window.setInterval(checkStatus, 5000);
    return () => { active = false; window.clearInterval(interval); };
  }, [state, checkout?.downloadToken]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("loading");
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const responseText = await response.text();
      let result: Record<string, unknown>;
      try {
        result = JSON.parse(responseText) as Record<string, unknown>;
      } catch {
        throw new Error("O servidor do checkout retornou uma resposta inválida. Tente novamente em alguns minutos.");
      }
      if (!response.ok) {
        throw new Error(typeof result.error === "string" ? result.error : "Não foi possível iniciar o pagamento.");
      }
      if (!result.paymentId || !result.pix || !result.downloadToken) {
        throw new Error("O checkout não retornou os dados do PIX. Tente novamente.");
      }
      setCheckout(result as unknown as Checkout);
      setState("awaiting");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado. Tente novamente.");
      setState("idle");
    }
  }

  async function copyPix() {
    if (!checkout?.pix.brCode) return;
    try {
      await navigator.clipboard.writeText(checkout.pix.brCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Não foi possível copiar automaticamente. Selecione e copie o código PIX.");
    }
  }

  return (
    <div className="lead-form">
      <div className="form-head">
        <span>CHECKOUT SEGURO</span>
        <span className="form-head-step">NexusPag · PIX</span>
      </div>

      {state === "paid" && checkout ? (
        <div className="form-success" aria-live="polite">
          <CheckCircle2 size={38} aria-hidden="true" />
          <h3>Pagamento confirmado!</h3>
          <p>Seu Código da Lábia está liberado. O link de download também será enviado para o e-mail informado.</p>
          <a className="btn btn-primary full" href={`/api/download/${checkout.downloadToken}`}>
            Baixar meu produto <Download size={17} aria-hidden="true" />
          </a>
        </div>
      ) : state === "awaiting" && checkout ? (
        <div className="pix-checkout" aria-live="polite">
          <div className="pix-status"><span className="pulse" aria-hidden="true" /> Aguardando confirmação do PIX</div>
          <p className="pix-instruction">Escaneie o QR Code no aplicativo do seu banco ou copie o código abaixo.</p>
          {checkout.pix.qrCodeImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="pix-qr" src={checkout.pix.qrCodeImage} alt="QR Code PIX para pagamento" />
          ) : null}
          <div className="pix-code-wrap">
            <label htmlFor="pix-code">PIX copia e cola</label>
            <textarea id="pix-code" className="pix-code" readOnly value={checkout.pix.brCode} rows={4} />
            <button className="btn btn-primary full" type="button" onClick={copyPix}>
              <Copy size={16} aria-hidden="true" /> {copied ? "Código copiado!" : "Copiar código PIX"}
            </button>
          </div>
          <p className="pix-wait"><LoaderCircle className="spin" size={15} /> Verificando o pagamento automaticamente...</p>
          <p className="pix-reference">Pedido: {checkout.paymentId}</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="pix-reset" type="button" onClick={() => { setCheckout(null); setError(""); setState("idle"); }}>Voltar</button>
        </div>
      ) : (
        <form className="checkout-form" onSubmit={submit}>
          <section className="checkout-product" aria-label="O que está incluído no Código da Lábia">
            <div className="checkout-product-top"><div><span className="checkout-product-kicker">EDIÇÃO PREMIUM · ACESSO COMPLETO</span><h3>Código da Lábia</h3><p>Um pacote prático para desenvolver conversas presenciais e digitais com mais confiança.</p></div><strong className="checkout-product-price">R$ 29,90</strong></div>
            <ul className="checkout-product-list"><li><CheckCircle2 size={15} /> Manual principal + método PONTE</li><li><CheckCircle2 size={15} /> Caderno de treinamento de 30 dias</li><li><CheckCircle2 size={15} /> 40 situações práticas para Instagram, WhatsApp e vida real</li><li><CheckCircle2 size={15} /> Treinador de conversas com IA</li></ul>
            <div className="checkout-delivery"><Download size={16} /><span><b>Entrega digital imediata</b> após a confirmação do PIX. Acesso liberado na tela e link enviado ao seu e-mail.</span></div>
          </section>
          <div className="field">
            <label htmlFor={nameId}>Seu nome</label>
            <input id={nameId} name="nome" autoComplete="name" placeholder="Como podemos te chamar?" minLength={2} maxLength={100} required />
          </div>
          <div className="field">
            <label htmlFor={emailId}>E-mail para receber o produto</label>
            <input id={emailId} name="email" type="email" autoComplete="email" inputMode="email" placeholder="voce@email.com" maxLength={254} required />
          </div>
          <div className="field">
            <label htmlFor={whatsappId}>WhatsApp <span className="optional">(opcional)</span></label>
            <input id={whatsappId} name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" placeholder="(11) 99999-9999" maxLength={30} />
          </div>
          <button className="btn btn-primary full" type="submit" disabled={state === "loading"} aria-describedby={error ? errorId : undefined}>
            {state === "loading" ? <><LoaderCircle className="spin" size={18} aria-hidden="true" /> Gerando PIX...</> : <>Gerar PIX e garantir meu acesso <ArrowUpRight size={17} aria-hidden="true" /></>}
          </button>
          {error && <p className="form-error" role="alert" id={errorId}>{error}</p>}
          <p className="form-terms"><ShieldCheck size={14} /> Pagamento processado com segurança pela NexusPag. Entrega automática após a confirmação do PIX.</p>
          <p className="checkout-login-subtle">Já comprou? <Link className="existing-customer-link" href="/login?next=/conta">Acessar minha conta</Link></p>
        </form>
      )}
    </div>
  );
}
