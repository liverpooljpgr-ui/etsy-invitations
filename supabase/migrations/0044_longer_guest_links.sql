-- Guest links are the design's name and whose invitation it is ("country-dahlia-wedding-website-anna-and-daniel"),
-- which can be longer than the 40 characters allowed until now.
alter table public.invitations drop constraint if exists invitations_slug_check;
alter table public.invitations add constraint invitations_slug_check check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 80);
