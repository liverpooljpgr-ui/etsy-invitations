-- "Mermaid Tale" (slug mermaid-tale-birthday): the fourth postcard, an under-the-sea birthday.
insert into public.templates (slug, name, description, current_version, supported_features, default_theme)
select 'mermaid-tale-birthday', 'Mermaid Tale', 'Children''s birthday postcard: it flips to one screen with mermaids and sea friends, the details, directions and the reply.', current_version, supported_features, default_theme
from public.templates where slug = 'party-animals-birthday'
on conflict (slug) do nothing;
