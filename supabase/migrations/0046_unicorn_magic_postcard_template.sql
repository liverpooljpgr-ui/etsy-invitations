-- "Unicorn Magic" (slug unicorn-magic-birthday): the third postcard, a unicorn birthday party.
insert into public.templates (slug, name, description, current_version, supported_features, default_theme)
select 'unicorn-magic-birthday', 'Unicorn Magic', 'Children''s birthday postcard: it flips to one screen with unicorns and rainbows, the details, directions and the reply.', current_version, supported_features, default_theme
from public.templates where slug = 'party-animals-birthday'
on conflict (slug) do nothing;
