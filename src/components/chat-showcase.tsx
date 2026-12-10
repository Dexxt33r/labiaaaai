"use client";

import { MessageCircle, ShieldCheck } from "lucide-react";

const instagram = [
  { side: "them", text: "Essa cafeteria é muito boa, principalmente o cappuccino ☕" },
  { side: "you", text: "O cappuccino ganhou minha atenção. O ambiente também parece ótimo." },
  { side: "them", text: "É bem aconchegante! Você conhece?" },
  { side: "you", text: "Ainda não. Se você topar, a gente podia conhecer juntos qualquer dia." },
  { side: "them", text: "Topo sim 😊" },
];
const whatsapp = [
  { side: "them", text: "Sábado parece que vai fazer um tempo bom.", time: "14:32" },
  { side: "you", text: "Também vi! Estava pensando em conhecer aquele café novo no centro.", time: "14:34" },
  { side: "them", text: "Ah, eu queria conhecer!", time: "14:35" },
  { side: "you", text: "Que tal sábado à tarde? Se ficar bom pra você, combinamos.", time: "14:36" },
  { side: "them", text: "Fechado! 😊", time: "14:38" },
];

export default function ChatShowcase() {
  return (
    <div className="chat-showcase">
      <div className="chat-showcase-head">
        <p>Conversas que parecem conversa de verdade.</p>
        <small>Simulações fictícias criadas para mostrar como o contexto pode ajudar a conversa a evoluir — não são prints ou depoimentos de clientes.</small>
      </div>
      <div className="chat-showcase-grid">
        <article className="chat-device instagram-device">
          <div className="device-top"><span className="device-camera" /><b>Instagram</b><span className="ig-glyph">◎</span></div>
          <div className="social-profile">
            <div className="social-avatar avatar-one">M</div>
            <div><b>marina.s</b><small>Ativa agora</small></div>
            <span className="social-pill">Direct</span>
          </div>
          <div className="social-chat">
            <div className="chat-date">HOJE · 16:42</div>
            {instagram.map((m,i)=><div key={i} className={"social-message "+m.side}>{m.text}</div>)}
          </div>
          <div className="device-input"><span>Mensagem...</span><b>➤</b></div>
          <div className="device-label"><span className="ig-glyph">◎</span> EXEMPLO DE DIRECT</div>
        </article>
        <article className="chat-device whatsapp-device">
          <div className="device-top"><span className="device-camera" /><b>WhatsApp</b><MessageCircle size={17}/></div>
          <div className="wa-profile">
            <div className="social-avatar avatar-two">A</div>
            <div><b>André</b><small>online</small></div>
            <span>⋮</span>
          </div>
          <div className="wa-chat">
            <div className="wa-encryption"><ShieldCheck size={12}/> As mensagens são protegidas com criptografia de ponta a ponta.</div>
            {whatsapp.map((m,i)=><div key={i} className={"wa-message "+m.side}><span>{m.text}</span><small>{m.time} {m.side==="you"?"✓✓":""}</small></div>)}
          </div>
          <div className="wa-input"><span>Mensagem</span><b>➤</b></div>
          <div className="device-label"><MessageCircle size={14}/> EXEMPLO DE WHATSAPP</div>
        </article>
      </div>
      <p className="chat-showcase-foot">A proposta não é decorar mensagens: é observar o contexto, demonstrar interesse e convidar sem pressionar. Um encontro só acontece quando existe vontade dos dois lados.</p>
    </div>
  );
}
