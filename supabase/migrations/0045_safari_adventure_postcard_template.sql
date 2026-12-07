-- "Safari Adventure" (slug safari-adventure-birthday): the second postcard, a boy's birthday with safari friends and explorer things.
insert into public.templates (slug, name, description, current_version, supported_features, default_theme)
select 'safari-adventure-birthday', 'Safari Adventure', 'Children''s birthday postcard: it flips to one screen with safari friends, the details, directions and the reply.', current_version, supported_features, default_theme
from public.templates where slug = 'party-animals-birthday'
on conflict (slug) do nothing;
