import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Onest } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "700", "800"],
});

const body = Onest({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Código da Lábia | Aprenda a conversar com mais confiança",
  description:
    "Um método prático para iniciar conversas, responder Stories e desenvolver presença no Instagram, WhatsApp e pessoalmente. Acesso digital por R$ 29,90, pagamento único.",
  openGraph: {
    title: "Código da Lábia | Labia.IA",
    description:
      "Aprenda a iniciar conversas e se comunicar com mais naturalidade. Pacote digital por R$ 29,90, sem mensalidade.",
    locale: "pt_BR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d0d0f",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
