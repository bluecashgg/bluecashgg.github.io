-- ============================================================
-- BLUE CASH — SQL ÚNICO 27/12/2026: logs Discord + loja Pix +
-- BLUE PASS R$8,90 + kit evento. Rodar UMA vez no Supabase
-- (SQL Editor), inteiro, de cima a baixo. Idempotente.
-- Conferido 27/12: money_logs/loja_compras/loja_pedidos/
-- loja_catalogo NÃO existem no banco (404) — nada disto foi
-- aplicado ainda; por isso log nenhum chega no Discord.
-- Schema money_logs UNIFICADO (os SQLs antigos tinham dois
-- formatos conflitantes kind x tipo; aqui os dois coexistem).
-- ============================================================
create table if not exists public.money_logs(
  id bigint generated always as identity primary key,
  kind text, tipo text,
  user_id uuid, bc_number int,
  username text, usuario text,
  amount_cents int, valor_cents int,
  season int, meta jsonb not null default '{}'::jsonb, detalhe jsonb,
  created_at timestamptz not null default now(),
  discord_sent_at timestamptz);
alter table public.money_logs
  add column if not exists kind text,
  add column if not exists tipo text,
  add column if not exists user_id uuid,
  add column if not exists bc_number int,
  add column if not exists username text,
  add column if not exists usuario text,
  add column if not exists amount_cents int,
  add column if not exists valor_cents int,
  add column if not exists season int,
  add column if not exists meta jsonb not null default '{}'::jsonb,
  add column if not exists detalhe jsonb,
  add column if not exists discord_sent_at timestamptz;
alter table public.money_logs alter column kind drop not null;
alter table public.money_logs alter column username drop not null;
alter table public.money_logs alter column amount_cents drop not null;
alter table public.money_logs drop constraint if exists money_logs_kind_check;
alter table public.money_logs add constraint money_logs_kind_check check (kind is null or kind in
  ('compra_passe_pendente','compra_passe','coleta_centavos','saque_solicitado','saque_pago',
   'compra_loja','compra_loja_pendente','compra_loja_confirmada','resgate_loja',
   'doacao','doacao_pendente','teste_log'));
alter table public.money_logs enable row level security;
create index if not exists money_logs_unsent on public.money_logs (id) where discord_sent_at is null;


-- ===== LOJA base =====
-- BLUE CASH loja: comprar cai na conta + log (fix24d, rodar no Supabase
-- antes de abrir a venda real). O front (assets/fix24d.js) chama
-- bc_loja_comprar(p_item_id,p_categoria,p_modo); quem manda é o servidor:
-- preço/estoque vêm de loja_catalogo (nunca do navegador), só jogador
-- oficial (profiles.bc_number, sem ban), sem compra duplicada, limitadas
-- GIF com estoque total 3, e toda compra grava money_logs na mesma
-- transação (o bot lê money_logs e posta em #logs-dinheiro-site com
-- usuário + valor). Pagamento Pix premium continua confirmado pela
-- diretoria/bot, igual ao BLUE PASS: sem confirmação, não é venda paga.
create table if not exists public.loja_catalogo(
  item_id text primary key, nome text not null, categoria text not null,
  modo text not null check (modo in ('premium','pontos')),
  valor_cents int, pontos int, estoque_total int);
alter table public.loja_catalogo enable row level security;
create table if not exists public.loja_compras(
  bc_number int not null, item_id text not null,
  categoria text not null, modo text not null,
  valor_cents int, pontos int,
  created_at timestamptz not null default now(),
  primary key(bc_number,item_id));
