# Configuração da PurinCash e entrega automática — Código da Lábia

## Estado atual
- Checkout PIX: implementado em /api/checkout (R$ 29,90).
- Confirmação: webhook assinado em /api/webhooks/purincash.
- Consulta do pedido: /api/order-status.
- Download protegido: /api/download/[token].
- O pacote de entrega fica fora do diretório público e não deve ser versionado no repositório público.
- O schema da tabela orders já foi aplicado ao projeto Supabase labia.

## 1. Supabase
1. O projeto utilizado é labia.
2. A migração versionada está em supabase/migrations/20261209195008_create_orders_table.sql.
3. Para um novo ambiente, aplique as migrações com Supabase CLI após autenticar e vincular o projeto.
4. A tabela orders tem RLS habilitado, sem políticas para anon/authenticated e com privilégios revogados para esses papéis. O backend usa somente SUPABASE_SERVICE_ROLE_KEY.
5. Configure NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente local e no ambiente de hospedagem.
6. Nunca exponha a service_role no navegador, no Git ou em mensagens.

## 2. PurinCash
1. No painel, abra Equipe & API → Developer API.
2. Crie uma chave ps_test_ e copie a chave de API.
3. Copie também o secret de webhook da conta (ou o secret específico da URL, se configurado).
4. Configure PURINCASH_API_KEY e PURINCASH_WEBHOOK_SECRET.
5. O código usa POST /v1/charges, GET /v1/charges/{paymentId} e espera o evento charge.paid.
6. A callback URL enviada na cobrança será https://SEU-DOMINIO/api/webhooks/purincash.
7. O webhook precisa ser domínio público HTTPS; localhost não funciona diretamente.

## 3. Segredo de download
Gere um segredo aleatório de pelo menos 32 caracteres e configure DOWNLOAD_TOKEN_SECRET. Use o mesmo valor no ambiente que cria os pedidos e no que valida os downloads. Se trocar esse segredo depois, links já emitidos deixarão de validar.

## 4. E-mail automático
1. Crie/verifique um domínio no Resend.
2. Gere a API key e configure RESEND_API_KEY.
3. Configure EMAIL_FROM com remetente autorizado, por exemplo Labia.IA <entrega@seudominio.com.br>.
4. Em produção, o checkout bloqueia novas vendas se Resend não estiver configurado.

## 5. Variáveis necessárias
Use .env.local.example como referência e crie .env.local localmente. Na hospedagem, cadastre as mesmas variáveis em ambiente seguro. Não commite .env.local e não compartilhe chaves.

- NEXT_PUBLIC_SITE_URL
- NEXT_PUBLIC_SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY
- PURINCASH_API_KEY
- PURINCASH_WEBHOOK_SECRET
- DOWNLOAD_TOKEN_SECRET
- RESEND_API_KEY
- EMAIL_FROM

## 6. Teste sandbox ponta a ponta
1. Rode npm run dev com .env.local preenchido.
2. Abra a página, preencha nome/e-mail e gere o PIX.
3. A resposta deve mostrar QR e copia-e-cola de sandbox.
4. Use o paymentId retornado e a mesma chave ps_test_ para chamar POST https://api.purin.cash/v1/sandbox/charges/{paymentId}/simulate-paid.
5. Confirme que o webhook recebeu charge.paid, verificou assinatura e valor, e marcou o pedido como paid.
6. A página deve liberar o botão de download. O e-mail só é enviado se Resend estiver configurado.
7. Teste também que um link de download de pedido pending retorna 403.

O PIX sandbox é fictício e não pode ser pago pelo app do banco.

## 7. Arquivo de entrega e produção
O pacote ZIP contém o material pago e foi excluído do GitHub público intencionalmente. A rota atual lê o arquivo local private-products/Codigo-da-Labia-Pacote-Cliente.zip. Antes de implantar o checkout em produção, configure esse pacote em armazenamento privado (por exemplo, bucket privado) e ajuste a rota de download para buscá-lo com credenciais somente do servidor. Não use bucket público e não faça commit do ZIP/PDFs.
Só troque para ps_live_ depois de testar. Configure domínio HTTPS, todas as variáveis, Resend e webhook. Faça novo deploy e realize uma compra real de baixo valor antes de anunciar amplamente.

## Observações
- A integração atual é PIX. Cartão ainda não está implementado.
- A tabela orders não é acessível por anon/authenticated; o backend usa a chave de serviço.
- Guarde registros de pedido e entrega para suporte e eventuais contestações.

