"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Eye, MessageCircle, Sparkles, Target } from "lucide-react";

const examples = [
  {
    id: "story",
    label: "Responder um Story",
    context: "Ela postou uma foto em uma cafeteria.",
    weak: "Linda â¤ï¸",
    better: "Esse lugar parece muito bom. Vale a visita ou Ã© mais bonito na foto?",
    why: "A resposta parte de algo que ela compartilhou, abre espaÃ§o para uma troca e nÃ£o exige que ela corresponda ao flerte.",
  },
  {
    id: "message",
    label: "A conversa esfriou",
    context: "As respostas ficaram curtas e o papo perdeu ritmo.",
    weak: "Oi, sumiu? Fiz alguma coisa?",
    better: "Mudando de assunto: vocÃª comentou daquele show outro dia. Foi tÃ£o bom quanto esperava?",
    why: "Retoma um assunto real sem cobranÃ§a. Se a pessoa continuar sem engajar, dÃª espaÃ§o em vez de insistir.",
  },
  {
    id: "invite",
    label: "Fazer um convite",
    context: "VocÃªs jÃ¡ conversaram algumas vezes e o clima Ã© confortÃ¡vel.",
    weak: "Qualquer dia a gente podia sair, nÃ©?",
    better: "Curti conversar com vocÃª. Topa tomar um cafÃ© comigo esta semana? Se nÃ£o for sua vibe, tudo bem.",
    why: "Demonstra intenÃ§Ã£o com clareza e deixa a outra pessoa livre para aceitar ou recusar.",
  },
];

const gazeTips = [
  { id: "face", label: "Rosto", title: "Olhar presente, sem encarar", text: "Mantenha contato visual confortÃ¡vel enquanto escuta. Desvie naturalmente de vez em quando; nÃ£o transforme o olhar em disputa." },
  { id: "triangle", label: "Olhar natural", title: "AlternÃ¢ncia leve", text: "Alterne o foco entre os olhos e o rosto de forma espontÃ¢nea. O mais importante Ã© parecer atento, nÃ£o seguir uma regra mecÃ¢nica." },
  { id: "space", label: "EspaÃ§o", title: "Respeite a distÃ¢ncia", text: "Observe o conforto da outra pessoa e o contexto. Se ela recuar ou demonstrar desconforto, aumente o espaÃ§o e reduza a intensidade." },
];