alter table public.loja_compras enable row level security;
-- sem policies: cliente não lê/escreve direto; só via RPC security definer.
insert into public.loja_catalogo(item_id,nome,categoria,modo,valor_cents,pontos,estoque_total) values
  ('f-hello', 'Ficha Hello Kitty animada', 'ficha', 'premium', 4990, null, 3),
  ('f-kaneki', 'Ficha Kaneki Ken animada', 'ficha', 'premium', 3990, null, 3),
  ('f-kuromi-gif', 'Ficha Kuromi animada', 'ficha', 'premium', 4490, null, 3),
  ('f-hollow', 'Ficha Hollow Knight Ultimate', 'ficha', 'premium', 1500, null, null),
  ('f-kuromi-dark', 'Ficha Kuromi Dark', 'ficha', 'premium', 1500, null, null),
  ('banner-v2-hello-kitty-pink', 'Banner Hello Kitty Pink Animado', 'banner', 'premium', 990, null, null),
  ('banner-v2-kuromi-chaos', 'Banner Kuromi Chaos Animado', 'banner', 'premium', 990, null, null),
  ('banner-v2-sae-maestro', 'Banner Sae Maestro', 'banner', 'premium', 990, null, null),
  ('banner-v2-rize-devoradora', 'Banner Rize Devoradora', 'banner', 'premium', 890, null, null),
  ('banner-v2-2b-yorha', 'Banner 2B YoRHa', 'banner', 'premium', 890, null, null),
  ('banner-v2-zero-two-002', 'Banner Zero Two 002', 'banner', 'premium', 890, null, null),
  ('banner-v2-rainha-tabuleiro', 'Banner Rainha do Tabuleiro', 'banner', 'premium', 890, null, null),
  ('banner-v2-imperial-gelo', 'Banner Imperial de Gelo', 'banner', 'premium', 890, null, null),
  ('banner-v2-hollow-hallownest', 'Banner Hollow Hallownest', 'banner', 'premium', 890, null, null),
  ('banner-v2-playtime-rec', 'Banner Playtime REC', 'banner', 'premium', 790, null, null),
  ('entrada-v2-hello-kitty-dark', 'Entrada Hello Kitty Dark', 'entrada', 'premium', 1990, null, null),
  ('entrada-v2-glitch-fatal', 'Entrada Glitch Fatal', 'entrada', 'premium', 1490, null, null),
  ('entrada-v2-raio-eletrico', 'Entrada Raio Elétrico', 'entrada', 'premium', 1490, null, null),
  ('entrada-v2-supernova-dourada', 'Entrada Supernova Dourada', 'entrada', 'premium', 990, null, null),
  ('entrada-v2-tempestade-violeta', 'Entrada Tempestade Violeta', 'entrada', 'premium', 1490, null, null),
  ('moldura-v2-rize-devoradora', 'Moldura Rize Devoradora', 'moldura', 'premium', 1490, null, null),
  ('moldura-v2-imperial-gelo', 'Moldura Imperial de Gelo', 'moldura', 'premium', 1490, null, null),
  ('moldura-v2-2b-yorha', 'Moldura 2B YoRHa', 'moldura', 'premium', 1490, null, null),
  ('moldura-v2-zero-two-002', 'Moldura Zero Two Código 002', 'moldura', 'premium', 1490, null, null),
  ('moldura-v2-playtime-co', 'Moldura Playtime Co.', 'moldura', 'premium', 1290, null, null),
  ('moldura-v2-sakayanagi-rainha', 'Moldura Sakayanagi Rainha', 'moldura', 'premium', 1490, null, null),
  ('moldura-v2-hello-kitty-pink', 'Moldura Hello Kitty Pink', 'moldura', 'premium', 1490, null, null),
  ('moldura-v2-kitty-dark-splatter', 'Moldura Kitty Dark Splatter', 'moldura', 'premium', 1290, null, null),
  ('moldura-v2-hallow-knight', 'Moldura Hallow Knight', 'moldura', 'premium', 1290, null, null),
  ('moldura-v2-blue-cash-roxo', 'Moldura Blue Cash Roxo', 'moldura', 'premium', 1190, null, null),
  ('moldura-v2-sae-ego-azul', 'Moldura Sae Ego Azul', 'moldura', 'premium', 1490, null, null),
  ('moldura-v2-cinnamoroll-nuvem', 'Moldura Cinnamoroll Nuvem Rosa', 'moldura', 'premium', 1290, null, null),
  ('esp-imperador', 'IMPERADOR', 'especialidade', 'premium', 1490, null, null),
  ('esp-lenda', 'Lenda Viva', 'especialidade', 'premium', 1490, null, null),
  ('esp-2qn', '2QN', 'especialidade', 'premium', 1490, null, null),
  ('esp-ego-supremo', 'EGO SUPREMO', 'especialidade', 'premium', 2490, null, null),
  ('esp-xitado', 'XITADO', 'especialidade', 'premium', 2490, null, null),
  ('esp-xit-puro', 'XIT PURO', 'especialidade', 'premium', 2490, null, null),
  ('esp-blatando', 'BLATANDO TUDO', 'especialidade', 'premium', 2490, null, null),
  ('esp-cacador-p', 'Caçador', 'especialidade', 'premium', 490, null, null),
  ('esp-muralha-p', 'Muralha', 'especialidade', 'premium', 490, null, null),
  ('esp-headshot-p', 'Headshot', 'especialidade', 'premium', 790, null, null),
  ('esp-rushador-p', 'Rushador', 'especialidade', 'premium', 790, null, null),
  ('esp-easy-p', 'EASY GAME', 'especialidade', 'premium', 990, null, null),
  ('esp-predador-p', 'Predador', 'especialidade', 'premium', 990, null, null),
  ('pb-arena','Banner Arena Azul','banner','pontos',null,1200,null),
  ('pb-chama','Banner Chama Roxa','banner','pontos',null,2000,null),
  ('pb-arena-s1','Banner Arena S1','banner','pontos',null,3000,null),
  ('moldura-v2-basica-azul-neon', 'Moldura Azul Neon', 'moldura', 'pontos', null, 800, null),
  ('moldura-v2-basica-rosa-neon', 'Moldura Rosa Neon', 'moldura', 'pontos', null, 800, null),
  ('moldura-v2-basica-roxo-neon', 'Moldura Roxo Neon', 'moldura', 'pontos', null, 1000, null),
  ('moldura-v2-basica-dourada', 'Moldura Dourada', 'moldura', 'pontos', null, 1500, null),
  ('moldura-v2-basica-gelo', 'Moldura Gelo Simples', 'moldura', 'pontos', null, 1000, null),
  ('moldura-v2-basica-carbono', 'Moldura Carbono', 'moldura', 'pontos', null, 600, null),
  ('esp-monstro', 'Monstro', 'especialidade', 'pontos', null, 0, null),
  ('esp-relampago', 'Relâmpago', 'especialidade', 'pontos', null, 0, null),
  ('esp-fantasma', 'Fantasma', 'especialidade', 'pontos', null, 0, null),
  ('esp-cacador', 'Caçador', 'especialidade', 'pontos', null, 600, null),
  ('esp-muralha', 'Muralha', 'especialidade', 'pontos', null, 600, null),
  ('esp-headshot', 'Headshot', 'especialidade', 'pontos', null, 1200, null),
  ('esp-rushador', 'Rushador', 'especialidade', 'pontos', null, 1200, null),
  ('esp-easy', 'EASY GAME', 'especialidade', 'pontos', null, 2000, null),
  ('esp-predador', 'Predador', 'especialidade', 'pontos', null, 2000, null)
on conflict (item_id) do update set nome=excluded.nome,
  categoria=excluded.categoria, modo=excluded.modo,
  valor_cents=excluded.valor_cents, pontos=excluded.pontos,
  estoque_total=excluded.estoque_total;
