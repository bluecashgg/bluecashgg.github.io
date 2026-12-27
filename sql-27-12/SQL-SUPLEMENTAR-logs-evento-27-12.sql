-- ============================================================
-- BLUE CASH — SQL SUPLEMENTAR 27/12/2026: LOG DE COLETA DE EVENTO
-- Rodar no Supabase SQL Editor DEPOIS do
-- SQL-UNICO-logs-loja-passe-kit-27-12.sql (precisa de money_logs
-- e da RPC coletar_ficha_evento já criadas). Idempotente: pode
-- rodar de novo sem duplicar nada.
--
-- O que faz:
--  1) Libera kind/tipo 'coleta_evento' em money_logs.
--  2) Troca coletar_ficha_evento pela mesma RPC do SQL único,
--     com UMA adição: grava 1 money_log 'coleta_evento' por
--     jogador+ficha (Natal/Ano Novo), com bc_number, username,
--     ficha, banner, moldura e nome do evento em meta/detalhe.
--     O bot lê money_logs e posta no Discord (#logs-eventos se
--     existir, senão #logs-dinheiro-site).
--
-- Anti-duplicação (3 travas):
--  - advisory lock por jogador+ficha dentro da transação;
--  - insert só se ainda NÃO existe log 'coleta_evento' daquele
--    bc_number+ficha (recoleta, retroativo do front no login e
--    clique repetido NÃO geram log novo);
--  - quem coletou ANTES deste SQL e chamar a RPC de novo pelo
--    sync retroativo do front gera o log uma única vez (a
--    coleta dele passa a aparecer pros diretores, sem repetir).
--
-- Front: NADA muda. Mesma assinatura coletar_ficha_evento(text)
-- e mesmo retorno (só ganha o campo extra 'log_novo').
-- ============================================================

-- 1) kind 'coleta_evento' permitido (mesma lista do SQL único + ele)
alter table public.money_logs drop constraint if exists money_logs_kind_check;
alter table public.money_logs add constraint money_logs_kind_check check (kind is null or kind in
  ('compra_passe_pendente','compra_passe','coleta_centavos','saque_solicitado','saque_pago',
   'compra_loja','compra_loja_pendente','compra_loja_confirmada','resgate_loja',
   'doacao','doacao_pendente','teste_log','coleta_evento'));

-- 2) RPC idêntica à do SQL único + log de coleta 1x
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
  v_usuario text;
  v_banner text;
  v_moldura text;
  v_evento text;
  v_ini timestamptz;
  v_fim timestamptz;
  v_log_novo boolean := false;
  v_rows integer := 0;
begin
  if v_uid is null then
    raise exception 'Entre com o Discord para coletar.';
  end if;

  if p_ficha = 'ficha-natal-2026' then
    v_banner := 'banner-natalino-noite-magica';
    v_moldura := 'moldura-v2-natal-noite-magica';
    v_evento := 'Natal — Edição Limitada';
    v_ini := '2026-12-25 00:00:00-03'::timestamptz;
    v_fim := '2027-01-05 23:59:59-03'::timestamptz;
  elsif p_ficha = 'ficha-ano-novo-2027' then
    v_banner := 'banner-ano-novo-reveillon';
    v_moldura := 'moldura-reveillon-2027';
    v_evento := 'Ano Novo — Réveillon';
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

  select bc_number, coalesce(banned, false), display_name
    into v_bc, v_banned, v_usuario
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

  -- LOG DISCORD: 1x por jogador+ficha, nunca duplicado.
  perform pg_advisory_xact_lock(hashtext('coleta_evento:' || v_bc || ':' || p_ficha));
  insert into public.money_logs
    (kind, tipo, user_id, bc_number, username, usuario,
     amount_cents, valor_cents, meta, detalhe)
  select 'coleta_evento', 'coleta_evento', v_uid, v_bc,
         coalesce(v_usuario, 'jogador'), coalesce(v_usuario, 'jogador'),
         0, 0,
         jsonb_build_object('evento', v_evento, 'ficha', p_ficha,
                            'banner', v_banner, 'moldura', v_moldura),
         jsonb_build_object('evento', v_evento, 'ficha', p_ficha,
                            'banner', v_banner, 'moldura', v_moldura)
   where not exists (
     select 1 from public.money_logs m
      where m.kind = 'coleta_evento'
        and m.bc_number = v_bc
        and m.meta->>'ficha' = p_ficha);
  get diagnostics v_rows = row_count;
  v_log_novo := coalesce(v_rows, 0) > 0;

  return jsonb_build_object('ok', true, 'ficha', p_ficha,
    'banner', v_banner, 'moldura', v_moldura, 'bc_number', v_bc,
    'log_novo', v_log_novo);
end;
$$;

revoke all on function public.coletar_ficha_evento(text) from public, anon;
grant execute on function public.coletar_ficha_evento(text) to authenticated;

-- Conferência (somente leitura):
-- select id, bc_number, username, meta, created_at, discord_sent_at
--   from public.money_logs where kind = 'coleta_evento' order by id;
