-- How many times each demo was opened, per day. page: 'list' (the demos gallery) or a template slug.
create table if not exists demo_views (
  page text not null,
  day date not null default (now() at time zone 'utc')::date,
  views integer not null default 0,
  primary key (page, day)
);
-- no policies: only the server (service role) reads and writes it
alter table demo_views enable row level security;

create or replace function hit_demo_view(p_page text) returns void
language sql security definer set search_path = public as $$
  insert into demo_views (page, views) values (p_page, 1)
  on conflict (page, day) do update set views = demo_views.views + 1;
$$;
revoke all on function hit_demo_view(text) from public, anon, authenticated;
grant execute on function hit_demo_view(text) to service_role;