drop function if exists public.bc_loja_comprar(text,text,text);
create or replace function public.bc_loja_comprar(
  p_item_id text, p_categoria text, p_modo text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  v_bc int; v_usuario text; v_item public.loja_catalogo%rowtype; v_vendidas int;
begin
  select bc_number, display_name into v_bc, v_usuario
    from public.profiles
   where id = auth.uid() and bc_number is not null
     and coalesce(banned,false) = false;
  if v_bc is null then raise exception 'so_jogador_oficial'; end if;
  select * into v_item from public.loja_catalogo
   where item_id = p_item_id and categoria = p_categoria and modo = p_modo;
  if not found then raise exception 'item_fora_do_catalogo'; end if;
  perform pg_advisory_xact_lock(hashtext('loja:' || p_item_id));
  if v_item.estoque_total is not null then
    select count(*) into v_vendidas from public.loja_compras where item_id = p_item_id;
    if v_vendidas >= v_item.estoque_total then raise exception 'esgotada'; end if;
  end if;
  insert into public.loja_compras(bc_number,item_id,categoria,modo,valor_cents,pontos)
  values (v_bc, v_item.item_id, v_item.categoria, v_item.modo,
          v_item.valor_cents, v_item.pontos);
  insert into public.money_logs(bc_number,usuario,tipo,valor_cents,detalhe)
  values (v_bc, v_usuario,
          case when v_item.modo='pontos' then 'resgate_loja' else 'compra_loja' end,
          v_item.valor_cents,
          jsonb_build_object('item_id',v_item.item_id,'item_nome',v_item.nome,
            'categoria',v_item.categoria,'modo',v_item.modo,'pontos',v_item.pontos));
  return jsonb_build_object('ok',true,'item_id',v_item.item_id,
    'valor_cents',v_item.valor_cents,'pontos',v_item.pontos);
end $$;
revoke all on function public.bc_loja_comprar(text,text,text) from public;
grant execute on function public.bc_loja_comprar(text,text,text) to authenticated;

-- ===== BLUE PASS =====
-- =====================================================================
-- BLUE PASS — pagamento Pix, carteira, coleta de centavos, logs
-- 24/12/2026 — DOCUMENTADO, NÃO APLICADO EM PRODUÇÃO.
-- Revisar e aplicar manualmente no Supabase (SQL editor) quando aprovar.
--
-- Regras fechadas:
--   * BLUE PASS S1 = R$ 8,90 (890 centavos), só jogador oficial
--     (profiles.bc_number not null e não banido).
--   * Anti-compra duplicada: índice único parcial (usuário+temporada)
--     para pedidos pendentes/pagos + checagem dentro da RPC.
--   * Centavos: total máximo R$ 1,78 (178¢ = 20% do passe).
--     Trilha grátis 39¢ + trilha paga 139¢, valores SÓ no servidor
--     (blue_pass_cent_rewards) — o front nunca informa o valor.
--   * Coletar credita a carteira (wallets) na mesma transação;
--     a mesma tabela alimenta o painel de carteira do Discord.
--   * Saque mínimo R$ 5,00; pedido debita a carteira na hora.
--   * Todo movimento grava em money_logs (nome + valor); o bot lê os
--     logs sem discord_sent_at e posta em #logs-dinheiro-site.
--   * Chave Pix: app_settings 'blue_pass_payment'
--     {"pix_key":"...","pix_name":"...","pix_city":"...","pix_type":"..."}
--     Sem essa linha, o site usa a chave já cadastrada em 'donation'.
--     Pagamento cai direto na conta da org. Chave estática NÃO confirma
--     sozinha: a ativação é bc_pass_confirm_payment (service_role/diretoria
--     ou webhook de PSP no futuro), nunca pelo navegador do jogador.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- tabelas ----------
create table if not exists public.wallets (
  user_id       uuid primary key references public.profiles(id) on delete cascade,
  balance_cents integer not null default 0 check (balance_cents >= 0),
  pix_key       text,
  updated_at    timestamptz not null default now()
);

create table if not exists public.blue_pass_purchases (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  season       integer not null default 1,
  amount_cents integer not null default 890 check (amount_cents = 890),
  status       text not null default 'pending'
               check (status in ('pending','paid','cancelled','refunded')),
  txid         text,
  created_at   timestamptz not null default now(),
  paid_at      timestamptz,
  confirmed_by text
);
-- anti-duplicada de verdade: 1 pedido vivo por jogador/temporada
create unique index if not exists blue_pass_purchases_one_live
  on public.blue_pass_purchases (user_id, season)
  where status in ('pending','paid');

create table if not exists public.blue_pass_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  season  integer not null default 1,
  level   integer not null default 1 check (level between 1 and 20),
  xp      integer not null default 0 check (xp >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, season)
);
-- nível/XP é escrito pelo bot/serviço (pontos de treino/confronto/evento),
-- nunca pelo navegador: sem policy de escrita para authenticated (abaixo).

create table if not exists public.blue_pass_cent_rewards (
  season integer not null default 1,
  track  text not null check (track in ('free','paid')),
  level  integer not null check (level between 1 and 20),
  cents  integer not null check (cents > 0),
  primary key (season, track, level)
);
-- níveis de centavos na ordem das células da trilha (os demais níveis são
-- banner/ficha/título/especialidade). Soma: grátis 39¢, paga 139¢, total 178¢.
-- ATENÇÃO ao aplicar: conferir se estes níveis batem com a trilha final;
-- a soma tem que continuar 178.
insert into public.blue_pass_cent_rewards (season, track, level, cents) values
  (1,'free',2,1),
  (1,'free',3,2),
  (1,'free',4,1),
  (1,'free',5,2),
  (1,'free',6,2),
  (1,'free',7,3),
  (1,'free',8,1),
  (1,'free',9,2),
  (1,'free',11,2),
  (1,'free',12,4),
  (1,'free',13,2),
  (1,'free',14,2),
  (1,'free',15,3),
  (1,'free',16,2),
  (1,'free',17,4),
  (1,'free',18,2),
  (1,'free',19,4),
  (1,'paid',2,4),
  (1,'paid',3,7),
  (1,'paid',4,4),
  (1,'paid',5,9),
  (1,'paid',6,5),
  (1,'paid',7,11),
  (1,'paid',8,4),
  (1,'paid',9,8),
  (1,'paid',10,7),
  (1,'paid',11,12),
  (1,'paid',12,5),
  (1,'paid',13,9),
  (1,'paid',14,10),
  (1,'paid',16,7),
  (1,'paid',17,14),
  (1,'paid',18,8),
  (1,'paid',19,15)
on conflict (season, track, level) do update set cents = excluded.cents;
-- trava de economia: aborta a aplicação se a soma sair de 178
do $$ begin
  if (select coalesce(sum(cents),0) from public.blue_pass_cent_rewards where season=1) <> 178 then
    raise exception 'BLUE PASS: soma dos centavos != 178 (R$ 1,78)';
  end if;
