-- "Green Christmas Door" (slug green-christmas-door): a Christmas dinner invitation. A festive front door at night on the cover
-- (twinkling lights, flickering lanterns, a swaying wreath; tapped, it is knocked and swings open into warm light), then a cosy
-- window inside the house with the words on the wall, a turning record, and a card with the details and the reply.
insert into public.templates (slug, name, description, current_version, supported_features, default_theme)
select 'green-christmas-door', 'Green Christmas Door', 'Christmas dinner invitation: tap the front door to knock and step inside, then a cosy window with your invitation and the reply.', current_version, supported_features, default_theme
from public.templates where slug = 'christmas-party'
on conflict (slug) do nothing;
