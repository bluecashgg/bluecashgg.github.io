-- BLUE CASH 27/12: equipar ficha de evento sem 'não está na sua coleção'.
-- Rodar DEPOIS do SQL único e do suplementar de logs. Idempotente.

-- ===== Equipar ficha de evento (print Venom 27/12 15:01) =====
-- set_my_prefs recusava "Essa ficha não está na sua coleção" para
-- ficha-natal-2026: a ficha de evento não existia em shop_items, que é
-- o catálogo que a validação de equipar consulta. Registra as duas
-- fichas de evento (status evento, sem venda) e garante a posse em
-- player_extras para quem já está em event_claims. Idempotente.
insert into public.shop_items (id, name, template, tier, status, kind)
values
  ('ficha-natal-2026', 'Ficha Natal — Edição Limitada', 'natal', 'limitada', 'evento', 'sazonal'),
  ('ficha-ano-novo-2027', 'Ficha Ano Novo — Réveillon 2027', 'anonovo', 'limitada', 'evento', 'sazonal')
on conflict (id) do update set
  name = excluded.name, template = excluded.template;

insert into public.player_extras (bc_number, fichas)
select c.bc_number, jsonb_build_array(c.ficha)
  from public.event_claims c
on conflict (bc_number) do update set
  fichas = (select jsonb_agg(distinct x) from jsonb_array_elements(
    coalesce(player_extras.fichas, '[]'::jsonb) || excluded.fichas) x);
