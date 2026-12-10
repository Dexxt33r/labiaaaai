import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMessage = { role: "user" | "assistant"; content: string };
type ChatMode = "sales" | "coach";

const MODEL = "gemini-3.1-flash-lite";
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

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        error: "A IA está quase pronta. Falta configurar a chave gratuita do Google AI Studio no servidor.",
        setupRequired: true,
      }, { status: 503 });
    }

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: mode === "coach" ? COACH_PROMPT : SALES_PROMPT }],
          },
          contents: safeMessages.slice(-10).map((message) => ({
            role: message.role === "assistant" ? "model" : "user",
            parts: [{ text: message.content }],
          })),
          generationConfig: {
            maxOutputTokens: 600,
            temperature: 0.7,
          },
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(25_000),
      },
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("Gemini chat API error:", {
        status: geminiResponse.status,
        bodyPreview: errorText.slice(0, 350).replace(/[\\r\\n\\t]+/g, " "),
      });
      const status = geminiResponse.status === 429 ? 429
        : geminiResponse.status === 503 ? 503 : 502;
      return NextResponse.json({
        error: status === 429
          ? "O assistente atingiu o limite gratuito por enquanto. Aguarde um pouco e tente novamente."
          : "O serviço de IA está temporariamente indisponível. Tente novamente em instantes.",
      }, { status });
    }

    const result = await geminiResponse.json();
    const reply = result?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    if (typeof reply !== "string" || !reply) {
      console.error("Gemini returned no text:", {
        model: MODEL,
        finishReason: result?.candidates?.[0]?.finishReason,
      });
      return NextResponse.json({ error: "A IA não retornou uma resposta. Tente novamente." }, { status: 502 });
    }

    return NextResponse.json({ reply }, {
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
