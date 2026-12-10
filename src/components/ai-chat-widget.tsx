"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Check, ChevronDown, MessageCircle, RotateCcw, Send, Sparkles, Trash2, X } from "lucide-react";

type ChatMode = "sales" | "coach";
type Message = { id: string; role: "user" | "assistant"; content: string };

const welcome: Record<ChatMode, string> = {
  sales: "Oi! 👋 Sou o assistente do Código da Lábia. Posso explicar o que vem no pacote, como funciona e para quem ele faz sentido. O que você quer saber?",
  coach: "Bora praticar? 💬 Conte a situação ou cole uma mensagem (oculte nomes e dados pessoais). Vou ajudar você a responder com naturalidade e respeito.",
};

const suggestions: Record<ChatMode, string[]> = {
  sales: ["O que vem no pacote?", "Serve para quem é tímido?", "Como recebo meu acesso?"],
  coach: ["Me ajude a responder um Story", "Treine uma conversa comigo", "Revise uma mensagem minha"],
};

export default function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ChatMode>("sales");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastUserMessage = [...messages].reverse().find((message) => message.role === "user");

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, error, open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function switchMode(next: ChatMode) {
    if (next === mode || loading) return;
    setMode(next);
    setMessages([]);
    setError("");
    setInput("");
  }

  function clearConversation() {
    if (loading) return;
    setMessages([]);
    setError("");
    setInput("");
  }

  async function requestReply(history: Message[]) {
    setError("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          messages: history.slice(-10).map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Não foi possível enviar sua mensagem.");
      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("A IA não retornou uma resposta. Tente novamente.");
      }
      setMessages((current) => [...current, { id: crypto.randomUUID(), role: "assistant", content: data.reply.trim() }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Falha ao conectar com o assistente.");
    } finally {
      setLoading(false);
    }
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
    await requestReply(nextMessages);
  }

  function retryLastMessage() {
    if (loading || !lastUserMessage) return;
    const lastUserIndex = messages.findIndex((message) => message.id === lastUserMessage.id);
    const historyBeforeReply = messages.slice(0, lastUserIndex + 1);
    setMessages(historyBeforeReply);
    void requestReply(historyBeforeReply);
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
        <section className="ai-chat-panel" aria-label="Assistente do Código da Lábia" aria-busy={loading}>
          <header className="ai-chat-header">
            <div className="ai-chat-brand-icon"><Sparkles size={20} /></div>
            <div className="ai-chat-heading">
              <strong>LABIA<span>.</span>IA</strong>
              <small><i /> Assistente inteligente</small>
            </div>
            <button type="button" className="ai-chat-clear" onClick={clearConversation} disabled={loading || messages.length === 0} aria-label="Limpar conversa" title="Nova conversa">
              <Trash2 size={16} />
            </button>
            <button type="button" className="ai-chat-minimize" onClick={() => setOpen(false)} aria-label="Minimizar chat">
              <ChevronDown size={19} />
            </button>
          </header>

          <div className="ai-chat-mode" role="tablist" aria-label="Modo do assistente">
            <button type="button" role="tab" aria-selected={mode === "sales"} className={mode === "sales" ? "active" : ""} onClick={() => switchMode("sales")} disabled={loading}>
              <MessageCircle size={14} /> Conhecer o método
            </button>
            <button type="button" role="tab" aria-selected={mode === "coach"} className={mode === "coach" ? "active" : ""} onClick={() => switchMode("coach")} disabled={loading}>
              <Bot size={14} /> Treinar conversa
            </button>
          </div>

          <div className="ai-chat-messages" aria-live="polite" aria-relevant="additions text">
            <div className="ai-chat-intro"><span>LABIA.IA</span><small>Conversa privada nesta sessão</small></div>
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
            {error && (
              <div className="ai-chat-error" role="alert">
                <span>{error}</span>
                <button type="button" onClick={retryLastMessage} disabled={loading || !lastUserMessage}><RotateCcw size={12} /> Tentar novamente</button>
              </div>
            )}
            {messages.length === 0 && !loading && (
              <div className="ai-chat-suggestions">
                {suggestions[mode].map((suggestion) => (
                  <button type="button" key={suggestion} onClick={() => void sendMessage(suggestion)}>{suggestion}<span>↗</span></button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form className="ai-chat-form" onSubmit={(event) => { event.preventDefault(); void sendMessage(); }}>
            <div className="ai-chat-input-wrap">
              <input
                ref={inputRef}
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
          <footer className="ai-chat-foot"><Check size={12} /> IA de apoio. Evite compartilhar dados pessoais.</footer>
        </section>
      )}
    </>
  );
}
