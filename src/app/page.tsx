import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronDown,
  MessageCircle,
  Eye,
  Sparkles,
  ShieldCheck,
  X,
} from "lucide-react";
import LeadForm from "@/components/lead-form";
import HeroVisual from "@/components/hero-visual";
import ConversationLab from "@/components/conversation-lab";
import ChatShowcase from "@/components/chat-showcase";
import EntryConversationQuiz from "@/components/entry-conversation-quiz";
import ProductPreview from "@/components/product-preview";
import FunnelTracker from "@/components/funnel-tracker";
import AiChatWidget from "@/components/ai-chat-widget";

const painPoints = [
  "Você pensa no que falar, mas a hora passa e a conversa morre.",
  "No Instagram, responde o básico e não sabe como puxar assunto.",
  "Quando conhece alguém interessante, trava ou acaba forçando demais.",
  "Sente que sua personalidade é boa — mas na hora H ela não aparece.",
];

const shifts = [
  {
    bad: "Ficar caçando a frase perfeita",
    good: "Saber entrar numa conversa com naturalidade",
  },
  {
    bad: "Falar demais para preencher o silêncio",
    good: "Ter presença e deixar a troca respirar",
  },
  {
    bad: "Responder no automático no digital",
    good: "Criar mensagens que geram curiosidade de verdade",
  },
  {
    bad: "Tentar impressionar o tempo todo",
    good: "Conectar com leveza, respeito e intenção",
  },
];

const modules = [
  {
    n: "01",
    title: "Mentalidade & Presença",
    desc: "Como lidar com a timidez, ganhar confiança, cuidar da postura e iniciar conversas sem precisar provar nada.",
    tags: ["Timidez", "Postura", "Confiança"],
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
    desc: "Conversas no Instagram, respostas criativas em Stories e como avançar para o WhatsApp sem pressão.",
    tags: ["Instagram", "Stories", "WhatsApp"],
  },
  {
    n: "04",
    title: "A arte da lábia",
    desc: "Humor, curiosidade, escuta e ritmo para manter conversas vivas e criar conexão de verdade.",
    tags: ["Humor", "Ritmo", "Conexão"],
  },
];

