-- BLUE CASH 28/12/2026 — perfil + kit de evento de verdade.
-- Causas achadas no banco:
-- 1) coletar_ficha_evento antiga dependia do tema sazonal do app
--    (desligado) e só concedia a ficha: sem banner, moldura e título.
-- 2) set_my_prefs confere a coleção em player_grants.fichas, e a ficha
--    de evento nunca caía lá: "Essa ficha não está na sua coleção".
-- 3) set_my_banner só aceitava caminho do próprio Discord, recusando
--    o banner oficial em assets/: equipava no toast e não no perfil.
-- Idempotente. Não apaga nada.

create or replace function public.coletar_ficha_evento(p_ficha text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  did text := public.my_discord_id();
  bc int;
  v_banner text;
  v_moldura text;
  v_ini timestamptz;
  v_fim timestamptz;
  v_titulo jsonb;
begin
  if auth.uid() is null or did is null then
    raise exception 'Entre com o Discord para coletar a ficha.';
  end if;
  select bc_number into bc from public.player_links where discord_id = did;
  if bc is null then
    raise exception 'Seu Discord ainda não está ligado a uma ficha. Fale com a diretoria.';
  end if;
  if exists (select 1 from public.profiles where discord_id = did and banned) then
    raise exception 'Sua conta está suspensa.';
  end if;

  if p_ficha = 'ficha-natal-2026' then
    v_banner := 'banner-natalino-noite-magica';
    v_moldura := 'moldura-v2-natal-noite-magica';
    v_ini := '2026-12-25 00:00:00-03'::timestamptz;
    v_fim := '2027-01-05 23:59:59-03'::timestamptz;
    v_titulo := '{"n":"Natal 2026 — Edição Limitada","s":"Coletou o kit do evento de Natal 2026","d":"2026","k":"evento"}'::jsonb;
  elsif p_ficha = 'ficha-ano-novo-2027' then
    v_banner := 'banner-ano-novo-reveillon';
    v_moldura := 'moldura-reveillon-2027';
    v_ini := '2027-01-01 00:00:00-03'::timestamptz;
    v_fim := '2027-01-05 23:59:59-03'::timestamptz;
    v_titulo := '{"n":"Ano Novo 2027 — Réveillon","s":"Coletou o kit do evento de Ano Novo 2027","d":"2027","k":"evento"}'::jsonb;
  else
    raise exception 'Ficha de evento desconhecida.';
  end if;
  if now() < v_ini then raise exception 'A coleta ainda não abriu.'; end if;
  if now() > v_fim then raise exception 'O prazo de coleta já encerrou. Quem não coletou, perdeu.'; end if;

  insert into public.event_claims (bc_number, ficha)
  values (bc, p_ficha)
  on conflict (bc_number, ficha) do nothing;

  insert into public.player_extras as t (bc_number, fichas, banners, molduras, titles, updated_at)
  values (bc, jsonb_build_array(p_ficha), jsonb_build_array(v_banner),
          jsonb_build_array(v_moldura), jsonb_build_array(v_titulo), now())
  on conflict (bc_number) do update set
    fichas = (select jsonb_agg(distinct x) from jsonb_array_elements(
      coalesce(t.fichas,'[]'::jsonb) || jsonb_build_array(p_ficha)) x),
    banners = (select jsonb_agg(distinct x) from jsonb_array_elements(
      coalesce(t.banners,'[]'::jsonb) || jsonb_build_array(v_banner)) x),
    molduras = (select jsonb_agg(distinct x) from jsonb_array_elements(
      coalesce(t.molduras,'[]'::jsonb) || jsonb_build_array(v_moldura)) x),
    titles = case when coalesce(t.titles,'[]'::jsonb) @> jsonb_build_array(v_titulo)
      then coalesce(t.titles,'[]'::jsonb)
      else coalesce(t.titles,'[]'::jsonb) || jsonb_build_array(v_titulo) end,
    updated_at = now();

  -- coleção que o set_my_prefs confere ao equipar
  insert into public.player_grants as g (discord_id, fichas)
  values (did, jsonb_build_array(p_ficha))
  on conflict (discord_id) do update set
    fichas = (select jsonb_agg(distinct x) from jsonb_array_elements(
      coalesce(g.fichas,'[]'::jsonb) || jsonb_build_array(p_ficha)) x);

  return jsonb_build_object('ok', true, 'bc', bc, 'ficha', p_ficha,
    'banner', v_banner, 'moldura', v_moldura);
end;
$$;
revoke all on function public.coletar_ficha_evento(text) from public, anon;
grant execute on function public.coletar_ficha_evento(text) to authenticated;

-- banner oficial da org (assets) também equipa; upload próprio continua
create or replace function public.set_my_banner(p_path text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  did text := public.my_discord_id();
  bc int;
begin
  if auth.uid() is null or did is null then
    raise exception 'Entre com o Discord para editar o perfil.';
  end if;
  select bc_number into bc from public.player_links where discord_id = did;
  if bc is null then
    raise exception 'Seu Discord ainda não está ligado a uma ficha. Fale com a diretoria.';
  end if;
  if p_path is not null and p_path <> '' and not (
       p_path like did || '/%'
    or p_path ~ '^assets/eventos/banner-[a-z0-9-]+\.webp$'
    or p_path ~ '^assets/catalogo-gfx/banners/[a-z0-9-]+\.webp$'
    or p_path ~ '^banners/perfil/(arquivados-futuros-passes/)?banner-[a-z0-9-]+\.webp$'
  ) or p_path like '%..%' or length(coalesce(p_path,'')) > 200 then
    raise exception 'Banner inválido.';
  end if;
  insert into public.player_banners (bc_number, banner_url, atualizado_em)
  values (bc, nullif(p_path,''), now())
  on conflict (bc_number) do update
    set banner_url = excluded.banner_url, atualizado_em = now();
end;
$$;
revoke all on function public.set_my_banner(text) from public, anon;
grant execute on function public.set_my_banner(text) to authenticated;

-- retroativo: quem já está em event_claims recebe kit + título +
-- ficha na coleção equipável, sem recoletar
insert into public.player_extras as t (bc_number, fichas, banners, molduras, titles, updated_at)
select c.bc_number,
       jsonb_build_array(c.ficha),
       jsonb_build_array(case c.ficha when 'ficha-natal-2026'
         then 'banner-natalino-noite-magica' else 'banner-ano-novo-reveillon' end),
       jsonb_build_array(case c.ficha when 'ficha-natal-2026'
         then 'moldura-v2-natal-noite-magica' else 'moldura-reveillon-2027' end),
       jsonb_build_array(case c.ficha when 'ficha-natal-2026'
         then '{"n":"Natal 2026 — Edição Limitada","s":"Coletou o kit do evento de Natal 2026","d":"2026","k":"evento"}'::jsonb
         else '{"n":"Ano Novo 2027 — Réveillon","s":"Coletou o kit do evento de Ano Novo 2027","d":"2027","k":"evento"}'::jsonb end),
       now()
  from public.event_claims c
on conflict (bc_number) do update set
  fichas = (select jsonb_agg(distinct x) from jsonb_array_elements(
    coalesce(t.fichas,'[]'::jsonb) || excluded.fichas) x),
  banners = (select jsonb_agg(distinct x) from jsonb_array_elements(
    coalesce(t.banners,'[]'::jsonb) || excluded.banners) x),
  molduras = (select jsonb_agg(distinct x) from jsonb_array_elements(
    coalesce(t.molduras,'[]'::jsonb) || excluded.molduras) x),
  titles = case when coalesce(t.titles,'[]'::jsonb) @> excluded.titles
    then coalesce(t.titles,'[]'::jsonb)
    else coalesce(t.titles,'[]'::jsonb) || excluded.titles end,
  updated_at = now();

insert into public.player_grants as g (discord_id, fichas)
select l.discord_id, jsonb_build_array(c.ficha)
  from public.event_claims c
  join public.player_links l on l.bc_number = c.bc_number
on conflict (discord_id) do update set
  fichas = (select jsonb_agg(distinct x) from jsonb_array_elements(
    coalesce(g.fichas,'[]'::jsonb) || excluded.fichas) x);

-- conferência
select bc_number, ficha, claimed_at from public.event_claims order by claimed_at;
select bc_number, fichas, banners, molduras, titles from public.player_extras
 where fichas @> '["ficha-natal-2026"]'::jsonb order by bc_number;
select discord_id, fichas from public.player_grants
 where fichas @> '["ficha-natal-2026"]'::jsonb;
