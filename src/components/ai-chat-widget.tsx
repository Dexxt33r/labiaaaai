"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Check, ChevronDown, MessageCircle, Send, Sparkles, X } from "lucide-react";

type ChatMode = "sales" | "coach";
type Message = { id: string; role: "user" | "assistant"; content: string };

const welcome: Record<ChatMode, string> = {
  sales: "Oi! 👋 Sou o assistente do Código da Lábia. Posso explicar o método, mostrar o que vem no pacote ou ajudar você a decidir se faz sentido para o seu momento. O que gostaria de saber?",
  coach: "Bora praticar? 💬 Me conte a situação ou a mensagem que você recebeu. Posso sugerir respostas naturais, simular uma conversa e explicar o raciocínio por trás de cada opção.",
};

const suggestions: Record<ChatMode, string[]> = {
  sales: ["O que vem no pacote?", "Como o método funciona?", "Serve para quem é tímido?"],
  coach: ["Me ajude a responder um Story", "Quero treinar uma conversa", "Revise uma mensagem minha"],
};

export default function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ChatMode>("sales");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  function switchMode(next: ChatMode) {
    if (next === mode) return;
    setMode(next);
    setMessages([]);
    setError("");
    setInput("");
  }

  async function sendMessage(text = input) {
    const content = text.trim();
    if (!content || loading || content.length > 1600) return;
    const nextMessages: Message[] = [
      ...messages,
      { id: crypto.randomUUID(), role: "user", content },
    ];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          messages: nextMessages.slice(-10).map(({ role, content: messageContent }) => ({
            role,
            content: messageContent,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível enviar sua mensagem.");
      setMessages((current) => [
        ...current,
        { id: crypto.randomUUID(), role: "assistant", content: data.reply },
      ]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Falha ao conectar com o assistente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={open ? "ai-chat-launcher is-open" : "ai-chat-launcher"}
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Fechar assistente de IA" : "Abrir assistente de IA"}
        aria-expanded={open}
      >
        {open ? <X size={22} /> : <MessageCircle size={23} />}
        {!open && <span className="ai-chat-launcher-ping" />}
      </button>

      {open && (
        <section className="ai-chat-panel" aria-label="Assistente do Código da Lábia">
          <header className="ai-chat-header">
            <div className="ai-chat-brand-icon"><Sparkles size={20} /></div>
            <div className="ai-chat-heading">
              <strong>LABIA<span>.</span>IA</strong>
              <small><i /> Assistente inteligente</small>
            </div>
            <button type="button" className="ai-chat-minimize" onClick={() => setOpen(false)} aria-label="Minimizar chat">
              <ChevronDown size={19} />
            </button>
          </header>

          <div className="ai-chat-mode" role="tablist" aria-label="Modo do assistente">
            <button type="button" role="tab" aria-selected={mode === "sales"} className={mode === "sales" ? "active" : ""} onClick={() => switchMode("sales")}>
              <MessageCircle size={14} /> Conhecer o método
            </button>
            <button type="button" role="tab" aria-selected={mode === "coach"} className={mode === "coach" ? "active" : ""} onClick={() => switchMode("coach")}>
              <Bot size={14} /> Treinar conversa
            </button>
          </div>

          <div className="ai-chat-messages" aria-live="polite" aria-relevant="additions text">
            <div className="ai-chat-intro"><span>HOJE</span><small>Conversa privada nesta sessão</small></div>
            <div className="ai-chat-message assistant">
              <div className="ai-chat-avatar"><Sparkles size={14} /></div>
              <div className="ai-chat-bubble">{welcome[mode]}</div>
            </div>
            {messages.map((message) => (
              <div className={`ai-chat-message ${message.role}`} key={message.id}>
                {message.role === "assistant" && <div className="ai-chat-avatar"><Sparkles size={14} /></div>}
                <div className="ai-chat-bubble">{message.content}</div>
              </div>
            ))}
            {loading && (
              <div className="ai-chat-message assistant">
                <div className="ai-chat-avatar"><Sparkles size={14} /></div>
                <div className="ai-chat-bubble ai-chat-typing"><i /><i /><i /><span>Preparando resposta</span></div>
              </div>
            )}
            {error && <div className="ai-chat-error">{error}<button type="button" onClick={() => sendMessage(messages[messages.length - 1]?.content || "")}>Tentar novamente</button></div>}
            {messages.length === 0 && !loading && (
              <div className="ai-chat-suggestions">
                {suggestions[mode].map((suggestion) => (
                  <button type="button" key={suggestion} onClick={() => sendMessage(suggestion)}>{suggestion}<span>↗</span></button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form className="ai-chat-form" onSubmit={(event) => { event.preventDefault(); void sendMessage(); }}>
            <div className="ai-chat-input-wrap">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={mode === "coach" ? "Conte a situação ou escreva a mensagem..." : "Escreva sua dúvida..."}
                aria-label="Sua mensagem"
                maxLength={1600}
                disabled={loading}
              />
              <span>{input.length}/1600</span>
            </div>
            <button type="submit" disabled={loading || !input.trim()} aria-label="Enviar mensagem"><Send size={17} /></button>
          </form>
          <footer className="ai-chat-foot"><Check size={12} /> Respostas geradas por IA. Use com respeito e bom senso.</footer>
        </section>
      )}
    </>
  );
}
