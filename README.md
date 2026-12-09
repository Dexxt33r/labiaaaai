# Labia.IA

Landing page e checkout do produto digital **Código da Lábia**, desenvolvido com Next.js, React, TypeScript e Tailwind CSS.

## Funcionalidades

- Landing page responsiva.
- Checkout PIX integrado à PurinCash.
- Registro de pedidos no Supabase.
- Confirmação de pagamento por webhook com assinatura HMAC-SHA256 e conferência da cobrança diretamente na PurinCash.
- Liberação do download somente após confirmação do pagamento.
- Entrega por e-mail via Resend.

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

- NEXT_PUBLIC_SITE_URL
- NEXT_PUBLIC_SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY — somente no servidor; nunca use prefixo NEXT_PUBLIC_.
- PURINCASH_API_KEY — comece com a chave de testes ps_test_.
- PURINCASH_WEBHOOK_SECRET
- DOWNLOAD_TOKEN_SECRET — segredo aleatório forte, com pelo menos 32 caracteres.
- RESEND_API_KEY
- EMAIL_FROM

Nunca envie .env.local, chaves privadas, tokens ou credenciais para o Git.

## Banco de dados

A migração em supabase/migrations cria a tabela de pedidos. A tabela tem RLS habilitado, não possui políticas para anon ou authenticated, revoga o acesso desses papéis e concede acesso somente ao papel de serviço usado no backend.

## Arquivos privados do produto

Os PDFs, prompts e o pacote ZIP entregue aos compradores são ignorados pelo Git de propósito. Este repositório é público; portanto, os materiais pagos não devem ser versionados nele. Antes de colocar o checkout em produção, configure o pacote em armazenamento privado e conecte a rota de download a esse armazenamento, ou use outro mecanismo privado de entrega. Não torne o bucket público.

## Pagamentos e produção

1. Teste com a chave sandbox da PurinCash.
2. Configure a URL HTTPS pública do webhook: /api/webhooks/purincash.
3. Configure Resend e um domínio remetente validado.
4. Configure todos os segredos no ambiente de produção.
5. Faça uma compra de teste completa e confirme webhook, e-mail e download.
6. Só então substitua a chave sandbox pela chave de produção.

O checkout atual é PIX. Pagamento por cartão não está implementado.

