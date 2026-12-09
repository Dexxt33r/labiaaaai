import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import LeadForm from "@/components/lead-form";
import HeroVisual from "@/components/hero-visual";

const painPoints = [
  "VocÃª pensa no que falar, mas a hora passa e a conversa morre.",
  "No Instagram, responde o bÃ¡sico e nÃ£o sabe como puxar assunto.",
  "Quando conhece alguÃ©m interessante, trava ou acaba forÃ§ando demais.",
  "Sente que sua personalidade Ã© boa â€” mas na hora H ela nÃ£o aparece.",
];

const shifts = [
  {
    bad: "Ficar caÃ§ando a frase perfeita",
    good: "Saber entrar numa conversa com naturalidade",
  },
  {
    bad: "Falar demais para preencher o silÃªncio",
    good: "Ter presenÃ§a e deixar a troca respirar",
  },
  {
    bad: "Responder no automÃ¡tico no digital",
    good: "Criar mensagens que geram curiosidade de verdade",
  },
  {
    bad: "Tentar impressionar o tempo todo",
    good: "Conectar com leveza, respeito e intenÃ§Ã£o",
  },
];

const modules = [
  {
    n: "01",
    title: "Mentalidade & PresenÃ§a",
    desc: "A base de tudo: postura, linguagem corporal e seguranÃ§a para chegar sem precisar provar nada.",
    tags: ["PresenÃ§a", "Postura", "ConfianÃ§a"],
  },
  {
    n: "02",
    title: "Abordagem presencial",
    desc: "Como puxar assunto no cotidiano, em festas e na academia com naturalidade e leitura de contexto.",
    tags: ["Primeiro contato", "Leitura do ambiente", "Timing"],
  },
  {
    n: "03",
    title: "Jogo digital",
    desc: "Conversas no Instagram, respostas criativas em Stories e como avanÃ§ar para o WhatsApp sem pressÃ£o.",
    tags: ["Instagram", "Stories", "WhatsApp"],
  },
  {
    n: "04",
    title: "A arte da lÃ¡bia",
    desc: "Humor, curiosidade, escuta e ritmo para manter conversas vivas e criar conexÃ£o de verdade.",
    tags: ["Humor", "Ritmo", "ConexÃ£o"],
  },
];

const faqs = [
  [
    "Preciso ser extrovertido para aplicar?",
    "NÃ£o. O mÃ©todo trabalha presenÃ§a e comunicaÃ§Ã£o prÃ¡tica, respeitando o seu jeito. VocÃª nÃ£o precisa virar outra pessoa.",
  ],
  [
    "Funciona para conversas presenciais e online?",
    "Sim. O conteÃºdo aborda situaÃ§Ãµes do dia a dia, festas, academia, Instagram e WhatsApp.",
  ],
  [
    "Isso ensina cantadas prontas?",
    "NÃ£o. A proposta Ã© desenvolver repertÃ³rio, leitura social e espontaneidade â€” nÃ£o decorar frases ou manipular alguÃ©m.",
  ],
  [
    "Como recebo o material?",
    "ApÃ³s a confirmaÃ§Ã£o do pagamento, vocÃª recebe as instruÃ§Ãµes de acesso no canal informado no checkout.",
  ],
  [
    "E se eu nÃ£o gostar?",
    "VocÃª tem 7 dias para solicitar o reembolso, conforme as condiÃ§Ãµes apresentadas no checkout.",
  ],
];

