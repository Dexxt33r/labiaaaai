import "server-only";
import { createHash, createHmac } from "node:crypto";

export function createDeliveryToken(orderId: string) {
  const secret = process.env.DOWNLOAD_TOKEN_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("DOWNLOAD_TOKEN_SECRET precisa ter pelo menos 32 caracteres.");
  }
  return createHmac("sha256", secret).update(orderId).digest("hex");
}

export function hashDeliveryToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function sendDeliveryEmail(input: {
  email: string;
  nome: string;
  downloadUrl: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Configure RESEND_API_KEY e EMAIL_FROM para entrega por e-mail.");
    }
    return false;
  }

  const safeName = input.nome.replace(/[<>&"]/g, "");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.email],
      subject: "Seu Código da Lábia está liberado",
      html: `<!doctype html><html><body style="margin:0;background:#09090b;color:#f4f1ec;font-family:Arial,sans-serif;padding:32px"><div style="max-width:560px;margin:auto;background:#151518;border:1px solid #303035;padding:32px"><p style="color:#ff642e;font-weight:bold;letter-spacing:2px">LABIA.IA</p><h1 style="font-size:28px">Seu acesso está liberado, ${safeName}.</h1><p style="color:#c7c2ba;line-height:1.7">O pagamento do <strong>Código da Lábia</strong> foi confirmado. Clique abaixo para baixar seu pacote completo de materiais.</p><p style="margin:28px 0"><a href="${input.downloadUrl}" style="background:#ff5a1f;color:#fff;text-decoration:none;padding:15px 22px;font-weight:bold;display:inline-block">BAIXAR MEU PRODUTO</a></p><p style="color:#aaa;font-size:13px;line-height:1.6">Guarde este e-mail. O link é pessoal; não compartilhe. Se precisar de ajuda, responda a esta mensagem.</p><p style="color:#777;font-size:12px">LABIA.IA · Presença. Conversa. Conexão.</p></div></body></html>`,
    }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Falha ao enviar e-mail de entrega: ${response.status} ${detail.slice(0, 300)}`);
  }
  return true;
}
