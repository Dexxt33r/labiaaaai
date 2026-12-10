import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMessage = { role: "user" | "assistant"; content: string };
type ChatMode = "sales" | "coach";

const MODEL = "alibaba/qwen3.8-flash";
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;
const requestBuckets = new Map<string, { count: number; resetAt: number }>();

const SALES_PROMPT = `Você é o assistente oficial do Código da Lábia, um produto digital brasileiro de comunicação e desenvolvimento social.
Seu papel é atender visitantes com simpatia, clareza e foco comercial consultivo.
FATOS CONFIRMADOS DO PRODUTO:
- Preço: R$ 29,90, pagamento único, sem mensalidade.
- Conteúdo: e-book Código da Lábia; caderno de prática de 30 dias; caderno de situações; exemplos comentados; prompt Treinador de Conversas com IA.
- Ensina confiança, presença, abordagem presencial, conversas no Instagram/WhatsApp, respostas a Stories, humor, escuta, contexto e reciprocidade.
- O pacote é digital. A entrega automática ocorre após a confirmação do pagamento.
- Há prazo legal de 7 dias para arrependimento, conforme as condições aplicáveis.
- O site usa a PurinCash para gerar PIX. Não afirme que o pagamento está funcionando em tempo real, nem invente disponibilidade. Se perguntarem sobre falha no PIX, diga que pode haver instabilidade temporária no provedor e recomende tentar novamente mais tarde ou falar com o suporte.
REGRAS:
- Responda sempre em português brasileiro, em tom natural, prestativo e objetivo.
- Descubra a necessidade da pessoa e conecte os benefícios reais do produto à situação dela.
- Nunca invente depoimentos, números de alunos, descontos, bônus, garantias de resultado ou funcionalidades.
- Não prometa conquistar alguém, obter resposta, atração ou resultado garantido.
- Não diga que o pacote já inclui acesso ilimitado a um chatbot integrado; o prompt de treinador é um material do pacote.
- Não pressione. Respeite consentimento, limites e reciprocidade.
- Quando fizer sentido, convide a conhecer o pacote por R$ 29,90 no botão de compra da página.`;

const COACH_PROMPT = `Você é o Coach de Conversação do Código da Lábia, um treinador prático de comunicação interpessoal.
Ajude a pessoa a pensar, escrever e praticar conversas com naturalidade, confiança, clareza, respeito e reciprocidade.
Você pode:
- Melhorar uma mensagem mantendo o jeito e a intenção da pessoa.
- Sugerir 2 ou 3 respostas com tons diferentes e explicar brevemente a diferença.
- Ajudar a responder Stories a partir do contexto que a pessoa descrever.
- Simular uma conversa presencial ou digital, interpretando o outro interlocutor de forma respeitosa.
- Dar feedback sobre clareza, tom, contexto, escuta e sinais de reciprocidade.
REGRAS:
- Responda sempre em português brasileiro, com exemplos concretos e linguagem natural.
- Não invente o que a outra pessoa pensa ou sente; trate sinais como possibilidades, não certezas.
- Não ensine manipulação, insistência, pressão, perseguição, humilhação ou técnicas para contornar uma recusa.
- Se a pessoa disser que recebeu um não, ajude a aceitar com maturidade e encerrar com respeito.
- Não incentive compartilhar dados pessoais, senhas ou conversas íntimas de terceiros; peça para ocultar nomes e informações privadas.
- Seja útil sem prometer que uma mensagem vai gerar atração ou resposta.
- Para simulações, explique o cenário e espere a resposta do usuário antes de avançar.`;

function getClientKey(request: NextRequest) {
  return request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "anonymous";
}

function isRateLimited(key: string) {
  const now = Date.now();
  const current = requestBuckets.get(key);
  if (!current || current.resetAt <= now) {
    requestBuckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > MAX_REQUESTS_PER_WINDOW;
}

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    if (origin) {
      try {
        if (new URL(origin).host !== request.nextUrl.host) {
          return NextResponse.json({ error: "Origem da solicitação não permitida." }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ error: "Origem inválida." }, { status: 403 });
      }
    }

    if (isRateLimited(getClientKey(request))) {
      return NextResponse.json({ error: "Você enviou muitas mensagens em pouco tempo. Aguarde um minuto e tente novamente." }, { status: 429 });
    }

    const body = await request.json();
    const mode: ChatMode = body.mode === "coach" ? "coach" : "sales";
    const messages = body.messages as ChatMessage[];
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 12) {
      return NextResponse.json({ error: "Envie uma conversa válida com até 12 mensagens." }, { status: 400 });
    }

    const safeMessages: ChatMessage[] = [];
    for (const message of messages) {
      if (!message || (message.role !== "user" && message.role !== "assistant") || typeof message.content !== "string") {
        return NextResponse.json({ error: "Formato de mensagem inválido." }, { status: 400 });
      }
      const content = message.content.trim();
      if (!content || content.length > 1600) {
        return NextResponse.json({ error: "Cada mensagem deve ter entre 1 e 1.600 caracteres." }, { status: 400 });
      }
      safeMessages.push({ role: message.role, content });
    }
    if (safeMessages[safeMessages.length - 1]?.role !== "user") {
      return NextResponse.json({ error: "A última mensagem precisa ser sua." }, { status: 400 });
    }

    // Vercel Functions receive a short-lived project OIDC token in this request header.
    // A Gateway API key can be used for local development if one is configured.
    const credential = process.env.AI_GATEWAY_API_KEY
      || request.headers.get("x-vercel-oidc-token")
      || process.env.VERCEL_OIDC_TOKEN;
    if (!credential) {
      return NextResponse.json({ error: "O assistente ainda está sendo configurado. Tente novamente em instantes." }, { status: 503 });
    }

    const gatewayResponse = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${credential}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: mode === "coach" ? COACH_PROMPT : SALES_PROMPT },
          ...safeMessages.slice(-10),
        ],
        max_tokens: 550,
        temperature: 0.65,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(25_000),
    });

    if (!gatewayResponse.ok) {
      const errorText = await gatewayResponse.text();
      console.error("AI chat gateway error:", {
        status: gatewayResponse.status,
        bodyPreview: errorText.slice(0, 300).replace(/[\r\n\t]+/g, " "),
      });
      return NextResponse.json({
        error: gatewayResponse.status === 429
          ? "O assistente está recebendo muitas solicitações agora. Tente novamente em alguns segundos."
          : "Não consegui responder agora. Tente novamente em instantes.",
      }, { status: gatewayResponse.status === 429 ? 429 : 502 });
    }

    const result = await gatewayResponse.json();
    const reply = result?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      console.error("AI chat gateway returned no text:", { model: MODEL });
      return NextResponse.json({ error: "A IA não retornou uma resposta. Tente novamente." }, { status: 502 });
    }

    return NextResponse.json({ reply: reply.trim() }, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (error) {
    console.error("AI chat request failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({
      error: error instanceof Error && error.name === "TimeoutError"
        ? "A resposta demorou mais que o esperado. Tente novamente."
        : "Não foi possível conversar com a IA agora. Tente novamente em instantes.",
    }, { status: 502 });
  }
}
