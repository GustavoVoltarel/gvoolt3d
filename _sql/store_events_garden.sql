begin;
-- GVolt Garden: métricas opcionais da coleção, sem dados de contato.
alter table public.store_events
  drop constraint store_events_page_check,
  add constraint store_events_page_check check (page in ('index','product','personalizados','sazonais','pets','garden'));

create policy events_collect_garden on public.store_events for insert to anon,authenticated
with check (
  page = 'garden' and source in ('direto','instagram','google','facebook','outros_sites','campanha')
  and (
    (event_type in ('page_view','whatsapp_click') and product_id is null)
    or (event_type in ('product_view','whatsapp_click') and product_id is not null
        and product_id in ('guardiao','casinha','coruja','gatinho','zumbi','natal','cano','robo','soldado','capacete'))
  )
);
commit;