function FAQ() {
  return (
    <div className="faq-list">
      {faqs.map(([q, a]) => (
        <details className="faq" key={q}>
          <summary>
            <span>{q}</span>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <nav className="nav wrap" aria-label="Principal">
        <Link href="#" className="brand">
          LABIA<span>.</span>IA
        </Link>
        <div className="nav-links">
          <a href="#metodo">O mÃ©todo</a>
          <a href="#conteudo">ConteÃºdo</a>
          <a href="#oferta">Acesso</a>
        </div>
        <a className="nav-cta" href="#captura">
          Quero evoluir <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </nav>

      <section className="hero wrap">
        <div className="hero-copy">
          <p className="hero-tag">
            <span className="pulse" aria-hidden="true" />
            ComunicaÃ§Ã£o Ã© habilidade. DÃ¡ pra treinar.
          </p>
          <h1>
            Menos roteiro.
            <br />
            <span className="accent">Mais presenÃ§a.</span>
            <br />
            Converse com confianÃ§a.
          </h1>
          <p className="hero-sub">
            O <strong>CÃ³digo da LÃ¡bia</strong> Ã© um guia prÃ¡tico para vocÃª puxar
            assunto, manter conversas interessantes e criar conexÃµes naturais â€”
            pessoalmente e no digital, sem personagem e sem frases decoradas.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#oferta">
              Quero conhecer o mÃ©todo{" "}
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a className="btn btn-ghost" href="#metodo">
              Ver como funciona
            </a>
          </div>
          <div className="hero-proof">
            <span>
              <ShieldCheck size={15} aria-hidden="true" /> Acesso digital
            </span>
            <span>
              <MessageCircle size={15} aria-hidden="true" /> Presencial + online
            </span>
            <span>
              <Check size={15} aria-hidden="true" /> 7 dias de garantia
            </span>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <HeroVisual />
          <div className="visual-badge">
            <span className="visual-badge-dot" />
            PresenÃ§a em movimento
          </div>
        </div>

        <a className="scroll-hint" href="#metodo">
          <ArrowDown size={15} aria-hidden="true" /> Role para ver o mÃ©todo
        </a>
      </section>

      <section className="ticker" aria-hidden="true">
        <div className="ticker-track">
          <span>COMUNICAÃ‡ÃƒO</span>
          <b>âœ¦</b>
          <span>PRESENÃ‡A</span>
          <b>âœ¦</b>
          <span>CONEXÃƒO</span>
          <b>âœ¦</b>
          <span>CONFIANÃ‡A</span>
          <b>âœ¦</b>
          <span>LEVEZA</span>
          <b>âœ¦</b>
          <span>COMUNICAÃ‡ÃƒO</span>
          <b>âœ¦</b>
          <span>PRESENÃ‡A</span>
          <b>âœ¦</b>
          <span>CONEXÃƒO</span>
          <b>âœ¦</b>
          <span>CONFIANÃ‡A</span>
          <b>âœ¦</b>
          <span>LEVEZA</span>
          <b>âœ¦</b>
        </div>
      </section>

      <section className="section wrap" id="metodo">
        <div className="section-head">
          <p className="section-label">Por que vocÃª trava</p>
          <h2>
            NÃ£o Ã© falta de personalidade.
            <br />
            <span className="accent">Ã‰ falta de repertÃ³rio.</span>
          </h2>
          <p className="section-lead">
            A maioria das pessoas nÃ£o trava porque Ã© â€œsem graÃ§aâ€. Trava porque
            nunca aprendeu a conduzir uma conversa com calma, intenÃ§Ã£o e
            leitura social.
          </p>
        </div>

        <div className="pain-grid">
          {painPoints.map((item) => (
            <article className="pain-card" key={item}>
              <span className="pain-mark" aria-hidden="true">
                <X size={14} />
              </span>
              <p>{item}</p>
            </article>
          ))}
        </div>

        <div className="shift-block">
          <div className="shift-intro">
            <p className="shift-title">A virada de chave</p>
            <p className="shift-text">
              LÃ¡bia nÃ£o Ã© decorar fala. Ã‰ saber ler o momento, demonstrar
              interesse genuÃ­no e sustentar uma troca sem parecer forÃ§ado.
            </p>
          </div>
          <div className="shift-list">
            {shifts.map((s) => (
              <div className="shift-row" key={s.good}>
                <div className="shift-bad">
                  <span className="shift-icon bad" aria-hidden="true">
                    <X size={14} />
                  </span>
                  <span>{s.bad}</span>
                </div>
                <div className="shift-good">
                  <span className="shift-icon good" aria-hidden="true">
                    <Check size={14} />
                  </span>
                  <span>{s.good}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-dark" id="conteudo">
        <div className="wrap">
          <div className="section-head section-head-row">
            <div>
              <p className="section-label">O que vocÃª vai desenvolver</p>
              <h2>
                Um repertÃ³rio que
                <br />
                <span className="accent">vai alÃ©m do improviso.</span>
              </h2>
            </div>
            <p className="section-lead">
              Quatro pilares prÃ¡ticos para aplicar no seu ritmo â€” em conversas
              do dia a dia, encontros e mensagens.
            </p>
          </div>

          <div className="module-list">
            {modules.map((m) => (
              <article className="module" key={m.n}>
                <span className="module-n">{m.n}</span>
                <div className="module-main">
                  <h3>{m.title}</h3>
                  <p>{m.desc}</p>
                  <div className="tags">
                    {m.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                </div>
                <ArrowUpRight
                  className="module-arrow"
                  aria-hidden="true"
                  size={20}
                />
              </article>
            ))}
          </div>

          <div className="mid-cta">
            <p>Quer parar de improvisar no escuro?</p>
            <a className="btn btn-primary" href="#oferta">
              Quero o CÃ³digo da LÃ¡bia{" "}
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="section wrap included">
        <div className="included-grid">
          <div className="included-copy">
            <p className="section-label">O que vocÃª recebe</p>
            <h2>
              Conhecimento que
              <br />
              <span className="accent">vira atitude.</span>
            </h2>
            <p className="body-copy">
              Um material direto ao ponto, pensado para consultar, praticar e
              aplicar. Sem enrolaÃ§Ã£o, sem teoria vazia.
            </p>
            <ul className="included-list">
              <li>
                <Check size={16} aria-hidden="true" />
                <span>
                  <strong>E-book CÃ³digo da LÃ¡bia</strong> â€” guia prÃ¡tico com os
                  4 pilares
                </span>
              </li>
              <li>
                <Check size={16} aria-hidden="true" />
                <span>
                  <strong>Caderno de prÃ¡tica de 30 dias</strong> â€” exercÃ­cios diÃ¡rios e autoavaliaÃ§Ã£o
                </span>
              </li>
              <li>
                <Check size={16} aria-hidden="true" />
                <span>
                  <strong>Caderno de situaÃ§Ãµes + simulador com IA</strong> â€” exemplos comentados e treino guiado
                </span>
              </li>
            </ul>
          </div>

          <div className="product-stack">
            <div className="book" aria-label="E-book CÃ³digo da LÃ¡bia">
              <div className="book-top">
                LABIA.IA <span>GUIA PRÃTICO / VOL. 01</span>
              </div>
              <div className="book-title">
                CÃ“DIGO
                <br />
                <span className="accent">DA LÃBIA</span>
              </div>
              <div className="book-bottom">PRESENÃ‡A. CONVERSA. CONEXÃƒO.</div>
              <div className="book-mark">L.</div>
            </div>
            <div className="included-note">
              <MessageCircle size={18} aria-hidden="true" />
              <div>
                <b>Feito para aplicar</b>
                <span>Leia, pratique e leve para conversas reais.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="offer-section" id="oferta">
        <div className="wrap offer-grid">
          <div className="offer-copy">
            <p className="section-label">Seu prÃ³ximo passo</p>
            <h2>
              Chega de travar
              <br />
              na hora de <span className="accent">conversar.</span>
            </h2>
            <p>
              Comece a desenvolver uma comunicaÃ§Ã£o mais segura, leve e
              interessante â€” do jeito que faz sentido para vocÃª.
            </p>
            <div className="offer-checks">
              <span>
                <Check size={16} aria-hidden="true" /> Acesso digital apÃ³s confirmaÃ§Ã£o do PIX
              </span>
              <span>
                <Check size={16} aria-hidden="true" /> 4 materiais digitais + prompt de IA
              </span>
              <span>
                <Check size={16} aria-hidden="true" /> Leitura prÃ¡tica, sem
                enrolaÃ§Ã£o
              </span>
              <span>
                <Check size={16} aria-hidden="true" /> 7 dias para exercer o direito de arrependimento
              </span>
            </div>
          </div>

          <div className="price-card">
            <div className="price-top">
              <span>ACESSO COMPLETO</span>
              <span className="price-tag">OFERTA DE LANÃ‡AMENTO</span>
            </div>
            <div className="price-old">PreÃ§o especial de lanÃ§amento</div>
            <div className="price" aria-label="29 reais e 90 centavos">
              <small>R$</small> 29<sup>,90</sup>
            </div>
            <p className="price-caption">Pagamento Ãºnico â€¢ acesso digital</p>
            <a className="btn btn-primary full" href="#captura">
              Quero meu acesso <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <p className="price-safe">PIX processado pela PurinCash</p>
            <div className="guarantee">
              <ShieldCheck size={22} aria-hidden="true" />
              <div>
                <b>7 dias para avaliar</b>
                <span>
                  VocÃª pode exercer o direito de arrependimento no prazo legal de 7 dias, conforme as condiÃ§Ãµes aplicÃ¡veis Ã  compra.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section wrap capture" id="captura">
        <div className="capture-grid">
          <div>
            <p className="section-label">Receba as informaÃ§Ãµes</p>
            <h2>
              Seu prÃ³ximo papo
              <br />
              comeÃ§a <span className="accent">aqui.</span>
            </h2>
            <p className="body-copy">
              Preencha seus dados, gere seu PIX pela PurinCash e receba o pacote digital automaticamente apÃ³s a confirmaÃ§Ã£o do pagamento.
            </p>
            <div className="privacy">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>
                Seus dados sÃ£o usados apenas para contato sobre o produto. Sem
                spam.
              </span>
            </div>
          </div>
          <LeadForm />
        </div>
      </section>

      <section className="section wrap faq-section">
        <div className="faq-grid">
          <div className="faq-head">
            <p className="section-label">DÃºvidas frequentes</p>
            <h2>
              Antes de
              <br />
              <span className="accent">comeÃ§ar.</span>
            </h2>
          </div>
          <FAQ />
        </div>
      </section>

      <footer className="footer">
        <div className="wrap footer-inner">
          <Link href="#" className="brand">
            LABIA<span>.</span>IA
          </Link>
          <p className="footer-tag">
            ComunicaÃ§Ã£o Ã© prÃ¡tica. PresenÃ§a Ã© escolha.
          </p>
          <small>Â© 2026 Labia.IA. Todos os direitos reservados.</small>
        </div>
        <div className="wrap disclaimer">
          ConteÃºdo educativo. Resultados variam de pessoa para pessoa. RelaÃ§Ãµes
          saudÃ¡veis dependem de respeito, consentimento e reciprocidade.
        </div>
      </footer>
    </main>
  );
}



