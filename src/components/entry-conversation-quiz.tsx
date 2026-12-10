"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, MessageCircle, Sparkles, X } from "lucide-react";
import { trackFunnelEvent } from "@/lib/analytics";

const questions = [
  {
    prompt: "Você já gastou dinheiro tentando impressionar uma garota… e percebeu que isso, sozinho, não criou conexão?",
    context: "Um encontro caro, presentes ou pagar tudo — mas a conversa e a sintonia não acompanharam.",
    yes: "Já passei por isso",
    no: "Não muito",
  },
  {
    prompt: "Já ficou olhando para a conversa sem saber o que responder?",
    context: "Você abre o teclado, escreve, apaga… e no fim manda qualquer coisa ou deixa para depois.",
    yes: "Isso acontece direto",
    no: "Raramente",
  },
  {
    prompt: "Já sentiu o papo morrer depois de um “oi, tudo bem?” ou de um elogio genérico?",
    context: "Você tenta continuar, recebe uma resposta curta e não sabe como encontrar outro assunto.",
    yes: "Sim, várias vezes",
    no: "Quase nunca",
  },
  {
    prompt: "Já ficou minutos pensando no que responder a um Story?",
    context: "Você queria puxar assunto sem parecer forçado, mas acabou só visualizando e seguindo a vida.",
    yes: "Já fiz isso",
    no: "Não é comum",
  },
  {
    prompt: "Pessoalmente, já travou justamente quando queria demonstrar interesse?",
    context: "Na festa, no bar, no trabalho ou em uma situação cotidiana: a vontade existe, mas as palavras não vêm.",
    yes: "Sim, fico nervoso",
    no: "Consigo me virar",
  },
];

const seenKey = "labia_quiz_seen_v2";

export default function EntryConversationQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [closed, setClosed] = useState(false);
  const [ready, setReady] = useState(false);
  const startedRef = useRef(false);
  const finished = step >= questions.length;
  const yesCount = answers.filter(Boolean).length;\n  const historyStart = Math.max(0, answers.length - 2);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(seenKey) === "1") setClosed(true);
    } catch {
      // Se o armazenamento estiver bloqueado, o quiz continua disponível.
    }
    setReady(true);

    const reopen = () => {
      setStep(0);
      setAnswers([]);
      setClosed(false);
      startedRef.current = false;
    };
    window.addEventListener("labia:open-quiz", reopen);
    return () => window.removeEventListener("labia:open-quiz", reopen);
  }, []);

  useEffect(() => {
    if (!ready || closed || finished || startedRef.current) return;
    startedRef.current = true;
    trackFunnelEvent("quiz_started", { source: "entry" });
  }, [ready, closed, finished]);

  const rememberSeen = () => {
    try { window.localStorage.setItem(seenKey, "1"); } catch { /* armazenamento opcional */ }
  };

  const closeQuiz = () => {
    if (!finished) trackFunnelEvent("quiz_dismissed", { step: step + 1, yes_count: yesCount });
    rememberSeen();
    setClosed(true);
  };

  const choose = (value: boolean) => {
    const nextAnswers = [...answers, value];
    const nextYesCount = nextAnswers.filter(Boolean).length;
    setAnswers(nextAnswers);
    trackFunnelEvent("quiz_answered", {
      step: step + 1,
      answer: value ? "yes" : "no",
      yes_count: nextYesCount,
    });
    if (step + 1 >= questions.length) {
      setStep(questions.length);
      rememberSeen();
      trackFunnelEvent("quiz_completed", { yes_count: nextYesCount, item_count: questions.length });
    } else {
      setStep(step + 1);
    }
  };

  const restart = () => {
    setStep(0);
    setAnswers([]);
    startedRef.current = false;
  };

  if (!ready || closed) return null;

  return (
    <div className="entry-quiz-backdrop" role="dialog" aria-modal="true" aria-labelledby="entry-quiz-title">
      <div className="entry-quiz">
        <div className="entry-quiz-top">
          <span className="entry-brand">LABIA<span>.</span>IA</span>
          <button className="entry-quiz-close" onClick={closeQuiz} aria-label="Fechar apresentação"><X size={19} /></button>
        </div>
        <div className="entry-quiz-content">
          <div className="entry-quiz-kicker"><span className="entry-live-dot" /> UMA CONVERSA RÁPIDA, SEM JULGAMENTO</div>
          {!finished ? (
            <>
              <div className="entry-quiz-heading">
                <h1 id="entry-quiz-title">Posso te fazer 5 perguntas rápidas?</h1>
                <p>Sem certo ou errado. É só para descobrir em quais situações você sente que poderia se comunicar melhor.</p>
              </div>
              <div className="entry-progress" aria-label={`Pergunta ${step + 1} de ${questions.length}`}>
                <span style={{ width: `${((step + 1) / questions.length) * 100}%` }} />
              </div>
              {answers.length > 0 && (
                <div className="entry-chat-history" aria-label="Respostas anteriores">
                  {answers.slice(-2).map((answer, index) => (
                    <div className="entry-history-line" key={answers.length - 2 + index}>
                      <span>{questions[historyStart + index]?.prompt}</span>
                      <b>{answer ? "Já passei por isso" : "Não muito"}</b>
                    </div>
                  ))}
                </div>
              )}
              <div className="entry-chat-window" aria-live="polite">
                <div className="entry-chat-avatar"><MessageCircle size={17} /></div>
                <div className="entry-chat-message">
                  <span className="entry-chat-name">LABIA.IA <small>assistente</small></span>
                  <p>{questions[step].prompt}</p>
                  <small className="entry-chat-context">{questions[step].context}</small>
                </div>
              </div>
              <div className="entry-answer-row">
                <button type="button" className="entry-answer entry-answer-primary" onClick={() => choose(true)}>{questions[step].yes}<ArrowRight size={16} /></button>
                <button type="button" className="entry-answer" onClick={() => choose(false)}>{questions[step].no}</button>
              </div>
              <div className="entry-quiz-footer">
                <span>PERGUNTA {step + 1} DE {questions.length}</span>
                <button type="button" onClick={closeQuiz}>Pular e conhecer o site</button>
              </div>
            </>
          ) : (
            <div className="entry-result">
              <div className="entry-result-icon"><Check size={24} /></div>
              <p className="entry-result-eyebrow">SEU RESULTADO</p>
              <h2 id="entry-quiz-title">
                {yesCount >= 4 ? "Você já viveu várias dessas situações." : yesCount >= 2 ? "Tem alguns pontos que dá para desenvolver." : "Você parece ter mais tranquilidade nessas situações."}
              </h2>
              <p className="entry-result-copy">
                Você marcou <strong>{yesCount} de {questions.length}</strong> situações. {yesCount >= 2
                  ? "O próximo passo não é decorar cantadas nem gastar mais para impressionar. É ampliar seu repertório, entender o contexto e conversar com mais naturalidade."
                  : "Mesmo quando a conversa flui, ter repertório ajuda a lidar com situações novas e a manter uma comunicação mais clara e recíproca."}
              </p>
              <div className="entry-result-summary">
                <span className="entry-result-count">{yesCount}<small>/{questions.length}</small></span>
                <span>situações com as quais você se identificou</span>
              </div>
              <a className="entry-result-cta" href="#oferta" data-track="offer" onClick={() => setClosed(true)}>Conhecer o Código da Lábia <ArrowRight size={17} /></a>
              <button type="button" className="entry-result-secondary" onClick={restart}>Refazer as perguntas</button>
              <p className="entry-ethical-note">Sem promessas mágicas. O objetivo é desenvolver sua comunicação, respeitando o interesse e o espaço da outra pessoa.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
