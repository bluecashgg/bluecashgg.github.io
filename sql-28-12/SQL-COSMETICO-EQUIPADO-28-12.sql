-- BLUE CASH 28/12/2026 — banner/moldura equipados persistem no servidor.
-- O estado equipado vivia só no navegador e sumia no reload.
-- Agora fica em player_extras e o site restaura ao abrir o perfil.
alter table public.player_extras
  add column if not exists banner_equip text,
  add column if not exists moldura_equip text;

create or replace function public.set_my_cosmetico(p_banner text default null, p_moldura text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  did text := public.my_discord_id();
  bc int;
  v_banners jsonb;
  v_molduras jsonb;
begin
  if auth.uid() is null or did is null then
    raise exception 'Entre com o Discord para editar o perfil.';
  end if;
  select bc_number into bc from public.player_links where discord_id = did;
  if bc is null then
    raise exception 'Seu Discord ainda não está ligado a uma ficha. Fale com a diretoria.';
  end if;
  select coalesce(banners,'[]'::jsonb), coalesce(molduras,'[]'::jsonb)
    into v_banners, v_molduras
    from public.player_extras where bc_number = bc;
  if p_banner is not null and p_banner <> '' and not (coalesce(v_banners,'[]'::jsonb) ? p_banner) then
    raise exception 'Esse banner não está na sua coleção.';
  end if;
  if p_moldura is not null and p_moldura <> '' and not (coalesce(v_molduras,'[]'::jsonb) ? p_moldura) then
    raise exception 'Essa moldura não está na sua coleção.';
  end if;
  insert into public.player_extras as t (bc_number, banner_equip, moldura_equip, updated_at)
  values (bc, nullif(p_banner,''), nullif(p_moldura,''), now())
  on conflict (bc_number) do update set
    banner_equip = case when p_banner is null then t.banner_equip else nullif(p_banner,'') end,
    moldura_equip = case when p_moldura is null then t.moldura_equip else nullif(p_moldura,'') end,
    updated_at = now();
  return jsonb_build_object('ok', true, 'bc', bc);
end;
$$;
revoke all on function public.set_my_cosmetico(text, text) from public, anon;
grant execute on function public.set_my_cosmetico(text, text) to authenticated;

select bc_number, banners, molduras, banner_equip, moldura_equip
  from public.player_extras order by bc_number;
