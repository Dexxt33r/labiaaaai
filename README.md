# Labia.IA

Landing page e checkout do produto digital **Código da Lábia**, desenvolvido com Next.js, React, TypeScript e Tailwind CSS.

## Funcionalidades

- Landing page responsiva.
- Checkout PIX integrado à NexusPag.
- Registro de pedidos no Supabase.
- Confirmação de pagamento pelo webhook `payment.confirmed`, com assinatura HMAC-SHA256 e conferência server-to-server da cobrança na NexusPag.
- Liberação do download somente após confirmação do pagamento.
- Entrega por e-mail via Resend.
- Acesso de compradores por link mágico enviado ao e-mail; checkout de visitante não exige cadastro.

## Desenvolvimento local

Requisitos: Node.js compatível com a versão do Next.js do projeto.

    npm ci
    npm run dev

Abra http://localhost:3000.

Para validar antes de publicar:

    npm run lint
    npm run build
    npm audit

## Variáveis de ambiente

Configure as variáveis no ambiente local e no provedor de hospedagem. Use .env.example como referência.

- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — somente no servidor; nunca use prefixo NEXT_PUBLIC_.
- `NEXUSPAG_API_KEY` — chave de API server-to-server da NexusPag.
- `NEXUSPAG_WEBHOOK_SECRET` — segredo HMAC da URL de webhook.
- `DOWNLOAD_TOKEN_SECRET` — segredo aleatório forte, com pelo menos 32 caracteres.
- `RESEND_API_KEY`
- `EMAIL_FROM`

Nunca envie .env.local, chaves privadas, tokens ou credenciais para o Git.

## Banco de dados

As migrações em `supabase/migrations` criam a tabela de pedidos e as referências da transação NexusPag. A tabela tem RLS habilitado, não possui políticas para anon ou authenticated, revoga o acesso desses papéis e concede acesso somente ao papel de serviço usado no backend.

## Arquivos privados do produto

Os PDFs, prompts e o pacote ZIP entregue aos compradores são ignorados pelo Git de propósito. Este repositório é público; portanto, os materiais pagos não devem ser versionados nele. Antes de colocar o checkout em produção, configure o pacote em armazenamento privado e conecte a rota de download a esse armazenamento, ou use outro mecanismo privado de entrega. Não torne o bucket público.

## Pagamentos e produção

1. Cadastre no painel NexusPag a URL HTTPS pública `https://SEU-DOMINIO/api/webhooks/nexuspag`.
2. Ative o evento `payment.confirmed` e configure o mesmo webhook secret em `NEXUSPAG_WEBHOOK_SECRET`.
3. Cadastre `NEXUSPAG_API_KEY` e `NEXUSPAG_WEBHOOK_SECRET` no ambiente de produção da Vercel.
4. Configure Resend e um domínio remetente validado.
5. Faça uma compra de teste completa e confirme webhook, e-mail e download.
6. Só então anuncie o checkout em produção.

O checkout atual é PIX. Pagamento por cartão não está implementado.
