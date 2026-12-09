-- "Dino Adventure" (slug dino-adventure-birthday): the sixth postcard, a boys' dinosaur birthday.
insert into public.templates (slug, name, description, current_version, supported_features, default_theme)
select 'dino-adventure-birthday', 'Dino Adventure', 'Children''s birthday postcard: it flips to one screen with dinosaurs, ferns and a volcano, the details, directions and the reply.', current_version, supported_features, default_theme
from public.templates where slug = 'party-animals-birthday'
on conflict (slug) do nothing;
