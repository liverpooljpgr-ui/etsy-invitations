-- "Christmas New York" (slug christmas-new-york): a Christmas party invitation on the Christmas Amsterdam screens, in New York at blue hour:
-- a plaid present with a jingle bell on a white cover, brownstones with a taxi carrying a tree and walkers, a little park by the Chrysler Building
-- with a lit Christmas tree, the reply under the star.
insert into public.templates (slug, name, description, current_version, supported_features, default_theme)
select 'christmas-new-york', 'Christmas New York', 'Christmas party invitation: tap the present, then walk down a New York street at dusk, see the details by a Christmas tree in a little park and reply under the star.', current_version, supported_features, default_theme
from public.templates where slug = 'christmas-party'
on conflict (slug) do nothing;
