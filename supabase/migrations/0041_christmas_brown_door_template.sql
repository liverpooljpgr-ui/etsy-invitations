-- "Christmas Brown Door" (slug christmas-brown-door): a Christmas dinner invitation. An arched wooden double door at night on the cover
-- (snow, twinkling garland lights, a gas lamp, a red bow with a little bell that stirs and rings), tapped it opens into warm light; then
-- the window page with the words and a card with the details and the reply.
insert into public.templates (slug, name, description, current_version, supported_features, default_theme)
select 'christmas-brown-door', 'Christmas Brown Door', 'Christmas dinner invitation: tap the arched front door to knock and step inside, then your invitation and the reply.', current_version, supported_features, default_theme
from public.templates where slug = 'christmas-party'
on conflict (slug) do nothing;
