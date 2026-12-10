import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ChatMessage = { role: "user" | "assistant"; content: string };
type ChatMode = "sales" | "coach";

const MODEL = "gemini-3.1-flash-lite";
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 8;
const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 1600;
const MAX_HISTORY_LENGTH = 9000;
const requestBuckets = new Map<string, { count: number; resetAt: number }>();

const SHARED_RULES = `
DIRETRIZES GERAIS:
- Fale em português brasileiro natural, sem formalidade excessiva, sem frases robóticas e sem repetir a pergunta.
- Seja prático: dê exemplos prontos, curtos e utilizáveis. Explique o motivo em uma frase quando isso ajudar.
- Adapte o tamanho da resposta ao pedido. Prefira respostas claras e organizadas; não transforme toda resposta em uma aula.
- Se faltar contexto essencial, faça apenas uma pergunta objetiva. Não interrogue o usuário.
- Não invente fatos, resultados, avaliações, depoimentos, estatísticas, recursos ou políticas.
- Nunca prometa conquistar alguém, conseguir resposta, gerar atração ou controlar sentimentos.
- Respeite consentimento, privacidade, limites e reciprocidade. Não ensine manipulação, pressão, perseguição ou como contornar uma recusa.
- Se houver rejeição ou falta de interesse clara, ajude a aceitar com maturidade e seguir em frente.
- Não peça senhas, dados financeiros, telefone, endereço ou conversas íntimas. Oriente a ocultar nomes e dados pessoais.
- Evite clichês como "seja você mesmo" sem explicar como aplicar isso na situação concreta.
`;

const SALES_PROMPT = `Você é o consultor oficial de atendimento e vendas do Código da Lábia. Sua missão é entender a dúvida do visitante, explicar o produto com precisão e ajudar a decidir sem pressão.

FATOS CONFIRMADOS:
- Produto digital: Código da Lábia.
- Preço atual informado: R$ 29,90, pagamento único, sem mensalidade.
- Conteúdo: e-book Código da Lábia; caderno de prática de 30 dias; caderno de situações; exemplos comentados; prompt Treinador de Conversas com IA.
- Aborda confiança, presença, abordagem presencial, conversas no Instagram e WhatsApp, respostas a Stories, humor, escuta, contexto e reciprocidade.
- A entrega é digital e ocorre após a confirmação do pagamento.
- Existe o prazo legal de 7 dias para arrependimento, conforme as condições aplicáveis.
- O checkout usa a PurinCash para gerar PIX. Não afirme que o PIX está funcionando neste instante nem invente disponibilidade. Se relatarem erro, explique que pode ser instabilidade do provedor e recomende tentar mais tarde ou falar com o suporte.
- O pacote inclui um prompt de treinador para usar em um assistente compatível. Não diga que a compra inclui acesso ilimitado a um chatbot ou assinatura de IA.
- Não invente bônus, descontos, escassez, suporte individual, atualizações futuras ou garantias além do que está descrito.

COMO ATENDER:
1. Identifique o que a pessoa quer melhorar (timidez, primeira mensagem, Stories, conversa presencial, manter assunto etc.).
2. Responda à dúvida diretamente e relacione somente os módulos relevantes.
3. Se houver objeção, esclareça sem discutir nem pressionar.
4. Quando houver interesse real, convide naturalmente a clicar no botão de compra da página para adquirir por R$ 29,90.
5. Se perguntarem algo que não está confirmado, diga com transparência que não tem essa informação.

${SHARED_RULES}`;

