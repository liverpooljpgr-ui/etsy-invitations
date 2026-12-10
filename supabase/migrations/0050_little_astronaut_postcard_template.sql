-- Little Astronaut, a space birthday postcard: same version, features and theme as Party Animals.
insert into templates (slug, name, description, current_version, supported_features, default_theme)
select 'little-astronaut-birthday', 'Little Astronaut', 'Children''s birthday postcard: it flips to one screen with a little astronaut, a rocket, planets and a UFO among the stars, the details, directions and the reply.', current_version, supported_features, default_theme
from templates where slug = 'party-animals-birthday'
on conflict (slug) do nothing;
