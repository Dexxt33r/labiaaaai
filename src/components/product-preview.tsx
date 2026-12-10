import { BookOpen, CalendarDays, MessagesSquare, Sparkles } from "lucide-react";

const assets = [
  { number: "01", title: "Código da Lábia", subtitle: "Guia principal", icon: BookOpen, className: "cover-main" },
  { number: "02", title: "Prática de 30 dias", subtitle: "Caderno de exercícios", icon: CalendarDays, className: "cover-practice" },
  { number: "03", title: "Situações reais", subtitle: "Exemplos comentados", icon: MessagesSquare, className: "cover-situations" },
  { number: "04", title: "Bônus: simulador com IA", subtitle: "Treino de conversas", icon: Sparkles, className: "cover-extra" },
];

export default function ProductPreview() {
  return (
    <div className="product-preview">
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
        <div><b>+ Prompt Treinador de Conversas com IA</b><span>Para praticar diálogos e receber orientações em um assistente compatível.</span></div>
      </div>
      <p className="product-preview-note">Representação visual dos materiais digitais incluídos no pacote. O acesso é entregue em arquivos digitais após a confirmação do PIX.</p>
    </div>
  );
}