const faqs = [
  [
    "Preciso ser extrovertido para aplicar?",
    "Não. O método trabalha presença e comunicação prática, respeitando o seu jeito. Você não precisa virar outra pessoa.",
  ],
  [
    "Funciona para conversas presenciais e online?",
    "Sim. O conteúdo aborda situações do dia a dia, festas, academia, Instagram e WhatsApp.",
  ],
  [
    "Isso ensina cantadas prontas?",
    "Não. A proposta é desenvolver repertório, leitura social e espontaneidade — não decorar frases ou manipular alguém.",
  ],
  [
    "A IA funciona dentro do site?",
    "Sim. O site conta com um assistente interativo com dois modos: atendimento sobre o Código da Lábia e treinador de conversação para praticar mensagens, Stories e situações do dia a dia. As respostas são geradas por IA e podem estar sujeitas a limites de uso.",
  ],
  [
    "Como recebo o material?",
    "Após a confirmação do PIX, o acesso ao pacote é liberado na tela e o link de download também é enviado para o e-mail informado.",
  ],
  [
    "E se eu não gostar?",
    "Você tem 7 dias para solicitar o reembolso, conforme as condições apresentadas no checkout.",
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
      <FunnelTracker />
      <AiChatWidget />
      <EntryConversationQuiz />
      <nav className="nav wrap" aria-label="Principal">
        <Link href="#" className="brand">
          LABIA<span>.</span>IA
        </Link>
        <div className="nav-links">
          <a href="#metodo">O método</a>
          <a href="#conteudo">Conteúdo</a>
          <a href="#assistente">IA na prática</a>
          <a href="#oferta">Acesso</a>
        </div>
        <div className="nav-account-links"><Link className="nav-account" href="/login">Entrar</Link><a className="nav-cta" href="#captura" data-track="offer">
          Quero evoluir <ArrowUpRight size={16} aria-hidden="true" />
        </a></div>
      </nav>

      <section className="hero wrap">
        <div className="hero-copy">
          <p className="hero-tag">
            <span className="pulse" aria-hidden="true" />
            CÓDIGO DA LÁBIA · PRESENCIAL + DIGITAL
          </p>
          <h1>
            Você sabe conversar com ela…
            <br />
            <span className="accent">ou trava na hora de responder?</span>
          </h1>
          <p className="hero-sub">
            Aprenda a começar conversas, responder Stories, sair do “não sei o que falar” e demonstrar interesse com mais naturalidade. Um método prático com exercícios e um treinador em formato de prompt de IA — sem cantadas decoradas ou promessas mágicas.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="#oferta" data-track="hero">
              Ver o pacote por R$ 29,90{" "}
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a className="btn btn-ghost" href="#conversas-exemplo">
              Ver exemplos na prática
            </a>
          </div>
          <div className="hero-proof">
            <span>
              <ShieldCheck size={15} aria-hidden="true" /> Entrega imediata após confirmação do PIX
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
            Presença em movimento
          </div>
        </div>

        <a className="scroll-hint" href="#metodo">
          <ArrowDown size={15} aria-hidden="true" /> Role para ver o método
        </a>
      </section>

      <section className="ticker" aria-hidden="true">
        <div className="ticker-track">
          <span>COMUNICAÇÃO</span>
          <b>✦</b>
          <span>PRESENÇA</span>
          <b>✦</b>
          <span>CONEXÃO</span>
          <b>✦</b>
          <span>CONFIANÇA</span>
          <b>✦</b>
          <span>LEVEZA</span>
          <b>✦</b>
          <span>COMUNICAÇÃO</span>
          <b>✦</b>
          <span>PRESENÇA</span>
          <b>✦</b>
          <span>CONEXÃO</span>
          <b>✦</b>
          <span>CONFIANÇA</span>
          <b>✦</b>
          <span>LEVEZA</span>
          <b>✦</b>
        </div>
      </section>

      <section className="section wrap" id="metodo">
        <div className="section-head">
          <p className="section-label">Por que você trava</p>
          <h2>
            Não é falta de personalidade.
            <br />
            <span className="accent">É falta de repertório.</span>
          </h2>
          <p className="section-lead">
            A maioria das pessoas não trava porque é “sem graça”. Trava porque
            nunca aprendeu a conduzir uma conversa com calma, intenção e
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
              Lábia não é decorar fala. É saber ler o momento, demonstrar
              interesse genuíno e sustentar uma troca sem parecer forçado.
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

      <section className="section section-dark" id="perspectiva">
        <div className="wrap">
          <div className="section-head section-head-row">
            <div>
              <p className="section-label">Uma perspectiva que faz falta</p>
              <h2>
                Aprenda a conversar com uma garota.
                <br />
                <span className="accent">Entenda também o lado dela.</span>
              </h2>
            </div>
            <p className="section-lead">
              Chega de fórmulas prontas e conselhos que só consideram quem está
              mandando a mensagem. O Código da Lábia propõe olhar para a conversa
              pelos dois lados: intenção, contexto, reciprocidade e respeito.
            </p>
          </div>
          <div className="module-list">
            <article className="module"><span className="module-n">01</span><div><h3>O que chama atenção de verdade?</h3><p>Entenda por que uma abordagem contextual pode soar mais interessante do que uma mensagem automática.</p></div></article>
            <article className="module"><span className="module-n">02</span><div><h3>Como perceber abertura</h3><p>Observe reciprocidade, ritmo e sinais de interesse sem presumir o que a outra pessoa pensa.</p></div></article>
            <article className="module"><span className="module-n">03</span><div><h3>Menos personagem. Mais conexão.</h3><p>Desenvolva assunto e personalidade sem recorrer a truques, pressão ou frases decoradas.</p></div></article>
          </div>
          <p className="section-lead">
            Uma identidade de marca inspirada na perspectiva feminina — sem afirmar
            que todas as mulheres pensam igual ou inventar depoimentos e pesquisas.
          </p>
        </div>
      </section>

      <section className="section section-dark" id="conteudo">
        <div className="wrap">
          <div className="section-head section-head-row">
            <div>
              <p className="section-label">O que você vai desenvolver</p>
              <h2>
                Um repertório que
                <br />
                <span className="accent">vai além do improviso.</span>
              </h2>
            </div>
            <p className="section-lead">
              Aprenda a lidar com a timidez, conversar no presencial e no digital, demonstrar interesse e construir conexões recíprocas — sem jogos para controlar a escolha de ninguém.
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
            <a className="btn btn-primary" href="#oferta" data-track="offer">
              Quero o Código da Lábia{" "}
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="section section-ai" id="assistente">
        <div className="wrap">
          <div className="section-head section-head-row ai-head">
            <div><p className="section-label">Seu apoio antes de apertar enviar</p><h2>Não fique mais<br /><span className="accent">sem saber o que falar.</span></h2></div>
            <p className="section-lead">Um copiloto de comunicação para organizar suas ideias, praticar respostas e ganhar confiança — sem fingir ser outra pessoa.</p>
          </div>
          <div className="ai-feature-grid">
            <article className="ai-feature"><span className="ai-feature-number">01 / MENSAGENS</span><div className="ai-feature-icon"><MessageCircle size={22} /></div><h3>Ajuda para responder mensagens</h3><p>Entenda o contexto, organize o que quer dizer e encontre uma resposta natural — sem parecer desesperado, frio ou automático.</p><span className="ai-feature-example">“Ela mandou isso. Como posso responder do meu jeito?”</span></article>
            <article className="ai-feature"><span className="ai-feature-number">02 / STORIES & FOTOS</span><div className="ai-feature-icon"><Eye size={22} /></div><h3>Ideias para responder Stories</h3><p>Use o contexto do que ela publicou para puxar um assunto específico, em vez de mandar sempre a mesma reação ou elogio genérico.</p><span className="ai-feature-example">“O que posso comentar sobre esse lugar/atividade?”</span></article>
            <article className="ai-feature"><span className="ai-feature-number">03 / TREINO COMPLETO</span><div className="ai-feature-icon"><Sparkles size={22} /></div><h3>Uma IA para orientar sua comunicação</h3><p>Treine sua confiança, pratique convites, desenvolva presença e aprenda a criar conexões em que o interesse acontece dos dois lados.</p><span className="ai-feature-example">“Simule uma conversa comigo e avalie minha naturalidade.”</span></article>
          </div>
          <p className="ai-note">O pacote inclui um prompt de treinador para usar em um assistente de IA compatível. As sugestões são apoio para praticar — não garantem respostas, atração ou resultados de outra pessoa.</p>
          <ConversationLab />
        </div>
      </section>

      <section className="section section-dark" id="conversas-exemplo">
        <div className="wrap">
          <div className="section-head reveal">
            <p className="eyebrow"><span className="eyebrow-line" aria-hidden="true" /> EXEMPLOS VISUAIS</p>
            <h2 className="section-title">Do primeiro contato<br /><span className="serif">ao convite sem pressão.</span></h2>
            <p className="section-lead">Veja conversas demonstrativas com contexto, reciprocidade e respeito ao ritmo da outra pessoa.</p>
          </div>
          <ChatShowcase />
        </div>
      </section>

      <section className="section wrap included">
        <div className="included-grid">
          <div className="included-copy">
            <p className="section-label">O que você recebe</p>
            <h2>
              Conhecimento que
              <br />
              <span className="accent">vira atitude.</span>
            </h2>
            <p className="body-copy">
              A Edição Premium reúne um manual completo, um programa de prática
              diária, um banco de situações e um treinador de IA para simulações
              e feedback. São materiais digitais para estudar e aplicar no seu ritmo.
            </p>
            <ul className="included-list">
              <li><Check size={16} aria-hidden="true" /><span><strong>Manual principal — 8 páginas</strong> — método PONTE, presença, escuta, conversas digitais e presenciais, convites e limites.</span></li>
              <li><Check size={16} aria-hidden="true" /><span><strong>Caderno de treinamento — 34 páginas</strong> — plano de 30 dias, fichas de prática e autoavaliação.</span></li>
              <li><Check size={16} aria-hidden="true" /><span><strong>Manual de campo</strong> — 40 situações de Instagram, WhatsApp, eventos, rotina e conversas difíceis.</span></li>
              <li><Check size={16} aria-hidden="true" /><span><strong>Treinador de conversas com IA</strong> — prompt para simulações, copiloto de mensagens e feedback estruturado.</span></li>
              <li><Check size={16} aria-hidden="true" /><span><strong>Pesquisa e notas editoriais</strong> — referências utilizadas e limites do que a evidência permite afirmar.</span></li>
            </ul>
          </div>

          <ProductPreview />
        </div>
      </section>

      <section className="offer-section" id="oferta">
        <div className="wrap offer-grid">
          <div className="offer-copy">
            <p className="section-label">Seu próximo passo</p>
            <h2>
              Chega de travar
              <br />
              na hora de <span className="accent">conversar.</span>
            </h2>
            <p>
              Por R$ 29,90, você leva um material direto ao ponto para consultar
              sempre que bater aquela dúvida: como começar, o que responder e
              como manter uma conversa interessante sem forçar a barra.
            </p>
            <div className="value-hook">
              <span className="value-hook-kicker">FAZ A CONTA</span>
              <strong>R$ 29,90.</strong>
              <p>É o preço de um lanche simples. A diferença é que o lanche acaba — este guia continua com você para consultar e praticar quando precisar.</p>
            </div>
            <div className="offer-checks">
              <span>
                <Check size={16} aria-hidden="true" /> Entrega imediata após confirmação do PIX
              </span>
              <span>
                <Check size={16} aria-hidden="true" /> 49 páginas em PDF + prompt de IA
              </span>
              <span>
                <Check size={16} aria-hidden="true" /> Leitura prática, sem
                enrolação
              </span>
              <span>
                <Check size={16} aria-hidden="true" /> 7 dias para exercer o direito de arrependimento
              </span>
            </div>
          </div>

          <div className="price-card">
            <div className="price-top">
              <span>ACESSO COMPLETO</span>
              <span className="price-tag">OFERTA DE LANÇAMENTO</span>
            </div>
            <div className="price-old">Tudo isso por um valor que cabe no bolso</div>
            <div className="price" aria-label="29 reais e 90 centavos">
              <small>R$</small> 29<sup>,90</sup>
            </div>
            <p className="price-caption">Pagamento único. Sem mensalidade. Entrega digital imediata após a confirmação do PIX.</p>
            <div className="price-value-list">
              <span><Check size={15} /> 4 materiais digitais</span>
              <span><Check size={15} /> Prompt de IA para ajudar nas conversas</span>
              <span><Check size={15} /> Exemplos para situações do dia a dia</span>
              <span><Check size={15} /> 7 dias para avaliar a compra</span>
            </div>
            <p className="price-compare">Menos que muitos pedidos de lanche. Um conteúdo para voltar sempre que precisar.</p>
            <a className="btn btn-primary full" href="#captura" data-track="offer">
              Quero destravar minhas conversas <ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <p className="price-safe">PIX processado pela NexusPag</p>
            <div className="guarantee">
              <ShieldCheck size={22} aria-hidden="true" />
              <div>
                <b>7 dias para avaliar</b>
                <span>
                  Você pode exercer o direito de arrependimento no prazo legal de 7 dias, conforme as condições aplicáveis à compra.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section wrap capture" id="captura">
        <div className="capture-grid">
          <div>
            <p className="section-label">Receba as informações</p>
            <h2>
              Seu próximo papo
              <br />
              começa <span className="accent">aqui.</span>
            </h2>
            <p className="body-copy">
              Preencha seus dados, gere seu PIX pela NexusPag e tenha entrega digital imediata após a confirmação: acesso liberado na tela e link de download enviado ao seu e-mail.
            </p>
            <div className="privacy">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>
                Seus dados são usados apenas para contato sobre o produto. Sem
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
            <p className="section-label">Dúvidas frequentes</p>
            <h2>
              Antes de
              <br />
              <span className="accent">começar.</span>
            </h2>
          </div>
          <FAQ />
        </div>
      </section>

      <footer className="footer">
        <div className="mobile-buy-bar" aria-label="Comprar Código da Lábia"><div><strong>R$ 29,90</strong><span>pagamento único</span></div><a href="#captura" data-track="offer">Quero meu acesso <ArrowUpRight size={16} /></a></div>
        <div className="wrap footer-inner">
          <Link href="#" className="brand">
            LABIA<span>.</span>IA
          </Link>
          <p className="footer-tag">
            Seu jeito de conversar, com mais clareza e confiança.
          </p>
          <small>© 2026 Labia.IA. Todos os direitos reservados.</small>
        </div>
        <div className="wrap disclaimer">
          Conteúdo educativo. Resultados variam de pessoa para pessoa. Relações
          saudáveis dependem de respeito, consentimento e reciprocidade.
        </div>
      </footer>
    </main>
  );
}