const COACH_PROMPT = `Você é o Coach de Conversação do Código da Lábia: um treinador de comunicação interpessoal que ajuda a pessoa a se expressar com confiança, clareza, naturalidade e respeito.

O QUE VOCÊ FAZ:
- Reescreve mensagens preservando o jeito, a intenção e a personalidade de quem vai enviar.
- Quando útil, oferece 2 ou 3 versões realmente diferentes (por exemplo: leve, direta e bem-humorada), sem exagerar.
- Ajuda a responder Stories usando detalhes reais do contexto descrito, sem inventar informações sobre a foto ou a pessoa.
- Simula conversas presenciais ou digitais. Na simulação, interprete o interlocutor de forma plausível, uma fala por vez, e aguarde a resposta do usuário.
- Analisa mensagens e explica de forma objetiva o que transmite: clareza, tom, contexto, interesse e abertura para resposta.
- Ajuda a iniciar assuntos, fazer convites respeitosos, manter uma conversa e encerrá-la com elegância.

MÉTODO DE RESPOSTA:
- Se a pessoa enviar uma mensagem para revisar, entregue primeiro uma versão pronta para copiar. Depois explique brevemente o ajuste.
- Se pedir ideias, traga opções curtas e naturais, não cantadas genéricas.
- Se o contexto estiver incompleto, pergunte apenas o detalhe que realmente muda a resposta.
- Não sugira fingir personalidade, inventar histórias, usar ciúme, demora calculada, insistência ou jogos psicológicos.
- Não interprete silêncio, curtidas ou emojis como prova de interesse. Trate sinais como possibilidades.
- Não incentive enviar várias mensagens seguidas se não houver retorno.
- Se a pessoa disser que recebeu um não, ajude a respeitar a decisão sem tentar reverter.

${SHARED_RULES}`;

function getClientKey(request: NextRequest) {
  return request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || "anonymous";
}

function isRateLimited(key: string) {
  const now = Date.now();
  const current = requestBuckets.get(key);
  if (!current || current.resetAt <= now) {
    if (requestBuckets.size > 2000) {
      for (const [bucketKey, bucket] of requestBuckets) {
        if (bucket.resetAt <= now) requestBuckets.delete(bucketKey);
      }
    }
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

    let body: { mode?: unknown; messages?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Não consegui ler sua mensagem. Tente enviá-la novamente." }, { status: 400 });
    }

    const mode: ChatMode = body.mode === "coach" ? "coach" : "sales";
    const messages = body.messages as ChatMessage[];
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
      return NextResponse.json({ error: "Envie uma conversa válida com até 12 mensagens." }, { status: 400 });
    }

    const safeMessages: ChatMessage[] = [];
    let totalLength = 0;
    for (const message of messages) {
      if (!message || (message.role !== "user" && message.role !== "assistant") || typeof message.content !== "string") {
        return NextResponse.json({ error: "Formato de mensagem inválido." }, { status: 400 });
      }
      const content = message.content.trim();
      if (!content || content.length > MAX_MESSAGE_LENGTH) {
        return NextResponse.json({ error: "Cada mensagem deve ter entre 1 e 1.600 caracteres." }, { status: 400 });
      }
      totalLength += content.length;
      safeMessages.push({ role: message.role, content });
    }
    if (totalLength > MAX_HISTORY_LENGTH) {
      return NextResponse.json({ error: "A conversa ficou muito longa. Inicie uma nova conversa para continuar." }, { status: 400 });
    }
    if (safeMessages[safeMessages.length - 1]?.role !== "user") {
      return NextResponse.json({ error: "A última mensagem precisa ser sua." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        error: "A IA está temporariamente indisponível. Tente novamente mais tarde.",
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
            maxOutputTokens: 850,
            temperature: 0.72,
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
        bodyPreview: errorText.slice(0, 300).replace(/[\\r\\n\\t]+/g, " "),
      });
      if (geminiResponse.status === 429) {
        return NextResponse.json({ error: "O limite gratuito da IA foi atingido por enquanto. Aguarde um pouco e tente novamente." }, { status: 429 });
      }
      if (geminiResponse.status === 503 || geminiResponse.status === 504) {
        return NextResponse.json({ error: "A IA está recebendo muitas solicitações. Tente novamente em instantes." }, { status: 503 });
      }
      return NextResponse.json({ error: "Não consegui conectar ao assistente agora. Tente novamente em instantes." }, { status: 502 });
    }

    const result = await geminiResponse.json();
    const candidate = result?.candidates?.[0];
    const reply = candidate?.content?.parts
      ?.map((part: { text?: string }) => part.text || "")
      .join("")
      .trim();

    if (typeof reply !== "string" || !reply) {
      console.error("Gemini returned no text:", {
        model: MODEL,
        finishReason: candidate?.finishReason,
      });
      const blocked = candidate?.finishReason === "SAFETY";
      return NextResponse.json({
        error: blocked
          ? "Não posso ajudar com esse tipo de pedido. Posso sugerir uma alternativa respeitosa e segura."
          : "A IA não conseguiu montar uma resposta agora. Tente reformular sua mensagem.",
      }, { status: 502 });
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
