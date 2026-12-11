import { BookOpen, CalendarDays, MessagesSquare, Sparkles, ClipboardCheck } from "lucide-react";

const assets = [
  { number: "01", title: "Manual principal", subtitle: "Método PONTE · 8 páginas", icon: BookOpen, className: "cover-main" },
  { number: "02", title: "Treino de 30 dias", subtitle: "Caderno de prática · 34 páginas", icon: CalendarDays, className: "cover-practice" },
  { number: "03", title: "40 situações", subtitle: "Manual de campo", icon: MessagesSquare, className: "cover-situations" },
  { number: "04", title: "Treinador IA", subtitle: "Simulação e feedback", icon: Sparkles, className: "cover-extra" },
  { number: "05", title: "Base de pesquisa", subtitle: "Referências e revisão", icon: ClipboardCheck, className: "cover-research" },
];

export default function ProductPreview() {
  return (
    <div className="product-preview">
      <div className="product-preview-heading">
        <span className="product-preview-kicker">EDIÇÃO PREMIUM</span>
        <strong>Um sistema de prática, não apenas um e-book.</strong>
        <span>49 páginas de materiais em PDF + treinador de conversas em formato de prompt.</span>
      </div>
      <div className="product-preview-grid">
        {assets.map(({ number, title, subtitle, icon: Icon, className }) => (
          <article className={`product-cover ${className}`} key={number}>
            <span className="product-cover-number">LABIA.IA / {number}</span>
            <Icon className="product-cover-icon" size={26} strokeWidth={1.5} />
            <div className="product-cover-title">{title}</div>
            <span className="product-cover-subtitle">{subtitle}</span>
            <span className="product-cover-mark">L.</span>
          </article>
        ))}
      </div>
      <div className="product-preview-prompt">
        <Sparkles size={18} />
        <div><b>Treinador de Conversas com IA</b><span>Simule cenários, receba feedback por critérios observáveis e repita a prática.</span></div>
      </div>
      <p className="product-preview-note">Materiais educativos. O método não promete atração ou resultados específicos; o foco é desenvolver habilidades de comunicação com respeito e reciprocidade.</p>
    </div>
  );
}
