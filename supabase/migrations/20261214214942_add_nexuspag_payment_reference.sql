alter table public.orders
  add column if not exists nexuspag_transaction_id text,
  add column if not exists nexuspag_txid text;

create unique index if not exists orders_nexuspag_transaction_id_uidx
  on public.orders (nexuspag_transaction_id)
  where nexuspag_transaction_id is not null;

comment on column public.orders.nexuspag_transaction_id is
  'Identificador interno da transacao PIX na NexusPag.';
comment on column public.orders.nexuspag_txid is
  'TXID retornado pela NexusPag para conciliacao.';