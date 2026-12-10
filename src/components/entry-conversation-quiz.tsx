"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, MessageCircle, Sparkles, X } from "lucide-react";

const questions = [
  {
    prompt: "Você já gastou dinheiro tentando impressionar uma garota… e no fim percebeu que isso não aproximou vocês?",
    context: "Um encontro caro, presentes, pagar tudo — e mesmo assim a conexão não aconteceu.",
    yes: "Já passei por isso",
    no: "Não muito",
  },
  {
    prompt: "Já ficou olhando para a conversa sem saber o que responder?",
    context: "Você lê a mensagem, abre o teclado, apaga tudo… e acaba respondendo qualquer coisa.",
    yes: "Direto acontece",
    no: "Raramente",
  },
  {
    prompt: "Já sentiu a conversa morrer depois de um “oi, tudo bem?” ou de um elogio genérico?",
    context: "Você tenta puxar assunto, mas recebe uma resposta curta e não sabe como continuar.",
    yes: "Sim, várias vezes",
    no: "Não é comum",
  },
  {
    prompt: "Já demorou um tempão para responder um Story porque queria mandar algo perfeito?",
    context: "Enquanto você pensa demais, a oportunidade de começar uma conversa passa.",
    yes: "Já fiz isso",
    no: "Quase nunca",
  },
  {
    prompt: "Pessoalmente, já travou justamente quando queria demonstrar interesse?",
    context: "Na festa, no bar, na academia ou em qualquer situação do dia a dia.",
    yes: "Sim, fico nervoso",
    no: "Me viro bem",
  },
];

export default function EntryConversationQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [closed, setClosed] = useState(false);
  const finished = step >= questions.length;
  const yesCount = useMemo(() => answers.filter(Boolean).length, [answers]);

  if (closed) return null;

  const choose = (value: boolean) => {
    setAnswers((current) => [...current, value]);
    setStep((current) => current + 1);
  };

  const restart = () => {
    setStep(0);
    setAnswers([]);
  };

  return (
    <div className="entry-quiz-backdrop" role="dialog" aria-modal="true" aria-labelledby="entry-quiz-title">
      <div className="entry-quiz">
        <div className="entry-quiz-top">
          <LinkBrand />
          <button className="entry-quiz-close" onClick={() => setClosed(true)} aria-label="Fechar apresentação"><X size={19} /></button>
        </div>
        <div className="entry-quiz-content">
          <div className="entry-quiz-kicker"><span className="entry-live-dot" /> UMA CONVERSA RÁPIDA, SEM JULGAMENTO</div>
          {!finished ? (
            <>
              <div className="entry-quiz-heading">
                <h1 id="entry-quiz-title">Deixa eu te perguntar uma coisa…</h1>
                <p>Talvez o Código da Lábia seja exatamente o que você está procurando.</p>
              </div>
              <div className="entry-progress" aria-label={`Pergunta ${step + 1} de ${questions.length}`}>
                <span style={{ width: `${(step / questions.length) * 100}%` }} />
              </div>
              <div className="entry-chat-window">
                <div className="entry-chat-avatar"><Sparkles size={17} /></div>
                <div className="entry-chat-message">
                  <span className="entry-chat-name">LABIA.IA <small>assistente</small></span>
                  <p>{questions[step].prompt}</p>
                  <small className="entry-chat-context">{questions[step].context}</small>
                </div>
              </div>
              <div className="entry-answer-row">
                <button className="entry-answer entry-answer-primary" onClick={() => choose(true)}>{questions[step].yes}<ArrowRight size={16} /></button>
                <button className="entry-answer" onClick={() => choose(false)}>{questions[step].no}</button>
              </div>
              <div className="entry-quiz-footer">
                <span>PERGUNTA {step + 1} DE {questions.length}</span>
                <button onClick={() => setClosed(true)}>Pular e conhecer o site</button>
              </div>
            </>
          ) : (
            <div className="entry-result">
              <div className="entry-result-icon"><Check size={24} /></div>
              <p className="entry-result-eyebrow">SUAS RESPOSTAS</p>
              <h2 id="entry-quiz-title">{yesCount >= 3 ? "Então essa conversa é pra você." : "Ainda vale desenvolver seu repertório."}</h2>
              <p className="entry-result-copy">
                {yesCount === 0
                  ? "Talvez você já tenha mais tranquilidade nessas situações. O método também pode ajudar a refinar sua comunicação e manter conversas mais naturais."
                  : `Você se identificou com ${yesCount} de ${questions.length} situações. Não é sobre gastar mais, decorar cantadas ou virar outra pessoa. É sobre saber se comunicar com mais clareza e confiança.`}
              </p>
              <div className="entry-result-summary">
                <span className="entry-result-count">{yesCount}<small>/{questions.length}</small></span>
                <span>situações que você já viveu ou reconheceu</span>
              </div>
              <a className="entry-result-cta" href="#oferta" onClick={() => setClosed(true)}>Quero conhecer o Código da Lábia <ArrowRight size={17} /></a>
              <button className="entry-result-secondary" onClick={restart}>Refazer as perguntas</button>
              <p className="entry-ethical-note">Sem promessas mágicas. O objetivo é melhorar sua comunicação, respeitando o interesse e o espaço da outra pessoa.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LinkBrand() {
  return <span className="entry-brand">LABIA<span>.</span>IA</span>;
}