end $$;

create table if not exists public.blue_pass_claims (
  user_id uuid not null references public.profiles(id) on delete cascade,
  season  integer not null default 1,
  track   text not null check (track in ('free','paid')),
  level   integer not null check (level between 1 and 20),
  cents   integer not null check (cents > 0),
  created_at timestamptz not null default now(),
  primary key (user_id, season, track, level)  -- coletar 2x é impossível
);

create table if not exists public.wallet_withdrawals (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  amount_cents integer not null check (amount_cents >= 500),  -- mínimo R$ 5,00
  pix_key      text,
  status       text not null default 'pending'
               check (status in ('pending','paid','cancelled')),
  created_at   timestamptz not null default now(),
  paid_at      timestamptz
);


-- ---------- RLS: jogador só LÊ o que é dele; escrita só via RPC ----------
alter table public.wallets                enable row level security;
alter table public.blue_pass_purchases    enable row level security;
alter table public.blue_pass_progress     enable row level security;
alter table public.blue_pass_cent_rewards enable row level security;
alter table public.blue_pass_claims       enable row level security;
alter table public.wallet_withdrawals     enable row level security;
alter table public.money_logs             enable row level security;

drop policy if exists wallets_select_own on public.wallets;
create policy wallets_select_own on public.wallets
  for select to authenticated using (user_id = auth.uid());
drop policy if exists bpp_select_own on public.blue_pass_purchases;
create policy bpp_select_own on public.blue_pass_purchases
  for select to authenticated using (user_id = auth.uid());
drop policy if exists bpprog_select_own on public.blue_pass_progress;
create policy bpprog_select_own on public.blue_pass_progress
  for select to authenticated using (user_id = auth.uid());
drop policy if exists bprew_select_all on public.blue_pass_cent_rewards;
create policy bprew_select_all on public.blue_pass_cent_rewards
  for select to authenticated, anon using (true);
drop policy if exists bpclaims_select_own on public.blue_pass_claims;
create policy bpclaims_select_own on public.blue_pass_claims
  for select to authenticated using (user_id = auth.uid());
drop policy if exists wwd_select_own on public.wallet_withdrawals;
create policy wwd_select_own on public.wallet_withdrawals
  for select to authenticated using (user_id = auth.uid());
-- money_logs: nenhuma policy p/ authenticated/anon (só service_role/bot).

-- ---------- helpers ----------
drop function if exists public.bc_require_official();
create or replace function public.bc_require_official()
returns public.profiles language plpgsql security definer set search_path = public as $$
declare p public.profiles;
begin
  if auth.uid() is null then raise exception 'login necessário'; end if;
  select * into p from public.profiles where id = auth.uid();
  if p.id is null or p.bc_number is null or coalesce(p.banned,false) then
    raise exception 'só jogador oficial aprovado';
  end if;
  return p;
end $$;

drop function if exists public.bc_money_log(text,uuid,integer,integer,jsonb);
create or replace function public.bc_money_log(p_kind text, p_user uuid,
  p_amount integer, p_season integer, p_meta jsonb default '{}'::jsonb)
returns void language sql security definer set search_path = public as $$
  insert into public.money_logs (kind, user_id, username, amount_cents, season, meta)
  select p_kind, p_user,
         coalesce((select display_name from public.profiles where id = p_user), 'jogador'),
         p_amount, p_season, coalesce(p_meta,'{}'::jsonb);
$$;

-- ---------- RPC: estado do passe/carteira ----------
drop function if exists public.bc_pass_state(integer);
create or replace function public.bc_pass_state(p_season integer default 1)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p public.profiles; v jsonb;
begin
  p := public.bc_require_official();
  insert into public.wallets (user_id) values (p.id) on conflict do nothing;
  select jsonb_build_object(
    'official', true,
    'has_pass', exists (select 1 from public.blue_pass_purchases
                        where user_id=p.id and season=p_season and status='paid'),
    'pending_purchase', exists (select 1 from public.blue_pass_purchases
                        where user_id=p.id and season=p_season and status='pending'),
    'level', coalesce((select level from public.blue_pass_progress
                        where user_id=p.id and season=p_season), 1),
    'balance_cents', coalesce((select balance_cents from public.wallets
                        where user_id=p.id), 0),
    'claimed', coalesce((select jsonb_agg(track||':'||level)
                          from public.blue_pass_claims
                          where user_id=p.id and season=p_season), '[]'::jsonb)
  ) into v;
  return v;
end $$;

-- ---------- RPC: pedir compra (cria pendente; NÃO ativa) ----------
drop function if exists public.bc_pass_request_purchase(integer);
create or replace function public.bc_pass_request_purchase(p_season integer default 1)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p public.profiles; row public.blue_pass_purchases;
begin
  p := public.bc_require_official();
  select * into row from public.blue_pass_purchases
   where user_id=p.id and season=p_season and status in ('pending','paid');
  if row.id is not null then
    return jsonb_build_object('status', row.status, 'purchase_id', row.id,
                              'amount_cents', row.amount_cents, 'duplicate', true);
  end if;
  insert into public.blue_pass_purchases (user_id, season, amount_cents)
  values (p.id, p_season, 890) returning * into row;
  perform public.bc_money_log('compra_passe_pendente', p.id, 890, p_season,
                              jsonb_build_object('purchase_id', row.id));
  return jsonb_build_object('status','pending','purchase_id',row.id,'amount_cents',890);
exception when unique_violation then  -- corrida: outro clique ganhou
  select * into row from public.blue_pass_purchases
   where user_id=p.id and season=p_season and status in ('pending','paid');
  return jsonb_build_object('status', row.status, 'purchase_id', row.id,
                            'amount_cents', row.amount_cents, 'duplicate', true);
end $$;

-- ---------- RPC: confirmar pagamento (SÓ service_role: diretoria/bot/webhook) ----------
drop function if exists public.bc_pass_confirm_payment(uuid,integer,text,text);
create or replace function public.bc_pass_confirm_payment(
  p_purchase_id uuid, p_amount_cents integer, p_txid text default null,
  p_confirmed_by text default 'diretoria')
