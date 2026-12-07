-- "Party Animals" (slug party-animals-birthday): the first postcard, a children's birthday. The stamp side flips to one screen with party animals,
-- every detail, "Get directions" and the reply form.
insert into public.templates (slug, name, description, current_version, supported_features, default_theme)
select 'party-animals-birthday', 'Party Animals', 'Children''s birthday postcard: it flips to one screen with party animals, the details, directions and the reply.', current_version, supported_features, default_theme
from public.templates where slug = 'christmas-party'
on conflict (slug) do nothing;