export default function ConversationLab() {
  const [active, setActive] = useState("story");
  const [gaze, setGaze] = useState("face");
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const example = examples.find((item) => item.id === active) ?? examples[0];
  const gazeTip = gazeTips.find((item) => item.id === gaze) ?? gazeTips[0];
  const feedback = useMemo(() => {
    const value = draft.trim();
    if (!value) return "Escreva uma mensagem para receber uma orientaÃ§Ã£o demonstrativa.";
    if (value.length < 12) return "Sua mensagem estÃ¡ bem curta. Experimente incluir um detalhe do contexto para a conversa ter um ponto de partida.";
    if (/(responde|sumiu|fiz alguma coisa)/i.test(value)) return "AtenÃ§Ã£o ao tom: cobranÃ§as podem gerar pressÃ£o. Tente demonstrar interesse sem exigir uma resposta.";
    if ((value.match(/\?/g) ?? []).length > 2) return "HÃ¡ vÃ¡rias perguntas de uma vez. Escolha uma pergunta aberta e compartilhe tambÃ©m algo seu.";
    return "Boa base. Confira se a mensagem combina com o contexto, soa como vocÃª e deixa espaÃ§o para a outra pessoa responder no prÃ³prio ritmo.";
  }, [draft]);

  async function copyExample() {
    try {
      await navigator.clipboard.writeText(example.better);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="conversation-lab">
      <div className="lab-intro">
        <div className="lab-kicker"><Sparkles size={15} /> LABORATÃ“RIO DE CONVERSA</div>
        <h3>Veja a diferenÃ§a entre <span>mandar qualquer coisa</span> e conversar com intenÃ§Ã£o.</h3>
        <p>Uma prÃ©via prÃ¡tica do tipo de raciocÃ­nio que vocÃª aprende a desenvolver com o mÃ©todo e o treinador de IA.</p>
      </div>
      <div className="lab-grid">
        <div className="lab-chat">
          <div className="lab-panel-top"><span className="online-dot" /> SIMULADOR DE SITUAÃ‡Ã•ES <span>EXEMPLO</span></div>
          <div className="lab-tabs">
            {examples.map((item) => (
              <button type="button" key={item.id} className={active === item.id ? "lab-tab active" : "lab-tab"} onClick={() => setActive(item.id)}>{item.label}</button>
            ))}
          </div>
          <div className="chat-scene">
            <div className="chat-context"><span>CONTEXTO</span><p>{example.context}</p></div>
            <div className="chat-bubble theirs">{example.id === "story" ? "â˜• Uma pausa para recarregar." : example.id === "message" ? "Hahaha, sim" : "TambÃ©m gosto de conversar com vocÃª."}</div>
            <div className="chat-caption">RESPOSTA AUTOMÃTICA / GENÃ‰RICA</div>
            <div className="chat-bubble weak">{example.weak}</div>
            <div className="chat-caption accent-caption">UMA ALTERNATIVA COM CONTEXTO</div>
            <div className="chat-bubble strong-bubble">{example.better}</div>
            <p className="lab-why"><Check size={16} /> {example.why}</p>
          </div>
          <button type="button" className="lab-copy" onClick={copyExample}><Copy size={15} /> {copied ? "Copiado" : "Copiar exemplo"}</button>
        </div>
        <div className="lab-coach">
          <div className="coach-icon"><MessageCircle size={21} /></div>
          <p className="coach-label">TREINO DE RESPOSTA</p>
          <h4>Como vocÃª responderia?</h4>
          <p className="coach-desc">Escreva uma ideia sua. O painel dÃ¡ uma orientaÃ§Ã£o bÃ¡sica local â€” nÃ£o Ã© uma resposta gerada por IA.</p>
          <textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Digite sua mensagem aqui..." rows={4} maxLength={500} />
          <div className="coach-feedback"><Sparkles size={16} /><p>{feedback}</p></div>
          <span className="coach-footnote">Para treinos completos e feedback personalizado, o pacote inclui o prompt Treinador de Conversas com IA.</span>
        </div>
      </div>
      <div className="presence-lab">
        <div className="presence-copy">
          <div className="lab-kicker"><Eye size={15} /> PRESENÃ‡A NA PRÃTICA</div>
          <h3>Postura, olhar e <span>linguagem corporal.</span></h3>
          <p>Uma projeÃ§Ã£o visual para entender como demonstrar atenÃ§Ã£o sem encarar, invadir espaÃ§o ou tentar controlar a reaÃ§Ã£o de alguÃ©m.</p>
          <div className="gaze-options">
            {gazeTips.map((item) => <button type="button" key={item.id} className={gaze === item.id ? "gaze-option selected" : "gaze-option"} onClick={() => setGaze(item.id)}>{item.label}</button>)}
          </div>
          <div className="gaze-detail"><Target size={17} /><div><b>{gazeTip.title}</b><p>{gazeTip.text}</p></div></div>
        </div>
        <div className="presence-stage" aria-label="IlustraÃ§Ã£o tridimensional de uma pessoa em postura de conversa">
          <div className="stage-grid" />
          <div className="stage-ring ring-one" />
          <div className="stage-ring ring-two" />
          <div className="person-3d">
            <div className="person-head"><span className="eye eye-left" /><span className="eye eye-right" /><span className="nose" /></div>
            <div className="person-neck" />
            <div className="person-body"><span className="shirt-line" /></div>
          </div>
          <div className={"gaze-marker marker-" + gaze}><span /></div>
          <div className="stage-caption"><span>PROJEÇÃO 3D CONCEITUAL</span><b>Presença e performance</b></div>
        </div>
      </div>
    </div>
  );
}

