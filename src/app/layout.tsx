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
  title: "Código da Lábia — Comunicação com presença e naturalidade",
  description:
    "Aprenda a puxar assunto, manter conversas interessantes e criar conexões reais — no presencial e no digital. Sem frases prontas, sem personagem.",
  openGraph: {
    title: "Código da Lábia — Labia.IA",
    description:
      "Um guia prático para conversar com mais confiança, presença e naturalidade.",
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