returns jsonb language plpgsql security definer set search_path = public as $$
declare row public.blue_pass_purchases;
begin
  select * into row from public.blue_pass_purchases
   where id = p_purchase_id for update;
  if row.id is null then raise exception 'pedido não encontrado'; end if;
  if row.status = 'paid' then
    return jsonb_build_object('status','paid','duplicate',true);
  end if;
  if row.status <> 'pending' then raise exception 'pedido % não está pendente', row.status; end if;
  if p_amount_cents <> 890 then raise exception 'valor diferente de R$ 8,90'; end if;
  update public.blue_pass_purchases
     set status='paid', paid_at=now(), txid=p_txid, confirmed_by=p_confirmed_by
   where id=row.id;
  perform public.bc_money_log('compra_passe', row.user_id, 890, row.season,
                              jsonb_build_object('purchase_id', row.id, 'txid', p_txid));
  return jsonb_build_object('status','paid','purchase_id',row.id);
end $$;
revoke all on function public.bc_pass_confirm_payment(uuid,integer,text,text)
  from public, anon, authenticated;
-- service_role mantém acesso (bypassa RLS e tem execute por padrão no Supabase;
-- se não tiver: grant execute ... to service_role).

-- ---------- RPC: coletar centavos -> carteira (atômico) ----------
drop function if exists public.bc_pass_collect_cents(integer,text,integer);
create or replace function public.bc_pass_collect_cents(
  p_season integer, p_track text, p_level integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p public.profiles; v_cents integer; v_level integer; v_balance integer;
begin
  p := public.bc_require_official();
  if p_track not in ('free','paid') then raise exception 'trilha inválida'; end if;
  select cents into v_cents from public.blue_pass_cent_rewards
   where season=p_season and track=p_track and level=p_level;
  if v_cents is null then raise exception 'esse nível não paga centavos'; end if;
  select coalesce((select level from public.blue_pass_progress
                    where user_id=p.id and season=p_season),1) into v_level;
  if v_level < p_level then raise exception 'nível % ainda não alcançado', p_level; end if;
  if p_track='paid' and not exists (
       select 1 from public.blue_pass_purchases
        where user_id=p.id and season=p_season and status='paid') then
    raise exception 'trilha paga exige o BLUE PASS ativo';
  end if;
  -- PK (user,season,track,level): segunda coleta estoura e nada credita
  insert into public.blue_pass_claims (user_id, season, track, level, cents)
  values (p.id, p_season, p_track, p_level, v_cents);
  insert into public.wallets (user_id, balance_cents) values (p.id, v_cents)
  on conflict (user_id) do update
    set balance_cents = public.wallets.balance_cents + excluded.balance_cents,
        updated_at = now()
  returning balance_cents into v_balance;
  perform public.bc_money_log('coleta_centavos', p.id, v_cents, p_season,
                              jsonb_build_object('track',p_track,'level',p_level));
  return jsonb_build_object('credited_cents', v_cents, 'balance_cents', v_balance);
end $$;

-- ---------- RPC: pedir saque (mín. R$ 5,00, debita na hora) ----------
drop function if exists public.bc_wallet_request_withdraw(integer);
create or replace function public.bc_wallet_request_withdraw(p_amount_cents integer default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare p public.profiles; v_balance integer; v_amount integer; v_id uuid; v_pix text;
begin
  p := public.bc_require_official();
  select balance_cents, pix_key into v_balance, v_pix
    from public.wallets where user_id=p.id for update;
  if v_balance is null then raise exception 'carteira vazia'; end if;
  v_amount := coalesce(p_amount_cents, v_balance);
  if v_amount < 500 then raise exception 'saque mínimo de R$ 5,00'; end if;
  if v_amount > v_balance then raise exception 'saldo insuficiente'; end if;
  update public.wallets
     set balance_cents = balance_cents - v_amount, updated_at = now()
   where user_id = p.id;
  insert into public.wallet_withdrawals (user_id, amount_cents, pix_key)
  values (p.id, v_amount, v_pix) returning id into v_id;
  perform public.bc_money_log('saque_solicitado', p.id, v_amount, null,
                              jsonb_build_object('withdrawal_id', v_id));
  return jsonb_build_object('withdrawal_id', v_id, 'amount_cents', v_amount,
                            'balance_cents', v_balance - v_amount);
end $$;

-- ---------- RPC: confirmar saque pago (SÓ service_role) ----------
drop function if exists public.bc_wallet_confirm_withdraw(uuid);
create or replace function public.bc_wallet_confirm_withdraw(p_withdrawal_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare row public.wallet_withdrawals;
begin
  select * into row from public.wallet_withdrawals where id=p_withdrawal_id for update;
  if row.id is null then raise exception 'saque não encontrado'; end if;
  if row.status='paid' then return jsonb_build_object('status','paid','duplicate',true); end if;
  if row.status<>'pending' then raise exception 'saque % não está pendente', row.status; end if;
  update public.wallet_withdrawals set status='paid', paid_at=now() where id=row.id;
  perform public.bc_money_log('saque_pago', row.user_id, row.amount_cents, null,
                              jsonb_build_object('withdrawal_id', row.id));
  return jsonb_build_object('status','paid','withdrawal_id',row.id);
end $$;
revoke all on function public.bc_wallet_confirm_withdraw(uuid)
  from public, anon, authenticated;

-- jogador autenticado só chama as RPCs seguras
grant execute on function public.bc_pass_state(integer) to authenticated;
grant execute on function public.bc_pass_request_purchase(integer) to authenticated;
grant execute on function public.bc_pass_collect_cents(integer,text,integer) to authenticated;
grant execute on function public.bc_wallet_request_withdraw(integer) to authenticated;
revoke all on function public.bc_require_official() from public, anon, authenticated;
revoke all on function public.bc_money_log(text,uuid,integer,integer,jsonb)
  from public, anon, authenticated;

-- ===== LOJA PIX confirmação =====
-- BLUE CASH loja: Pix + confirmação ANTES de posse/equipar/estoque (24/12/2026)
-- Rodar no Supabase (SQL editor) DEPOIS de loja-compras-logs.sql.
-- Fluxo: front chama bc_loja_request_purchase -> pedido PENDENTE (não baixa
-- estoque, não concede item). Diretoria confere o Pix e confirma com
-- bc_loja_confirm_purchase(pedido_id) via service_role/bot -> só aí entra
-- em loja_compras (estoque), money_logs (#logs-dinheiro-site) e o front,
-- ao ver status 'confirmado', grava posse + equipa.
-- bc_loja_comprar (antiga) passa a RECUSAR item premium pago: sem Pix
-- confirmado ninguém ganha ficha/banner/entrada/moldura/especialidade.

create table if not exists public.loja_pedidos(
  id bigint generated always as identity primary key,
  bc_number int not null, item_id text not null,
  categoria text not null, modo text not null,
  valor_cents int, pontos int,
  status text not null default 'pendente'
    check (status in ('pendente','confirmado','recusado')),
  created_at timestamptz not null default now(),
  confirmed_at timestamptz);
alter table public.loja_pedidos enable row level security;
-- um pedido pendente por jogador+item (clique repetido não duplica)
create unique index if not exists loja_pedidos_pendente_unico
  on public.loja_pedidos(bc_number,item_id) where status='pendente';
-- sem policies: cliente só via RPC security definer.

-- preços atuais do site (teto R$ 23,00; passe R$ 8,90 é outro fluxo)
insert into public.loja_catalogo(item_id,nome,categoria,modo,valor_cents,pontos,estoque_total) values
  ('f-hello','Ficha Hello Kitty animada','ficha','premium',2300,null,3),
  ('f-kaneki','Ficha Kaneki Ken animada','ficha','premium',1990,null,3),
  ('f-kuromi-gif','Ficha Kuromi animada','ficha','premium',2190,null,3),
  ('f-hollow','Ficha Hollow Knight Ultimate','ficha','premium',1090,null,1),
  ('f-kuromi-dark','Ficha Kuromi Dark','ficha','premium',1090,null,null),
  ('f-uruma-v5','Ficha Uruma Shun Vingança em Tinta','ficha','premium',1990,null,5),
  ('f-subaru-gif-manga','Ficha Subaru Retorno da Morte','ficha','premium',1990,null,3),
  ('b-hello','Banner Hello Kitty Pink Animado','banner','premium',690,null,3),
  ('b-kuromi','Banner Kuromi Chaos Animado','banner','premium',590,null,null),
  ('entrada-v2-hello-kitty-dark','Entrada Hello Kitty Dark','entrada','premium',990,null,null),
  ('entrada-v2-glitch-fatal','Entrada Glitch Fatal','entrada','premium',1290,null,null)
on conflict (item_id) do update set nome=excluded.nome,
  categoria=excluded.categoria, modo=excluded.modo,
  valor_cents=excluded.valor_cents, pontos=excluded.pontos,
  estoque_total=excluded.estoque_total;

drop function if exists public.bc_loja_request_purchase(text,text,text);
create or replace function public.bc_loja_request_purchase(
  p_item_id text, p_categoria text, p_modo text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  v_bc int; v_item public.loja_catalogo%rowtype; v_pedido public.loja_pedidos%rowtype;
begin
  select bc_number into v_bc from public.profiles
   where id = auth.uid() and bc_number is not null
     and coalesce(banned,false) = false;
  if v_bc is null then raise exception 'so_jogador_oficial'; end if;
  select * into v_item from public.loja_catalogo
   where item_id = p_item_id and categoria = p_categoria and modo = p_modo;
  if not found then raise exception 'item_fora_do_catalogo'; end if;
  if exists (select 1 from public.loja_compras
              where bc_number = v_bc and item_id = p_item_id) then
    return jsonb_build_object('status','confirmado','item_id',p_item_id);
  end if;
  insert into public.loja_pedidos(bc_number,item_id,categoria,modo,valor_cents,pontos)
  values (v_bc, v_item.item_id, v_item.categoria, v_item.modo,
          v_item.valor_cents, v_item.pontos)
  on conflict (bc_number,item_id) where status='pendente' do nothing
  returning * into v_pedido;
  if v_pedido.id is null then
    select * into v_pedido from public.loja_pedidos
     where bc_number = v_bc and item_id = p_item_id and status = 'pendente';
  end if;
  return jsonb_build_object('status','pendente','pedido_id',v_pedido.id,
    'item_id',p_item_id,'valor_cents',v_item.valor_cents);
end $$;
revoke all on function public.bc_loja_request_purchase(text,text,text) from public;
grant execute on function public.bc_loja_request_purchase(text,text,text) to authenticated;

-- SÓ diretoria/bot (service_role): confirma o Pix, baixa estoque e loga.
drop function if exists public.bc_loja_confirm_purchase(bigint);
create or replace function public.bc_loja_confirm_purchase(p_pedido_id bigint)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  v_pedido public.loja_pedidos%rowtype; v_item public.loja_catalogo%rowtype;
  v_usuario text; v_vendidas int;
begin
  select * into v_pedido from public.loja_pedidos
   where id = p_pedido_id for update;
  if not found then raise exception 'pedido_nao_encontrado'; end if;
  if v_pedido.status = 'confirmado' then
    return jsonb_build_object('status','confirmado','pedido_id',p_pedido_id);
  end if;
  if v_pedido.status <> 'pendente' then raise exception 'pedido_nao_pendente'; end if;
  select * into v_item from public.loja_catalogo where item_id = v_pedido.item_id;
  perform pg_advisory_xact_lock(hashtext('loja:' || v_pedido.item_id));
  if v_item.estoque_total is not null then
    select count(*) into v_vendidas from public.loja_compras
     where item_id = v_pedido.item_id;
    if v_vendidas >= v_item.estoque_total then raise exception 'esgotada'; end if;
  end if;
  insert into public.loja_compras(bc_number,item_id,categoria,modo,valor_cents,pontos)
  values (v_pedido.bc_number, v_pedido.item_id, v_pedido.categoria,
          v_pedido.modo, v_pedido.valor_cents, v_pedido.pontos)
  on conflict (bc_number,item_id) do nothing;
  select display_name into v_usuario from public.profiles
   where bc_number = v_pedido.bc_number;
  insert into public.money_logs(bc_number,usuario,tipo,valor_cents,detalhe)
  values (v_pedido.bc_number, v_usuario, 'compra_loja_confirmada',
          v_pedido.valor_cents,
          jsonb_build_object('item_id',v_pedido.item_id,'item_nome',v_item.nome,
            'categoria',v_pedido.categoria,'modo',v_pedido.modo,
            'pedido_id',p_pedido_id));
  update public.loja_pedidos
     set status='confirmado', confirmed_at=now() where id = p_pedido_id;
  return jsonb_build_object('status','confirmado','pedido_id',p_pedido_id,
    'item_id',v_pedido.item_id,'bc_number',v_pedido.bc_number);
end $$;
revoke all on function public.bc_loja_confirm_purchase(bigint) from public;
revoke all on function public.bc_loja_confirm_purchase(bigint) from authenticated;
-- sem grant p/ authenticated: só service_role (bot/diretoria) confirma.

-- Fecha a porta antiga: bc_loja_comprar só p/ grátis/pontos com saldo.
drop function if exists public.bc_loja_comprar(text,text,text);
create or replace function public.bc_loja_comprar(
  p_item_id text, p_categoria text, p_modo text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare
  v_bc int; v_usuario text; v_item public.loja_catalogo%rowtype;
  v_vendidas int; v_pontos int;
begin
  select bc_number, display_name into v_bc, v_usuario
    from public.profiles
   where id = auth.uid() and bc_number is not null
     and coalesce(banned,false) = false;
  if v_bc is null then raise exception 'so_jogador_oficial'; end if;
  select * into v_item from public.loja_catalogo
   where item_id = p_item_id and categoria = p_categoria and modo = p_modo;
  if not found then raise exception 'item_fora_do_catalogo'; end if;
  if v_item.modo = 'premium' and coalesce(v_item.valor_cents,0) > 0 then
    raise exception 'pagamento_pix_pendente';
  end if;
  if coalesce(v_item.pontos,0) > 0 then
    select points into v_pontos from public.player_points where bc_number = v_bc;
    if coalesce(v_pontos,0) < v_item.pontos then
      raise exception 'pontos_insuficientes';
    end if;
  end if;
  perform pg_advisory_xact_lock(hashtext('loja:' || p_item_id));
  if v_item.estoque_total is not null then
    select count(*) into v_vendidas from public.loja_compras where item_id = p_item_id;
    if v_vendidas >= v_item.estoque_total then raise exception 'esgotada'; end if;
  end if;
  insert into public.loja_compras(bc_number,item_id,categoria,modo,valor_cents,pontos)
  values (v_bc, v_item.item_id, v_item.categoria, v_item.modo,
          v_item.valor_cents, v_item.pontos)
  on conflict (bc_number,item_id) do nothing;
  insert into public.money_logs(bc_number,usuario,tipo,valor_cents,detalhe)
  values (v_bc, v_usuario, 'resgate_loja', v_item.valor_cents,
          jsonb_build_object('item_id',v_item.item_id,'item_nome',v_item.nome,
            'categoria',v_item.categoria,'modo',v_item.modo,'pontos',v_item.pontos));
  return jsonb_build_object('ok',true,'item_id',v_item.item_id,
    'valor_cents',v_item.valor_cents,'pontos',v_item.pontos);
end $$;
revoke all on function public.bc_loja_comprar(text,text,text) from public;
grant execute on function public.bc_loja_comprar(text,text,text) to authenticated;

-- ===== KIT EVENTO =====
-- BLUE CASH — kit de evento completo no servidor (26/12/2026, v2).
-- Rodar no Supabase SQL Editor. Idempotente, não apaga nada.
--
-- Por que v2: player_extras NÃO tem coluna banners (conferido 26/12:
-- bc_number, titles, awards, specialties, fichas, updated_at), então o
-- evento-kit-coleta.sql antigo falharia. Este cria banners/molduras,
-- troca a RPC para conceder ficha+banner+moldura e concede
-- retroativamente o kit inteiro a quem já está em event_claims.
-- Quem clicou em coletar antes de 26/12 20:35 não entrou em
-- event_claims (a RPC nunca era chamada pelo front); essas pessoas são
-- recuperadas pelo front no próximo login (sync retroativo), sem
-- precisar recoletar — e esta RPC passa a gravar o kit completo.

alter table public.player_extras
  add column if not exists banners  jsonb not null default '[]'::jsonb,
  add column if not exists molduras jsonb not null default '[]'::jsonb;

drop function if exists public.coletar_ficha_evento(text);
create or replace function public.coletar_ficha_evento(p_ficha text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_bc integer;
  v_banned boolean;
  v_banner text;
  v_moldura text;
  v_ini timestamptz;
  v_fim timestamptz;
begin
  if v_uid is null then
    raise exception 'Entre com o Discord para coletar.';
  end if;

  if p_ficha = 'ficha-natal-2026' then
    v_banner := 'banner-natalino-noite-magica';
    v_moldura := 'moldura-v2-natal-noite-magica';
    v_ini := '2026-12-25 00:00:00-03'::timestamptz;
    v_fim := '2027-01-05 23:59:59-03'::timestamptz;
  elsif p_ficha = 'ficha-ano-novo-2027' then
    v_banner := 'banner-ano-novo-reveillon';
    v_moldura := 'moldura-reveillon-2027';
    v_ini := '2027-01-01 00:00:00-03'::timestamptz;
    v_fim := '2027-01-05 23:59:59-03'::timestamptz;
  else
    raise exception 'Ficha de evento desconhecida.';
  end if;

  if now() < v_ini then
    raise exception 'A coleta ainda não abriu.';
  end if;
  if now() > v_fim then
    raise exception 'O prazo de coleta já encerrou. Quem não coletou, perdeu.';
  end if;

  select bc_number, coalesce(banned, false)
    into v_bc, v_banned
    from public.profiles
   where id = v_uid;

  if v_bc is null then
    raise exception 'Só jogador oficial aprovado coleta.';
  end if;
  if v_banned then
    raise exception 'Conta banida não coleta.';
  end if;

  insert into public.event_claims (bc_number, ficha, user_id)
  values (v_bc, p_ficha, v_uid)
  on conflict (bc_number, ficha) do nothing;

  insert into public.player_extras (bc_number, fichas, banners, molduras)
  values (v_bc, jsonb_build_array(p_ficha),
          jsonb_build_array(v_banner), jsonb_build_array(v_moldura))
  on conflict (bc_number) do update set
    fichas = (select jsonb_agg(distinct x) from jsonb_array_elements(
      coalesce(player_extras.fichas, '[]'::jsonb) || jsonb_build_array(p_ficha)) x),
    banners = (select jsonb_agg(distinct x) from jsonb_array_elements(
      coalesce(player_extras.banners, '[]'::jsonb) || jsonb_build_array(v_banner)) x),
    molduras = (select jsonb_agg(distinct x) from jsonb_array_elements(
      coalesce(player_extras.molduras, '[]'::jsonb) || jsonb_build_array(v_moldura)) x);

  return jsonb_build_object('ok', true, 'ficha', p_ficha,
    'banner', v_banner, 'moldura', v_moldura, 'bc_number', v_bc);
end;
$$;

revoke all on function public.coletar_ficha_evento(text) from public, anon;
grant execute on function public.coletar_ficha_evento(text) to authenticated;

-- Retroativo: quem já coletou (event_claims) recebe banner+moldura também.
insert into public.player_extras (bc_number, fichas, banners, molduras)
select c.bc_number,
       jsonb_build_array(c.ficha),
       jsonb_build_array(case c.ficha
         when 'ficha-natal-2026' then 'banner-natalino-noite-magica'
         else 'banner-ano-novo-reveillon' end),
       jsonb_build_array(case c.ficha
         when 'ficha-natal-2026' then 'moldura-v2-natal-noite-magica'
         else 'moldura-reveillon-2027' end)
  from public.event_claims c
on conflict (bc_number) do update set
  fichas = (select jsonb_agg(distinct x) from jsonb_array_elements(
    coalesce(player_extras.fichas, '[]'::jsonb) || excluded.fichas) x),
  banners = (select jsonb_agg(distinct x) from jsonb_array_elements(
    coalesce(player_extras.banners, '[]'::jsonb) || excluded.banners) x),
  molduras = (select jsonb_agg(distinct x) from jsonb_array_elements(
    coalesce(player_extras.molduras, '[]'::jsonb) || excluded.molduras) x);

-- Conferência (somente leitura):
-- select bc_number, ficha, claimed_at from public.event_claims order by claimed_at;
-- select bc_number, fichas, banners, molduras from public.player_extras
--  where fichas @> '["ficha-natal-2026"]'::jsonb;

-- ---------- minhas compras confirmadas (front sincroniza posse) ----------
drop function if exists public.bc_minhas_compras();
create or replace function public.bc_minhas_compras()
returns table(item_id text,categoria text,modo text,created_at timestamptz)
language sql security definer set search_path=public as $$
  select c.item_id,c.categoria,c.modo,c.created_at
  from public.loja_compras c
  join public.profiles p on p.bc_number=c.bc_number
  where p.id=auth.uid();
$$;
revoke all on function public.bc_minhas_compras() from public,anon;
grant execute on function public.bc_minhas_compras() to authenticated;

-- ---------- doação/compra paga via pedidos -> log (se a tabela existir) ----------
do $$ begin
  if to_regclass('public.pedidos') is not null then
    execute $f$
      create or replace function public.bc_log_pedido_pago() returns trigger
      language plpgsql security definer set search_path=public as $b$
      declare j jsonb := to_jsonb(new); v_tipo text; v_valor integer; v_nome text;
      begin
        if coalesce(j->>'status','') <> 'pago' then return new; end if;
        if tg_op='UPDATE' and coalesce(to_jsonb(old)->>'status','')='pago' then return new; end if;
        v_tipo := case when coalesce(j->>'tipo','')='doacao' then 'doacao' else 'compra_loja' end;
        v_valor := coalesce((j->>'valor_cents')::integer,
          round(coalesce((j->>'valor_reais')::numeric,(j->>'valor')::numeric,0)*100)::integer,0);
        v_nome := coalesce(j->>'nome',j->>'display_name',j->>'username','jogador');
        insert into public.money_logs(kind,tipo,username,usuario,amount_cents,valor_cents,meta,detalhe)
        values(v_tipo,v_tipo,v_nome,v_nome,v_valor,v_valor,
          jsonb_build_object('pedido',j->>'id','item',j->>'item_id'),
          jsonb_build_object('pedido',j->>'id','item',j->>'item_id'));
        return new;
      end $b$;
    $f$;
    execute 'drop trigger if exists trg_bc_log_pedido_pago on public.pedidos';
    execute 'create trigger trg_bc_log_pedido_pago after insert or update of status on public.pedidos for each row execute function public.bc_log_pedido_pago()';
  end if;
end $$;

-- ---------- teste de log (SÓ service_role/bot; jogador não chama) ----------
drop function if exists public.bc_log_teste();
create or replace function public.bc_log_teste()
returns bigint language sql security definer set search_path=public as $$
  insert into public.money_logs(kind,tipo,username,usuario,amount_cents,valor_cents,meta,detalhe)
  values('teste_log','teste_log','TESTE','TESTE',0,0,'{"origem":"teste"}','{"origem":"teste"}')
  returning id;
$$;
revoke all on function public.bc_log_teste() from public,anon,authenticated;

-- preços especialidade = site atual (teto R$23)
update public.loja_catalogo set valor_cents=990 where item_id in
 ('esp-imperador','esp-lenda','esp-2qn','esp-xitado','esp-xit-puro','esp-blatando','esp-easy-p','esp-predador-p');
update public.loja_catalogo set valor_cents=1490 where item_id='esp-ego-supremo';
update public.loja_catalogo set valor_cents=490 where item_id in ('esp-cacador-p','esp-muralha-p');
update public.loja_catalogo set valor_cents=790 where item_id in ('esp-headshot-p','esp-rushador-p');
