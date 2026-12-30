-- Registro do SQL já aplicado em produção em 30/12/2026. Não executar novamente.
-- New public page and one comparison event per example. No changes to grants or read policies.
alter table public.store_events
  drop constraint store_events_page_check,
  drop constraint store_events_event_type_check,
  add constraint store_events_page_check check
    (page in ('index','product','personalizados','sazonais','pets')),
  add constraint store_events_event_type_check check (
    event_type in ('page_view','product_view','whatsapp_click','custom_quote_start','custom_quote_submit')
    or (event_type = 'pet_compare' and page = 'pets' and product_id is not null
        and product_id in ('simba','john','pandora','apolo','nuria','snoop'))
  );

-- Keep the existing page policies intact. Pet comparisons are restricted by the constraint above.
create policy events_collect_pets on public.store_events
  for insert to anon, authenticated
  with check (
    page = 'pets'
    and source in ('direto','instagram','google','facebook','outros_sites','campanha')
    and (
      (event_type in ('page_view','whatsapp_click','custom_quote_start','custom_quote_submit') and product_id is null)
      or (event_type='pet_compare' and product_id in ('simba','john','pandora','apolo','nuria','snoop'))
    )
  );
