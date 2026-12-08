-- "Princess Castle" (slug princess-castle-birthday): the fifth postcard, a princess birthday.
insert into public.templates (slug, name, description, current_version, supported_features, default_theme)
select 'princess-castle-birthday', 'Princess Castle', 'Children''s birthday postcard: it flips to one screen with princesses and a castle, the details, directions and the reply.', current_version, supported_features, default_theme
from public.templates where slug = 'party-animals-birthday'
on conflict (slug) do nothing;
